# 02 — Sistem Desain Visual (Inspirasi Folder `idea/`)

← [01 — Visi & Prinsip](./01-visi-dan-prinsip.md) | [Indeks](../PHOTOBOX_BLUEPRINT.md) | [03 — Template & Fitur →](./03-template-dan-fitur.md)

---

## 1. Bedah Referensi Gambar di `E:\Coding\Photobox\idea\`

### A. `Luxury Photo Booth Website Graphics & Custom Illustrations.jpg`
- **Nuansa**: *Editorial Vintage Photobooth* — hangat, elegan, dan ikonik.
- **Elemen yang Diadopsi**:
  - Warna latar **Deep Burgundy (`#451110`)** dipadukan garis ilustrasi monoline **Butter Cream (`#FAF0CA`)**.
  - Ilustrasi **kabin photobox klasik** bertirai kain, lantai kotak catur (*checkerboard*), papan lampu bulat `"PHOTOS"` di atap kabin, serta **celah dispenser tempat kertas foto keluar**.
  - Ilustrasi **strip foto 3-cut / 4-cut** miring dengan detail hati mungil.

### B. `Whimsical and Trendy Website Design Solutions for Candy Subscription Service - ATNN Design Studio.jpg`
- **Nuansa**: *Whimsical Boutique Playful* — manis, trendi, terasa seperti *scrapbook* modern.
- **Elemen yang Diadopsi**:
  - **Scalloped Awning Header**: Navbar bagian atas dengan tepi bergelombang (*scallop*) berwarna *Blush Pink* dan logo retro tebal di tengah.
  - **Graph-Paper / Notebook Grid Background**: Latar utama krem lembut dengan garis kotak tipis warna pink pudar.
  - **Editorial Serif + Handwritten Script**: Judul serif elegan dipadukan catatan tulisan tangan miring (*"senyum dulu yuk!"*, *"siap cetak!"*) dan panah melengkung buatan tangan.
  - **Tactile Accents**: Badge stiker tepi bergelombang (*scalloped badge*), foto ditempel selotip merah (*washi tape*), garis vertikal permen (*candy stripe*), dan pemisah motif papan catur (*checkerboard divider*).

---

## 2. Palet Warna (Design Tokens)

| Token CSS | Nama Warna | Hex | Peran Utama |
| :--- | :--- | :--- | :--- |
| `--bg-paper` | Warm Cream Paper | `#FFF9F2` | Latar belakang utama website (+ garis grid `#F5D6DC`) |
| `--ink-burgundy` | Deep Espresso Burgundy | `#451110` | Teks utama, judul editorial, bingkai kabin kamera |
| `--accent-cherry` | Cherry Ribbon Red | `#C92A2E` | Tombol shutter utama, pita selotip, highlight CTA |
| `--surface-blush` | Scallop Blush Pink | `#FFD6E0` | Header bergelombang, permukaan kartu lembut, garis permen |
| `--accent-periwinkle` | Soft Periwinkle | `#C5C6FF` | Highlight *Booth Bareng*, badge fitur baru, aksen kalender |
| `--accent-butter` | Butter Cream | `#FAF0CA` | Garis ilustrasi monoline di atas warna burgundy |
| `--ink-muted` | Warm Cocoa | `#7A4B49` | Teks deskripsi, label kecil, metadata |

---

## 3. Tipografi (Google Fonts)

- **Display / Judul Utama**: `Fraunces` (atau `Playfair Display`) — serif ekspresif dengan sentuhan boutique/vintage.
- **UI & Paragraf**: `Plus Jakarta Sans` — rapi, ringan, mudah dibaca di layar HP maupun desktop.
- **Catatan Tulisan Tangan**: `Caveat` — untuk panah dekoratif, label kecil, dan stempel personal.
- **Studio / Teknis**: `JetBrains Mono` — untuk angka countdown, label frame `01/04`, tanggal film, dan kode room 6 karakter.

---

## 4. Komponen Visual Khas (Custom SVG & CSS Motifs)

1. **Scalloped Top Bar**: Tepi bawah navbar menggunakan SVG/CSS radial scallop warna `#FFD6E0`.
2. **Booth Cabin Illustration**: SVG monoline kabin photobox dengan tirai dan marquee `"PHOTOS"` di halaman landing.
3. **Checkerboard Strip Divider**: Pembatas antar-bagian berupa garis kotak catur 2 baris (`#451110` & `#FFD6E0`).
4. **Washi Tape Corners**: Strip selotip semi-transparan miring di sudut kartu preview foto & galeri.
