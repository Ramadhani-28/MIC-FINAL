# KasKu Full-Stack (Web + Android)

Project source untuk MVP KasKu: frontend web, backend NestJS, Prisma 7, Supabase PostgreSQL, dan wrapper Android Capacitor.

## Isi project
- `backend/`: NestJS API, Prisma 7, JWT + bcrypt, transaksi pribadi, produk, stok, penjualan, pengaturan toko, rekap harian.
- `frontend/`: web app responsif, juga menjadi sumber tampilan Android.
- `frontend/capacitor.config.ts`: konfigurasi Capacitor.
- `database/schema-notes.md`: catatan skema dan deployment.

## Penting
Ini adalah source code MVP yang perlu dijalankan dan diuji di komputer. Ini belum APK hasil build dan belum production-ready.
Pembayaran gateway belum diintegrasikan; langganan VIP pada MVP perlu diaktifkan secara manual oleh admin sampai provider pembayaran dipilih.
Rekap otomatis memerlukan backend yang selalu aktif (misalnya hosting backend dengan scheduler).

## 1. Persiapan
- Node.js LTS
- Android Studio + Android SDK (untuk APK)
- Akun Supabase
- VS Code

## 2. Siapkan database
1. Di Supabase, buka SQL Editor.
2. Jalankan SQL dari `database/supabase.sql`.
3. Di `backend`, salin `.env.example` menjadi `.env`.
4. Isi DATABASE_URL dan DIRECT_URL dengan password database yang baru. Jangan commit `.env`.

## 3. Jalankan backend
```bash
cd backend
npm install
npx prisma generate
npm run start:dev
```
API berjalan di `http://localhost:3000/api`.
Health check: `http://localhost:3000/api/health`.

## 4. Jalankan frontend web
Buka terminal baru:
```bash
cd frontend
npm install
npm run dev
```
Buka URL Vite yang muncul di terminal. Secara default `http://localhost:5173`.

Untuk web production, build frontend lalu deploy folder `dist` ke hosting static. Atur `VITE_API_URL` ke URL backend.

## 5. Build Android
Dari folder `frontend`:
```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
Di Android Studio tunggu Gradle selesai. Untuk membuat APK:
`Build > Build Bundle(s) / APK(s) > Build APK(s)`.

## 6. Fitur yang tersedia pada MVP
- Register/login.
- Dashboard dan transaksi pemasukan/pengeluaran.
- CRUD transaksi.
- CRUD produk UMKM dan perubahan stok.
- Pencatatan penjualan multi-produk dan pengurangan stok dalam transaksi database.
- Ringkasan penjualan harian.
- Pengaturan nama toko dan jam tutup.
- VIP flag pada akun untuk membatasi endpoint UMKM.
- Scheduler rekap harian server-side.

## 7. Batasan sebelum dipakai sungguhan
- Ganti JWT_SECRET dengan secret acak panjang.
- Tambahkan rate limiting, email verification, reset password, audit log, backup, dan monitoring.
- Integrasikan payment gateway resmi dengan webhook yang diverifikasi di backend.
- Uji timezone, concurrency stok, dan skenario pembatalan/refund.
- Jangan menyimpan secret database atau service-role key di frontend.
- Untuk akses dari HP fisik saat development, `localhost` pada HP bukan komputer. Gunakan IP LAN komputer atau deploy backend HTTPS dan atur `VITE_API_URL`.

## Fitur tambahan (diagram, anggaran, tabungan, kasir multi-produk)
Setelah mengganti source, jalankan migrasi Prisma pada backend:
```bash
cd backend
npx prisma db push
npx prisma generate
npm run start:dev
```
Checkout UMKM kini membuat catatan pemasukan kategori `Penjualan UMKM` dalam tabel transaksi, selain menyimpan penjualan dan mengurangi stok. Ini membuat saldo dashboard ikut bertambah dan sengaja dihitung sebagai pemasukan.


## Guest Mode, Migrasi Data, dan Riwayat Aktivitas

- Pengguna dapat melanjutkan sebagai Guest tanpa akun.
- Data Guest disimpan lokal pada browser/perangkat dan tidak dikirim ke API sampai registrasi dengan migrasi.
- Guest dapat membuat akun melalui tombol **Buat akun**; frontend mengirim `account` dan `guestData` ke `POST /api/auth/register-with-migration`.
- Backend memindahkan transaksi, produk, penjualan beserta item, pengaturan toko, rekap, anggaran, target tabungan, dan riwayat aktivitas dalam satu transaksi database.
- Data lokal hanya dibersihkan setelah backend mengonfirmasi migrasi berhasil.
- Riwayat aktivitas tersedia pada menu **Aktivitas**.
- Tabel baru: `activity_logs` dan `migration_receipts`. Receipt memakai `session_id` unik untuk mencegah duplikasi ketika request migrasi diulang. Jalankan SQL tambahan pada bagian akhir `database/supabase.sql` atau terapkan perubahan Prisma schema melalui migrasi.

**Catatan sesi Guest:** frontend menggunakan `localStorage` untuk data Guest selama aplikasi berjalan, tetapi menghapus workspace Guest setiap kali JavaScript aplikasi melakukan cold-start. Dengan demikian, perpindahan halaman dan perpindahan sementara ke aplikasi lain tidak menghapus data, sedangkan reload penuh atau pembukaan ulang aplikasi memulai sesi Guest kosong. Perilaku cold-start tetap perlu diuji pada APK Android.
