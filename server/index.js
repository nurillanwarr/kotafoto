import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { nanoid, customAlphabet } from 'nanoid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3001;
const ADMIN_PIN = process.env.ADMIN_PIN || 'kotakfoto123';
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const FRAMES_UPLOAD_DIR = path.join(UPLOADS_DIR, 'frames');
const GALLERY_FILE = path.join(DATA_DIR, 'gallery.json');
const FRAMES_FILE = path.join(DATA_DIR, 'frames.json');
const CLIENT_DIST = path.join(__dirname, '..', 'client', 'dist');

// Ensure directories exist
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(FRAMES_UPLOAD_DIR, { recursive: true });
if (!fs.existsSync(GALLERY_FILE)) {
  fs.writeFileSync(GALLERY_FILE, JSON.stringify([], null, 2), 'utf-8');
}
if (!fs.existsSync(FRAMES_FILE)) {
  fs.writeFileSync(FRAMES_FILE, JSON.stringify([], null, 2), 'utf-8');
}

function readGallery() {
  try {
    const raw = fs.readFileSync(GALLERY_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGallery(items) {
  fs.writeFileSync(GALLERY_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

function readCustomFrames() {
  try {
    const raw = fs.readFileSync(FRAMES_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCustomFrames(items) {
  fs.writeFileSync(FRAMES_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

function requireAdmin(req, res, next) {
  const pin = req.headers['x-admin-pin'];
  if (!pin || pin !== ADMIN_PIN) {
    return res.status(401).json({ error: 'PIN Admin salah atau belum login.' });
  }
  return next();
}

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'DELETE'],
  },
  maxHttpBufferSize: 15 * 1024 * 1024, // 15MB for synced photo frames
});

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'kotakfoto-server', timestamp: new Date().toISOString() });
});

// Save a photostrip (PNG + optional GIF)
app.post('/api/strips', (req, res) => {
  try {
    const {
      imageData,
      gifData,
      layout = 'strip-4',
      filter = 'normal',
      frameName = 'Classic White',
      caption = '',
      isPublic = true,
      mode = 'solo',
    } = req.body || {};

    if (!imageData || typeof imageData !== 'string') {
      return res.status(400).json({ error: 'imageData (base64 PNG/JPEG) wajib diisi.' });
    }

    const match = imageData.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ error: 'Format imageData tidak valid.' });
    }

    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    const id = nanoid(10);
    const filename = `strip-${id}.${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);

    let gifUrl = null;
    if (gifData && typeof gifData === 'string') {
      const gifMatch = gifData.match(/^data:image\/gif;base64,(.+)$/);
      if (gifMatch) {
        const gifFilename = `strip-${id}.gif`;
        fs.writeFileSync(path.join(UPLOADS_DIR, gifFilename), Buffer.from(gifMatch[1], 'base64'));
        gifUrl = `/uploads/${gifFilename}`;
      }
    }

    const record = {
      id,
      imageUrl: `/uploads/${filename}`,
      gifUrl,
      layout,
      filter,
      frameName,
      caption: String(caption).slice(0, 80),
      isPublic: Boolean(isPublic),
      mode,
      likes: 0,
      createdAt: new Date().toISOString(),
    };

    const gallery = readGallery();
    gallery.unshift(record);
    // Keep up to 300 entries in metadata
    writeGallery(gallery.slice(0, 300));

    return res.status(201).json(record);
  } catch (err) {
    console.error('Error saving strip:', err);
    return res.status(500).json({ error: 'Gagal menyimpan photostrip di server.' });
  }
});

// Get public gallery
app.get('/api/gallery', (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 48, 100);
  const gallery = readGallery().filter((item) => item.isPublic);
  res.json(gallery.slice(0, limit));
});

// Get single strip by ID (for QR code & share link)
app.get('/api/strips/:id', (req, res) => {
  const gallery = readGallery();
  const item = gallery.find((x) => x.id === req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Photostrip tidak ditemukan.' });
  }
  return res.json(item);
});

// Like a strip
app.post('/api/strips/:id/like', (req, res) => {
  const gallery = readGallery();
  const idx = gallery.findIndex((x) => x.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Photostrip tidak ditemukan.' });
  }
  gallery[idx].likes = (gallery[idx].likes || 0) + 1;
  writeGallery(gallery);
  return res.json(gallery[idx]);
});

// Delete a strip
app.delete('/api/strips/:id', (req, res) => {
  const gallery = readGallery();
  const idx = gallery.findIndex((x) => x.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Photostrip tidak ditemukan.' });
  }
  const [removed] = gallery.splice(idx, 1);
  writeGallery(gallery);
  try {
    if (removed.imageUrl) {
      const p = path.join(UPLOADS_DIR, path.basename(removed.imageUrl));
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
    if (removed.gifUrl) {
      const gp = path.join(UPLOADS_DIR, path.basename(removed.gifUrl));
      if (fs.existsSync(gp)) fs.unlinkSync(gp);
    }
  } catch {
    // ignore cleanup error
  }
  return res.json({ deleted: true, id: req.params.id });
});

// =========================================================================
// Admin Custom Frame Management API
// =========================================================================
app.post('/api/admin/login', (req, res) => {
  const { pin } = req.body || {};
  if (pin === ADMIN_PIN) {
    return res.json({ ok: true });
  }
  return res.status(401).json({ ok: false, error: 'PIN Admin tidak sesuai.' });
});

// Public list of all admin-uploaded custom PNG frames
app.get('/api/frames', (_req, res) => {
  res.json(readCustomFrames());
});

// Upload a new custom PNG frame (Admin only)
app.post('/api/admin/frames', requireAdmin, (req, res) => {
  try {
    const {
      name,
      layoutId = 'strip-4',
      category = 'Signature',
      tag = 'NEW',
      imageData,
      textColor = '#451110',
      bgColor = '#FFFFFF',
    } = req.body || {};

    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Nama frame wajib diisi.' });
    }
    if (!imageData || typeof imageData !== 'string') {
      return res.status(400).json({ error: 'File gambar frame PNG wajib diunggah.' });
    }

    const match = imageData.match(/^data:image\/(png|webp);base64,(.+)$/);
    if (!match) {
      return res
        .status(400)
        .json({ error: 'Format file harus PNG atau WebP (disarankan PNG transparan).' });
    }

    const ext = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    const id = `custom-${nanoid(8)}`;
    const filename = `${id}.${ext}`;
    fs.writeFileSync(path.join(FRAMES_UPLOAD_DIR, filename), buffer);

    const frameRecord = {
      id,
      name: String(name).trim().slice(0, 40),
      layoutId,
      category,
      tag: tag ? String(tag).trim().slice(0, 12).toUpperCase() : undefined,
      bg: bgColor || '#FFFFFF',
      text: textColor || '#451110',
      accent: '#C92A2E',
      pattern: 'custom-png',
      overlayUrl: `/uploads/frames/${filename}`,
      isCustomAdmin: true,
      createdAt: new Date().toISOString(),
    };

    const frames = readCustomFrames();
    frames.unshift(frameRecord);
    writeCustomFrames(frames);

    return res.status(201).json(frameRecord);
  } catch (err) {
    console.error('Error uploading admin frame:', err);
    return res.status(500).json({ error: 'Gagal menyimpan desain frame di server.' });
  }
});

// Delete a custom frame (Admin only)
app.delete('/api/admin/frames/:id', requireAdmin, (req, res) => {
  const frames = readCustomFrames();
  const idx = frames.findIndex((f) => f.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Frame tidak ditemukan.' });
  }
  const [removed] = frames.splice(idx, 1);
  writeCustomFrames(frames);
  try {
    if (removed.overlayUrl) {
      const p = path.join(FRAMES_UPLOAD_DIR, path.basename(removed.overlayUrl));
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
  } catch {
    // ignore
  }
  return res.json({ deleted: true, id: req.params.id });
});

// =========================================================================
// Socket.io: Online Multiplayer Room ("Booth Bareng" / Couples Photobooth)
// =========================================================================
const generateRoomCode = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 6);
const rooms = new Map(); // code -> { hostId, peerId, hostName, peerName }

io.on('connection', (socket) => {
  socket.on('room:create', ({ name = 'Host' } = {}, ack) => {
    let code = generateRoomCode();
    while (rooms.has(code)) {
      code = generateRoomCode();
    }
    rooms.set(code, {
      hostId: socket.id,
      peerId: null,
      hostName: String(name).slice(0, 24),
      peerName: null,
    });
    socket.join(code);
    socket.data.roomCode = code;
    socket.data.role = 'host';
    if (typeof ack === 'function') {
      ack({ ok: true, code, role: 'host' });
    }
  });

  socket.on('room:join', ({ code, name = 'Tamu' } = {}, ack) => {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = rooms.get(cleanCode);
    if (!room) {
      if (typeof ack === 'function') ack({ ok: false, error: 'Kode room tidak ditemukan.' });
      return;
    }
    if (room.peerId && room.peerId !== socket.id) {
      if (typeof ack === 'function') ack({ ok: false, error: 'Room sudah penuh (maksimal 2 orang).' });
      return;
    }
    room.peerId = socket.id;
    room.peerName = String(name).slice(0, 24);
    socket.join(cleanCode);
    socket.data.roomCode = cleanCode;
    socket.data.role = 'peer';

    if (typeof ack === 'function') {
      ack({
        ok: true,
        code: cleanCode,
        role: 'peer',
        hostName: room.hostName,
      });
    }

    socket.to(cleanCode).emit('room:peer-joined', {
      peerName: room.peerName,
      peerId: socket.id,
    });
  });

  // WebRTC signaling
  socket.on('webrtc:offer', ({ code, offer }) => {
    socket.to(code).emit('webrtc:offer', { offer, from: socket.id });
  });

  socket.on('webrtc:answer', ({ code, answer }) => {
    socket.to(code).emit('webrtc:answer', { answer, from: socket.id });
  });

  socket.on('webrtc:ice-candidate', ({ code, candidate }) => {
    socket.to(code).emit('webrtc:ice-candidate', { candidate, from: socket.id });
  });

  // Synchronized booth controls
  socket.on('booth:start-countdown', ({ code, seconds = 3, shotIndex = 0 }) => {
    io.to(code).emit('booth:start-countdown', { seconds, shotIndex, startedAt: Date.now() });
  });

  socket.on('booth:photo-frame', ({ code, shotIndex, dataUrl, role }) => {
    socket.to(code).emit('booth:photo-frame', { shotIndex, dataUrl, role });
  });

  socket.on('booth:reset', ({ code }) => {
    socket.to(code).emit('booth:reset');
  });

  socket.on('room:leave', () => {
    handleDisconnect(socket);
  });

  socket.on('disconnect', () => {
    handleDisconnect(socket);
  });
});

function handleDisconnect(socket) {
  const code = socket.data.roomCode;
  if (!code) return;
  const room = rooms.get(code);
  if (!room) return;

  socket.leave(code);
  socket.to(code).emit('room:peer-left', { role: socket.data.role });

  if (room.hostId === socket.id) {
    rooms.delete(code);
  } else if (room.peerId === socket.id) {
    room.peerId = null;
    room.peerName = null;
  }
  socket.data.roomCode = null;
}

// Serve built React frontend in production
if (fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
}

server.listen(PORT, () => {
  console.log(`KOTAKFOTO Server running at http://localhost:${PORT}`);
});
