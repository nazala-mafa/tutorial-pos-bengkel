# Animasi: Membuat transaksi pertama

Tutorial interaktif alur servis DO → PO → WO → PI → Invoice untuk satu transaksi:
TR/01/2026/11/1432 · MR CANDRA · KD. Semua data dummy.

## Alur (14 langkah)

1. **Dashboard:** buka sidebar.
2. **Menu Diagnosis Order (DO).**
3. **Tambah DO.**
4. **Pilih pelanggan & kendaraan:** kontak, model, dan nopol terisi otomatis; isi diagnosis.
5. **Pilih kepala mekanik.**
6. **Tambah sparepart:** NOZ G3S, qty 4.
7. **Tambah jasa:** Kalibrasi Injector, qty 4.
8. **Save Diagnosis Order:** DO/01/2026/11/1427 berstatus Approve.
9. **Purchase Order:** ubah status menjadi Approve.
10. **Work Order:** progres 100%, status Approve.
11. **Proforma Invoice:** ubah status **Proses → Proses Pembayaran**, lalu Update PI.
    Select status PI tidak punya opsi Lunas.
12. **Tambah Invoice:** pilih transaksi. Hanya PI berstatus Proses Pembayaran yang bisa dipilih.
13. **Pilih Dibayar Lunas:** status otomatis **Dibayar** dan nominal = **Kekurangan**. Lalu Process Invoice.
14. **Selesai:** INV/01/2026/11/1369 berstatus Dibayar, dan PI/01/2026/11/1392 otomatis **Lunas**.

## Isi folder

| Path | Isi |
|---|---|
| `player/index.html` | **Versi interaktif.** Buka di browser, lalu ketuk titik yang berkedip di layar HP atau tekan Lanjut. Keyboard: → / Spasi lanjut, ← kembali, R ulang. |
| `render/transaksi-pertama.mp4` | Versi video linear, 1920×1080, 30 fps, 45,9 detik |
| `lottie/transaksi-pertama.json` | Ekspor Lottie dari EffectCraft, berisi 19 marker jeda |
| `transaksi-pertama.ecproj` | Project EffectCraft. Comp `Transaksi Pertama` dengan precomp `Layar HP (390×844)` |
| `assets/` | Layar yang diekspor dari `../mockup/bengkel-pos.figcraft` (PNG @2x). Salinan JPEG ada di `assets/jpg`, dipotong ke area yang dipakai. |
| `build_storyboard.py` | Sumber storyboard: urutan layar, scroll, titik tap, dan teks tiap langkah |
| `build_effectcraft.js` | Template script EffectCraft (AE-style scripting) |
| `make_player_data.py` | Membungkus Lottie dan `player/steps.json` menjadi `player/animation-data.js` |

## Membangun ulang

1. `python3 build_storyboard.py` menghasilkan `build/effectcraft.js` dan `player/steps.json`.
2. Di EffectCraft: `app.newProject()`, simpan sebagai `transaksi-pertama.ecproj`, lalu
   `$.evalFile(new File(".../animation/build/effectcraft.js"))`.
3. Ekspor Lottie: `file.exportLottie` dengan comp `Transaksi Pertama` dan `textAsShapes: true`,
   lalu jalankan `python3 make_player_data.py`.
4. Render MP4: `renderQueue.add` (format h264), lalu `renderQueue.render`.

## Catatan

- Player memuat `lottie-web@5.12.2` dari CDN jsDelivr, jadi butuh internet. Kalau offline,
  player menampilkan tautan ke MP4.
- Sumber setiap layar ada di halaman FigCraft **📱 Alur Transaksi Pertama**, dikelompokkan
  per tahap. Semuanya di-capture 1:1 dari app lokal.
- State form (DO terisi, status PI "Proses", Dibayar Lunas) ditampilkan di UI tanpa disimpan.
  Satu-satunya data yang benar-benar disimpan adalah invoice untuk TR/00/2026/11/0432 di DB
  lokal (INV/00/2026/11/0369, atas persetujuan). Invoice itu dibuat untuk meng-capture hasil
  akhirnya: invoice berstatus Dibayar dan PI otomatis Lunas.
