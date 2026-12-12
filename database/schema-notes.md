# Database
Jalankan `supabase.sql` di Supabase SQL Editor. Schema dibuat oleh SQL.
Prisma memakai schema `public`. Jangan menjalankan `prisma migrate dev` ke database production.
Untuk perubahan skema berikutnya, buat migration Prisma secara lokal lalu tinjau SQL sebelum diterapkan.


Tambahan fitur KasKu: tabel `budgets` menyimpan batas pengeluaran per kategori/periode; `savings_goals` menyimpan target dan saldo tabungan yang telah terkumpul. Sinkronkan dengan `npx prisma db push`.

## ActivityLog
`activity_logs` menyimpan riwayat aktivitas akun: aksi, entitas, ID entitas, deskripsi, data sebelum/sesudah, dan waktu aktivitas. Relasi `user_id` mengarah ke `users.id` dengan cascade delete.


## MigrationReceipt
`migration_receipts` menyimpan ID sesi Guest yang sudah berhasil dimigrasikan. Kolom `session_id` unik membuat retry request registrasi tidak menggandakan data; receipt terhubung ke akun hasil migrasi.
