# 01 — Visi Produk, Prinsip Gratis & Kemudahan Akses

Kembali ke [Indeks Blueprint](../PHOTOBOX_BLUEPRINT.md) | Lanjut ke [02 — Desain Visual →](./02-desain-visual.md)

---

## Visi Produk

**KOTAKFOTO** adalah aplikasi web photobox online berbasis **React + Node.js** yang membawa pengalaman mesin self-photo booth kekinian (ala *Life4Cuts / Hunnie Booth*) langsung ke browser siapa saja — baik lewat HP maupun laptop — dengan tampilan manis, interaktif, dan penuh karakter.

---

## Prinsip "100% Gratis Selamanya"

| Prinsip | Penjelasan |
| :--- | :--- |
| **Zero Paywall** | Semua layout, filter, template frame viral, stiker, export PNG HD, GIF animasi, QR Code download, dan *Booth Bareng* terbuka **100% gratis**. |
| **Tanpa Login Wajib** | Pengunjung langsung bisa masuk studio dan mulai berfoto dalam hitungan detik tanpa perlu mendaftar akun. |
| **Tanpa Watermark Paksaan** | Teks footer dan cap tanggal pada photostrip sepenuhnya bisa diedit atau dimatikan oleh pengguna. |
| **Privasi Terjaga** | Proses kamera, filter, stiker, render PNG, dan pembuatan GIF berjalan **100% di sisi browser**. Foto hanya dikirim ke server Node.js jika pengguna menekan tombol simpan untuk **QR Code** atau **Galeri Publik**. |

---

## Kemudahan Akses untuk Semua Orang (UX & Aksesibilitas)

1. **Alur 3 Langkah Super Simpel**
   - **Langkah 1 — Pilih Gaya & Jepret**: Pilih layout & filter live, lalu foto lewat webcam/kamera HP atau **upload foto dari galeri** (sangat membantu jika kamera tidak tersedia).
   - **Langkah 2 — Hias Strip**: Pilih template viral, atur warna/caption, dan tempel stiker dengan *drag & drop* (mendukung sentuhan jari di HP maupun mouse di laptop).
   - **Langkah 3 — Cetak & Bagikan**: Nikmati animasi kertas keluar dari mesin photobox, lalu unduh **PNG HD**, **GIF Animasi**, **Print**, atau scan **QR Code** ke HP.
2. **Mobile-First & PWA-Ready**
   - Tidak perlu install aplikasi dari Play Store/App Store; cukup buka link website atau *Add to Home Screen*.
   - Mendukung kamera depan & kamera belakang (switch camera) serta toggle mirror.
3. **Bahasa & Kontras Ramah Pengguna**
   - Menggunakan Bahasa Indonesia yang hangat, aktif, dan langsung jelas (*"Mulai Foto"*, *"Cetak Photostrip"*, *"Ulangi Slot #2"*).
   - Kontras warna terjaga, navigasi keyboard rapi, serta mendukung pengaturan `prefers-reduced-motion`.
