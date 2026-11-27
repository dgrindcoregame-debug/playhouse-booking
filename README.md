# 🎮 PlayHouseStation Billing (Rental PlayStation System)

Aplikasi Billing dan Manajemen Rental PlayStation modern, lengkap dengan timer akurat, alarm suara anti-miss saat waktu habis, sistem kasir, order makanan/minuman, struk thermal, dan laporan pendapatan.

Dibuat khusus untuk pengusaha rental PS (PS3, PS4, PS5, VIP Room, Nintendo Switch) di Indonesia.

---

## ✨ Fitur Utama

1. **Timer Real-Time & Multi-Station Grid**:
   - Monitoring seluruh unit meja secara visual dalam satu layar dashboard.
   - Status visual dinamis:
     - 🟢 **KOSONG / TERSEDIA** (Siap dipakai)
     - 🔵 **SEDANG MAIN** (Waktu berjalan)
     - 🟡 **PERINGATAN (< 5 Menit)** (Segera habis)
     - 🔴 **WAKTU HABIS (ALARM BERBUNYI)** (Animasi berkedip merah terang)

2. **Sistem Alarm Keras & Anti-Lolos (Bunyi Terus 30 Detik)**:
   - **Synthesizer Web Audio API**: Suara alarm dihasilkan langsung dari browser tanpa perlu koneksi internet atau download file audio.
   - **Durasi Alarm 30 Detik**: Saat waktu bermain habis, alarm berbunyi terus selama **30 detik** penuh (bisa dimute kapan saja atau disesuaikan di Pengaturan).
   - **Pilihan Nada Alarm**:
     - 🚨 *Loud Warning Siren* (Sirine melengking frekuensi tinggi)
     - ⏰ *Digital Clock Alarm* (Beep cepat digital)
     - 👾 *Retro Arcade Game Alarm* (Efek 8-bit game)
     - 🔔 *Bell Ding-Dong Chime*
   - **Voice Announcer (Suara Operator Otomatis)**: Menyebutkan meja secara lisan: *"Waktu Meja 02 telah habis!"*.
   - **Peringatan 5 Menit Terakhir**: Alarm peringatan pendek agar kasir/operator bersiap konfirmasi ke pelanggan.
   - Tombol **"Tes Alarm"** di navbar untuk mengecek kesiapan speaker komputer.

3. **2 Mode Rental**:
   - **Mode Paket (Hitung Mundur)**: Pilihan preset cepat (30 Menit, 1 Jam, 1.5 Jam, 2 Jam, 3 Jam, dst.) atau custom menit. Alarm berbunyi begitu waktu mencapai `00:00:00`.
   - **Mode Open Play (Hitung Maju / Main Bebas)**: Main sepuasnya tanpa batas waktu, tarif dihitung otomatis per menit saat selesai bermain.

4. **Operasional Fleksibel**:
   - **⏱️ + Tambah Waktu & ➖ Kurangi Waktu**: Menambah (+15m, +30m, +1 Jam) atau memotong waktu (-15m, -30m, -1 Jam) secara instan tanpa mengganggu sesi bermain.
   - **🔄 Pindah Meja (Transfer Station)**: Pindahkan sesi bermain dan pesanan pelanggan ke meja lain secara otomatis.
   - **🍿 Order F&B / Tambahan Stik**: Menambahkan pesanan mie instan, es teh, kopi, snack, atau sewa stik tambahan langsung ke tagihan meja.

5. **Kasir & Cetak Struk (Thermal Receipt)**:
   - Perhitungan otomatis: Biaya Sewa PS + Total F&B.
   - Input uang tunai dan perhitungan kembalian otomatis.
   - Cetak struk printer thermal (ukuran 58mm / 80mm) yang rapi dan profesional.

6. **Laporan & Rekap Pendapatan**:
   - Total pendapatan hari ini & jumlah transaksi.
   - Filter riwayat berdasarkan tanggal.
   - Cetak ulang struk dari riwayat transaksi terdahulu.
   - **Export data ke Excel / CSV** dengan sekali klik.

7. **Kelola Meja & Pengaturan Rental**:
   - Tambah, edit tarif per jam, atau hapus meja PS.
   - Kelola menu makanan/minuman dan harga.
   - Kustomisasi nama rental, alamat, nomor telepon, dan ucapan di struk.
   - **Backup & Restore JSON**: Seluruh data aman dan dapat dipindahkan antar PC.

---

## 🚀 Cara Menjalankan Aplikasi

### Cara 1: Menggunakan File Batch (Paling Praktis)
Cukup klik ganda (**Double Click**) file:
```
start_billing.bat
```
Browser favorit Anda akan langsung terbuka menampilkan aplikasi billing!

### Cara 2: Menjalankan Server Python Lokal
Buka Command Prompt atau PowerShell di folder ini, lalu jalankan:
```bash
python server.py
```
> **Keuntungan**: Anda juga bisa membuka billing ini melalui **HP atau Tablet Operator** yang terhubung di jaringan WiFi yang sama menggunakan alamat IP yang tertera di terminal (misal: `http://192.168.1.139:5000`).

### Cara 3: Buka Langsung Tanpa Server
Cukup klik ganda file `index.html` di browser Anda (Google Chrome, Microsoft Edge, Firefox, dsb.).

---

## 💡 Tips Penggunaan untuk Operator Rental

1. **Aktifkan Speaker / Audio**:
   - Saat pertama kali membuka aplikasi, klik tombol **"Aktifkan Audio"** atau klik di mana saja pada layar agar browser memberikan izin memutar suara alarm.
   - Klik tombol **"🔔 Tes Alarm"** di kanan atas untuk memastikan volume speaker sudah pas terdengar di ruangan rental.
2. **Tambah Waktu Sebelum Habis**:
   - Jika pelanggan meminta *"Mas, tambah 1 jam lagi!"*, cukup klik tombol **"⏱️ + Waktu"** pada kartu meja tersebut, lalu pilih `+ 1 Jam`. Timer akan otomatis bertambah dan alarm tidak akan berbunyi.
3. **Cetak Struk**:
   - Saat menyelesaikan rental, klik **"🖨️ Selesai & Cetak Struk"** untuk langsung memunculkan dialog print ke printer kasir thermal Anda.
