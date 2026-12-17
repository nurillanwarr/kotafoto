# 04 — Desain Gerakan & Animasi Interaktif

← [03 — Template & Fitur](./03-template-dan-fitur.md) | [Indeks](../PHOTOBOX_BLUEPRINT.md) | [05 — Arsitektur Teknis →](./05-arsitektur-teknis.md)

---

Semua animasi dirancang agar website terasa seperti **mesin photobox fisik yang hidup**, tetap ringan di HP, dan menghormati preferensi aksesibilitas (`prefers-reduced-motion`).

---

## 1. Animasi Cetak Kertas Photobox (*Dispenser Printing Animation*) ⭐

Ini adalah momen paling berkesan setelah pengguna selesai mengedit dan menekan **"Cetak Photostrip"**:

1. **Mesin Dispenser Muncul**: Bagian atas modal menampilkan ilustrasi **celah slot printer photobox** (warna burgundy gelap + bingkai krem/metalik) lengkap dengan lampu LED indikator berkedip (`PRINTING...`).
2. **Gerakan Kertas Keluar Bertahap (*Stepped Mechanical Feed*)**:
   - Lembar photostrip mulai keluar perlahan dari dalam celah slot (`translateY(-100%)` → `translateY(0%)`) dalam **4 hentakan halus** selama ~2.2 detik (meniru gerak roller printer thermal asli).
   - Bayangan lembut (*drop shadow*) di bibir slot membuat kertas terlihat benar-benar muncul dari dalam mesin.
3. **Efek Suara Printer (Web Audio API)**:
   - Suara motor roller halus saat kertas meluncur keluar, ditutup bunyi *"snip!"* ringan ketika kertas selesai dicetak (mengikuti toggle mute pengguna).
4. **Spring Settle & Siap Diambil**:
   - Setelah keluar penuh, kertas memantul halus (*spring bounce*), LED berubah hijau (`READY TO TAKE`), dan tombol Download PNG / GIF / QR Code muncul dengan transisi *staggered fade-up*.

---

## 2. Kartu Hasil Interaktif 3D Tilt & Glossy Sheen

- Saat kursor mouse atau sentuhan jari digerakkan di atas photostrip yang sudah tercetak:
  - Kertas miring halus dalam ruang 3D (`perspective(900px) rotateX(...) rotateY(...)`).
  - Lapisan kilau cahaya diagonal (*glossy photo paper sheen*) ikut bergeser mengikuti arah gerakan, memberi kesan kertas foto asli yang mengilap.

---

## 3. Animasi Tirai Kabin (*Booth Curtain Reveal*)

- Saat masuk ke halaman Studio (atau dari Landing Hero), tirai beludru warna **Deep Burgundy** di sisi kiri dan kanan membuka ke samping dengan kurva *ease-out* yang lembut, seolah pengguna baru saja masuk ke dalam bilik photobox.

---

## 4. Efek Darkroom / Polaroid Develop

- Setiap kali 1 foto selesai dijepret di Studio:
  - Thumbnail di panel *Slot Foto* muncul dengan transisi `brightness(0.2) blur(8px) grayscale(100%)` → `brightness(1) blur(0) grayscale(0)` selama ~700ms layaknya kertas film instan yang sedang *develop*.

---

## 5. Countdown, Shutter Flash & Sticker Micro-Interactions

- **Countdown Spring Pop**: Angka `3 → 2 → 1` membesar dengan efek memantul + bunyi beep naik nada di hitungan terakhir.
- **Shutter Flash**: Kilatan putih sekejap (`380ms`) di area viewfinder disertai bunyi klik shutter mekanis.
- **Floating Whimsical Doodles**: Ornamen kecil (cherry, bintang, pita, hati) melayang pelan (`translateY` 6px) di halaman pembuka.
- **Sticker Drop Bounce**: Stiker yang baru ditambahkan memantul (*elastic pop*) dan terangkat sedikit dengan bayangan saat sedang diseret.

---

## 6. Dukungan `prefers-reduced-motion`

- Jika sistem operasi pengguna mengaktifkan *Reduce Motion*, seluruh animasi panjang (tirai, stepped print, 3D tilt, floating doodles) otomatis disederhanakan menjadi *fade* cepat agar tetap nyaman dan aksesibel.
