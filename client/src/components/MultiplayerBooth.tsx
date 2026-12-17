import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  Users,
  Copy,
  Check,
  Camera,
  LogOut,
  ArrowRight,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { playBeep, playShutterSound } from '../utils/sound';

interface MultiplayerBoothProps {
  onCompleteMultiplayerPhotos: (mergedPhotos: string[]) => void;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

export function MultiplayerBooth({ onCompleteMultiplayerPhotos }: MultiplayerBoothProps) {
  const [name, setName] = useState('Player 1');
  const [joinCode, setJoinCode] = useState('');
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [role, setRole] = useState<'host' | 'peer' | null>(null);
  const [peerName, setPeerName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [flashKey, setFlashKey] = useState(0);
  const [mergedShots, setMergedShots] = useState<(string | null)[]>([null, null, null, null]);
  const [isCapturing, setIsCapturing] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const roomCodeRef = useRef<string | null>(null);
  const roleRef = useRef<'host' | 'peer' | null>(null);

  useEffect(() => {
    roomCodeRef.current = roomCode;
    roleRef.current = role;
  }, [roomCode, role]);

  const initLocalCamera = async () => {
    if (localStreamRef.current) return localStreamRef.current;
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    });
    localStreamRef.current = stream;
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = stream;
    }
    return stream;
  };

  const setupPeerConnection = async (socket: Socket, code: string) => {
    if (pcRef.current) pcRef.current.close();
    const pc = new RTCPeerConnection(RTC_CONFIG);
    pcRef.current = pc;

    const localStream = await initLocalCamera();
    localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));

    pc.ontrack = (event) => {
      if (remoteVideoRef.current && event.streams[0]) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('webrtc:ice-candidate', { code, candidate: event.candidate });
      }
    };

    return pc;
  };

  const captureCombinedFrame = (): string | null => {
    const localV = localVideoRef.current;
    const remoteV = remoteVideoRef.current;
    if (!localV || localV.videoWidth === 0) return null;

    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#451110';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const drawHalf = (video: HTMLVideoElement, dx: number, mirror: boolean) => {
      const halfW = canvas.width / 2;
      const h = canvas.height;
      const vRatio = video.videoWidth / video.videoHeight;
      const targetRatio = halfW / h;
      let sx = 0,
        sy = 0,
        sw = video.videoWidth,
        sh = video.videoHeight;
      if (vRatio > targetRatio) {
        sw = video.videoHeight * targetRatio;
        sx = (video.videoWidth - sw) / 2;
      } else {
        sh = video.videoWidth / targetRatio;
        sy = (video.videoHeight - sh) / 2;
      }
      ctx.save();
      if (mirror) {
        ctx.translate(dx + halfW, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, halfW, h);
      } else {
        ctx.drawImage(video, sx, sy, sw, sh, dx, 0, halfW, h);
      }
      ctx.restore();
    };

    const hasRemote = remoteV && remoteV.videoWidth > 0;
    if (roleRef.current === 'host') {
      drawHalf(localV, 0, true);
      if (hasRemote) drawHalf(remoteV, canvas.width / 2, true);
    } else {
      if (hasRemote) drawHalf(remoteV, 0, true);
      drawHalf(localV, canvas.width / 2, true);
    }

    return canvas.toDataURL('image/jpeg', 0.92);
  };

  useEffect(() => {
    const socket = io({ path: '/socket.io' });
    socketRef.current = socket;

    socket.on('room:peer-joined', async ({ peerName: joinedName }) => {
      setPeerName(joinedName);
      if (!roomCodeRef.current) return;
      const pc = await setupPeerConnection(socket, roomCodeRef.current);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.emit('webrtc:offer', { code: roomCodeRef.current, offer });
    });

    socket.on('webrtc:offer', async ({ offer }) => {
      if (!roomCodeRef.current) return;
      const pc = await setupPeerConnection(socket, roomCodeRef.current);
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit('webrtc:answer', { code: roomCodeRef.current, answer });
    });

    socket.on('webrtc:answer', async ({ answer }) => {
      if (pcRef.current) {
        await pcRef.current.setRemoteDescription(new RTCSessionDescription(answer));
      }
    });

    socket.on('webrtc:ice-candidate', async ({ candidate }) => {
      if (pcRef.current && candidate) {
        try {
          await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
        } catch {
          // ignore
        }
      }
    });

    socket.on('booth:start-countdown', async ({ seconds, shotIndex }) => {
      setIsCapturing(true);
      for (let c = seconds; c >= 1; c--) {
        setCountdown(c);
        playBeep(c === 1);
        await new Promise((r) => setTimeout(r, 900));
      }
      setCountdown(null);
      playShutterSound();
      setFlashKey((k) => k + 1);

      const frame = captureCombinedFrame();
      if (frame) {
        setMergedShots((prev) => {
          const next = [...prev];
          next[shotIndex] = frame;
          return next;
        });
      }
      setIsCapturing(false);
    });

    socket.on('room:peer-left', () => {
      setPeerName(null);
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
    });

    return () => {
      socket.disconnect();
      if (pcRef.current) pcRef.current.close();
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const handleCreateRoom = async () => {
    setError(null);
    try {
      await initLocalCamera();
      socketRef.current?.emit('room:create', { name }, (res: { ok: boolean; code?: string }) => {
        if (res.ok && res.code) {
          setRoomCode(res.code);
          setRole('host');
        }
      });
    } catch {
      setError('Gagal membuka kamera. Izinkan akses kamera terlebih dahulu.');
    }
  };

  const handleJoinRoom = async () => {
    setError(null);
    if (!joinCode.trim()) {
      setError('Masukkan kode room 6 karakter.');
      return;
    }
    try {
      await initLocalCamera();
      socketRef.current?.emit(
        'room:join',
        { code: joinCode.trim().toUpperCase(), name },
        (res: { ok: boolean; code?: string; hostName?: string; error?: string }) => {
          if (res.ok && res.code) {
            setRoomCode(res.code);
            setRole('peer');
            setPeerName(res.hostName || 'Host');
          } else {
            setError(res.error || 'Gagal masuk room.');
          }
        }
      );
    } catch {
      setError('Gagal membuka kamera.');
    }
  };

  const handleLeaveRoom = () => {
    socketRef.current?.emit('room:leave');
    setRoomCode(null);
    setRole(null);
    setPeerName(null);
    setMergedShots([null, null, null, null]);
  };

  const triggerSyncedShot = (slotIdx?: number) => {
    if (!roomCode || isCapturing) return;
    const nextIdx =
      typeof slotIdx === 'number'
        ? slotIdx
        : mergedShots.findIndex((s) => !s);
    const target = nextIdx === -1 ? 0 : nextIdx;
    socketRef.current?.emit('booth:start-countdown', {
      code: roomCode,
      seconds: 3,
      shotIndex: target,
    });
  };

  const filledShots = mergedShots.filter((s): s is string => Boolean(s));

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C5C6FF] px-3.5 py-1 font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#451110]">
          <Sparkles className="h-3.5 w-3.5" /> WebRTC Multiplayer Room • Gratis
        </span>
        <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#451110]">
          Booth Bareng — Foto Photobox Jarak Jauh
        </h1>
        <p className="text-sm text-[#7A4B49] mt-1">
          Buat room, kirim kode ke teman/pasanganmu, dan jepret photostrip 4-cut bersamaan secara real-time.
        </p>
      </div>

      {!roomCode ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-[2rem] border-2 border-[#451110]/15 bg-[#FFF9F2] p-6 shadow-sm space-y-4">
            <h2 className="font-display text-xl font-bold text-[#451110]">Buat Room Baru</h2>
            <div>
              <label className="block text-xs font-bold uppercase text-[#7A4B49] mb-1">
                Nama Kamu
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border-2 border-[#451110]/15 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#451110] focus:border-[#451110] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleCreateRoom}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#451110] px-5 py-3.5 text-sm font-bold text-[#FAF0CA] hover:bg-[#5c1816] cursor-pointer"
            >
              <Users className="h-4 w-4 text-[#FFD6E0]" />
              Buat Room & Dapatkan Kode
            </button>
          </div>

          <div className="rounded-[2rem] border-2 border-[#451110]/15 bg-[#C5C6FF]/40 p-6 shadow-sm space-y-4">
            <h2 className="font-display text-xl font-bold text-[#451110]">Gabung Room Teman</h2>
            <div>
              <label className="block text-xs font-bold uppercase text-[#451110]/80 mb-1">
                Kode Room (6 Karakter)
              </label>
              <input
                type="text"
                maxLength={6}
                placeholder="MISAL: AB3K9Z"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                className="w-full rounded-xl border-2 border-[#451110]/20 bg-white px-3.5 py-2.5 font-mono-code text-base font-bold tracking-widest uppercase text-[#451110] focus:border-[#451110] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleJoinRoom}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#C92A2E] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#b52327] cursor-pointer"
            >
              Gabung Sekarang
            </button>
            {error && <p className="text-xs font-bold text-[#C92A2E]">{error}</p>}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#451110]/12 bg-[#FFF9F2] px-5 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full bg-[#FFD6E0] px-4 py-1.5">
                <span className="text-xs font-bold text-[#7A4B49]">KODE:</span>
                <span className="font-mono-code text-base font-bold tracking-widest text-[#451110]">
                  {roomCode}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(roomCode);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }}
                  className="text-[#451110] hover:opacity-75 cursor-pointer"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
              <span className="flex items-center gap-1.5 text-xs font-bold text-[#7A4B49]">
                <Wifi className={`h-4 w-4 ${peerName ? 'text-emerald-600' : 'text-amber-500'}`} />
                {peerName ? `Terhubung dengan ${peerName}` : 'Menunggu teman bergabung...'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLeaveRoom}
              className="flex items-center gap-1.5 rounded-full bg-[#C92A2E]/15 px-3.5 py-2 text-xs font-bold text-[#C92A2E] hover:bg-[#C92A2E] hover:text-white cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> Keluar Room
            </button>
          </div>

          <div className="relative overflow-hidden rounded-[2rem] bg-[#451110] p-4 shadow-2xl ring-4 ring-[#FFD6E0]/70">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#240807]">
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{ transform: 'scaleX(-1)' }}
                  className="h-full w-full object-cover"
                />
                <span className="absolute bottom-3 left-3 rounded-full bg-[#451110]/85 px-3 py-1 text-xs font-bold text-[#FAF0CA]">
                  {name} (Kamu)
                </span>
              </div>

              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#240807] flex items-center justify-center">
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  style={{ transform: 'scaleX(-1)' }}
                  className={`h-full w-full object-cover ${peerName ? 'block' : 'hidden'}`}
                />
                {!peerName && (
                  <div className="text-center p-4">
                    <Users className="h-8 w-8 text-[#FFD6E0]/40 mx-auto mb-2" />
                    <p className="text-xs text-[#FAF0CA]/70">
                      Bagikan kode <strong className="text-[#FAF0CA] font-mono-code">{roomCode}</strong> ke temanmu
                    </p>
                  </div>
                )}
                {peerName && (
                  <span className="absolute bottom-3 left-3 rounded-full bg-[#451110]/85 px-3 py-1 text-xs font-bold text-[#FAF0CA]">
                    {peerName}
                  </span>
                )}
              </div>
            </div>

            {countdown !== null && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#451110]/40">
                <span className="animate-count-pop font-display text-9xl font-bold text-[#FAF0CA]">
                  {countdown}
                </span>
              </div>
            )}
            {flashKey > 0 && (
              <div
                key={flashKey}
                className="pointer-events-none absolute inset-0 bg-white animate-shutter-flash"
              />
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#FAF0CA]/80">
                Foto terambil: <strong className="text-[#FAF0CA]">{filledShots.length}/4</strong>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={isCapturing}
                  onClick={() => triggerSyncedShot()}
                  className="flex items-center gap-2 rounded-full bg-[#C92A2E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#b52327] disabled:opacity-40 cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  Jepret Serentak (3s)
                </button>
                {filledShots.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onCompleteMultiplayerPhotos(filledShots)}
                    className="flex items-center gap-2 rounded-full bg-[#FFD6E0] px-5 py-2.5 text-sm font-bold text-[#451110] hover:bg-[#FAF0CA] cursor-pointer"
                  >
                    Hias & Cetak Strip <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {mergedShots.map((shot, idx) => (
              <div
                key={idx}
                onClick={() => triggerSyncedShot(idx)}
                className="relative aspect-[4/3] overflow-hidden rounded-2xl border-2 border-dashed border-[#451110]/25 bg-[#FFF9F2] flex items-center justify-center cursor-pointer hover:border-[#C92A2E]"
              >
                {shot ? (
                  <img
                    src={shot}
                    alt={`Joint ${idx + 1}`}
                    className="animate-darkroom-develop h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-mono-code text-xs font-bold text-[#7A4B49]/60">
                    ♡ SLOT 0{idx + 1}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
