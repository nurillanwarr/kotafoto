# 05 — Arsitektur Teknis (React + Node.js)

← [04 — Animasi & Gerakan](./04-animasi-dan-gerakan.md) | [Indeks](../PHOTOBOX_BLUEPRINT.md) | [06 — Roadmap Implementasi →](./06-roadmap-implementasi.md)

---

## 1. Diagram Alur Sistem

```mermaid
flowchart LR
    U["Pengguna (HP / Laptop)"] --> FE["React + Vite + Tailwind CSS"]
    subgraph Client ["Browser (Client-Side Engine)"]
        FE --> CAM["Webcam / Upload Foto"]
        FE --> CANVAS["HTML5 Canvas HD Compositor"]
        FE --> GIF["Client GIF Encoder (gifenc)"]
        FE --> PRINT["Print Dispenser Animation & 3D Tilt"]
    end
    FE <-->|"REST API (/api/strips, /api/gallery)"| BE["Node.js + Express Server"]
    FE <-->|"Socket.io + WebRTC Signaling"| BE
    BE --> FS["Storage: server/uploads & gallery.json"]
    BE --> QR["Halaman /strip/:id (QR Download)"]
```

---

## 2. Stack Teknologi

| Lapisan | Teknologi | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4 | Cepat, ringan, mudah dikustomisasi untuk animasi & UI responsif. |
| **Canvas & GIF** | HTML5 Canvas 2D + `gifenc` | Render PNG HD & GIF animasi 100% di browser tanpa membebani server. |
| **Audio** | Native Web Audio API | Bunyi beep, shutter, & printer disintesis langsung (0 dependensi MP3). |
| **QR Code** | `qrcode.react` | Membuat QR Code instan untuk link `/strip/:id`. |
| **Backend** | Node.js + Express + Socket.io | Satu server ringan untuk REST API, penyimpanan file, signaling WebRTC, sekaligus serving React production build. |
| **Penyimpanan** | Local File Storage (`uploads/` + `gallery.json`) | Langsung jalan tanpa perlu install database eksternal (mudah di-upgrade ke S3/Supabase jika trafik membesar). |

---

## 3. Daftar Endpoint Backend & Socket Events

### REST API (`server/index.js`)
- `GET /api/health` — Cek status server.
- `POST /api/strips` — Simpan photostrip PNG (+ GIF opsional) dan kembalikan ID unik untuk QR Code.
- `GET /api/strips/:id` — Ambil detail 1 photostrip untuk halaman `/strip/:id`.
- `GET /api/gallery` — Ambil daftar photostrip yang ditandai **Publik**.
- `POST /api/strips/:id/like` — Tambah jumlah like di Galeri Publik.
- `DELETE /api/strips/:id` — Hapus photostrip beserta file gambarnya.

### Socket.io Multiplayer (`Booth Bareng`)
- `room:create` / `room:join` / `room:leave` — Manajemen room 2 orang dengan kode 6 karakter.
- `webrtc:offer` / `webrtc:answer` / `webrtc:ice-candidate` — Pertukaran koneksi video peer-to-peer.
- `booth:start-countdown` — Sinkronisasi timer jepret serentak di kedua perangkat.

---

## 4. Rencana Deployment Publik (Gratis / Murah)

Karena `server/index.js` sudah otomatis menyajikan hasil build React (`client/dist`), seluruh website cukup di-deploy sebagai **1 layanan Node.js**:
- **Perintah Build**: `npm run install:all && npm run build`
- **Perintah Start**: `npm start`
- **Platform Rekomendasi**: Render, Railway, Fly.io, atau VPS dengan domain HTTPS (HTTPS wajib agar kamera browser bisa diakses dari HP orang lain).
