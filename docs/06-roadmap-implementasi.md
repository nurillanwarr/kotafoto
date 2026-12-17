# 06 — Roadmap Implementasi Bertahap

← [05 — Arsitektur Teknis](./05-arsitektur-teknis.md) | [Indeks Blueprint](../PHOTOBOX_BLUEPRINT.md)

---

## Fase 1 — Pondasi Full-Stack React + Node.js ✅ *(Selesai)*
- [x] Setup monorepo `client/` (React + Vite + TypeScript + Tailwind v4) dan `server/` (Express + Socket.io).
- [x] Kamera live dengan mirror, timer countdown, flash, suara shutter, auto-shoot, retake per slot, dan upload foto.
- [x] Editor photostrip dengan pilihan layout, filter, frame dasar, dan stiker interaktif.
- [x] Export PNG HD, GIF animasi (`gifenc`), Print, QR Code `/strip/:id`, Galeri Publik, dan *Booth Bareng* WebRTC.

---

## Fase 2 — Transformasi Visual Sesuai Folder `idea/` ✅ *(Selesai)*
- [x] Perbarui `index.html` & `index.css` dengan font `Fraunces`, `Plus Jakarta Sans`, `Caveat`, `JetBrains Mono` serta palet *Burgundy + Blush Pink + Warm Cream Grid + Periwinkle*.
- [x] Redesign `Navbar.tsx` menjadi **Scalloped Blush Pink Header** dengan logo retro & badge 100% Gratis.
- [x] Buat `LandingHero.tsx` bergaya *Nectar × Hunnie Booth* lengkap dengan ilustrasi SVG kabin photobox monoline, catatan tulisan tangan, *checkerboard divider*, dan tombol **"Masuk Bilik Foto"** dengan animasi **Booth Curtain Reveal**.
- [x] Perbarui tampilan `CameraBooth.tsx` menjadi kabin viewfinder warna **Deep Burgundy** dengan detail marquee `"PHOTOS"`.

---

## Fase 3 — Katalog Template Hits & Custom PNG Frame Uploader ✅ *(Selesai)*
- [x] Tambahkan layout **3-Cut Hunnie (`1×3`)**.
- [x] Tambahkan template frame baru di `presets.ts` & `canvasRender.ts`:
  - *Hunnie Burgundy*, *Nectar Candy Stripe*, *Checkered Diner*, *Scrapbook Washi Tape*, *Daily Snap Zine*, *Y2K Lavender*.
- [x] Tambahkan fitur **Upload Bingkai PNG Transparan Gratis** di `StripEditor.tsx` agar pengguna bisa memakai desain frame buatan sendiri/event.

---

## Fase 4 — Animasi Cetak Mesin Photobox & Efek Taktil ✅ *(Selesai)*
- [x] Tambahkan efek suara printer thermal/mekanis di `utils/sound.ts`.
- [x] Upgrade modal export menjadi **Print Dispenser Animation**: slot celah printer, LED status, kertas photostrip keluar bertahap (*stepped feed*), lalu memantul siap diambil.
- [x] Tambahkan efek **3D Interactive Tilt + Glossy Sheen** pada kartu hasil photostrip.
- [x] Tambahkan efek **Darkroom / Polaroid Develop** saat thumbnail baru masuk di slot kamera.
- [x] Pastikan seluruh animasi menghormati `prefers-reduced-motion`.

---

## Fase 5 — Optimasi Mobile, PWA & Siap Deploy Publik ✅ *(Selesai)*
- [x] Tambahkan `manifest.json` + `icon.svg` PWA agar website bisa dipasang di homescreen HP.
- [x] Harmonisasi visual seluruh halaman (*Multiplayer*, *Galeri Publik*, *Shared Strip QR Page*).
- [x] Verifikasi build produksi (`npm run build`) dan uji server Node.js.
