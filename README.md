# Get The Book — Sistem Pengajuan Membership (SOA)

Implementasi **Use Case UC-01: Pengajuan Membership pada Fitur Manajemen Profil** untuk aplikasi **Get The Book**, dibangun menggunakan arsitektur **SOA** dengan **Node.js + Express.js + PostgreSQL** serta **Web Client (HTML, CSS, Vanilla JS)**.

## Arsitektur 7 Layanan SOA (`src/services/`)
1. `identityAuthorizationService.js` — Login JWT, Verify Session, Authorize Role (`401`, `403`)
2. `profileService.js` — Data Profil & Status Membership
3. `membershipValidationService.js` — Validasi NIK 16 digit (`400`), Kelengkapan Dokumen, Persetujuan, & Cek Duplikasi (`409`)
4. `membershipDocumentService.js` — Upload KTP & Foto Diri dengan KTP (`multer`, `413` > 5 MB, `415` non-JPG/PNG) + Metadata di PostgreSQL
5. `membershipApplicationService.js` — **Orkestrator utama** pengajuan membership (`PENDING`), detail/status terbaru, dan pembatalan/hapus membership
6. `membershipVerificationService.js` — Daftar pengajuan `PENDING` & Verifikasi Admin (`APPROVED`, `NEEDS_REVISION`, `REJECTED`)
7. `notificationService.js` — Pengiriman & riwayat notifikasi pengguna

## Cara Menjalankan di Lokal (macOS / Windows)

### 1. Buat Database PostgreSQL
Buat database kosong bernama `get_the_book` melalui **pgAdmin 4** (atau terminal `createdb get_the_book`).

### 2. Konfigurasi `.env`
Salin `.env.example` menjadi `.env`, lalu sesuaikan `DATABASE_URL` dengan kredensial PostgreSQL Anda:
```bash
cp .env.example .env
```

### 3. Install Dependensi, Buat Tabel & Seed Data
```bash
npm install
npm run db:setup
```

### 4. Jalankan Server (Backend API + Web Client)
```bash
npm start
```
- **Halaman Pengguna (Sign In & Sign Up):** http://localhost:3000/
- **Portal Khusus Admin Verifikator:** http://localhost:3000/admin

*(Indikator di pojok kiri bawah sidebar akan otomatis menampilkan **`Terhubung: Live API`**.)*

## Akun Pengujian Bawaan (`npm run db:setup`)
- **Pengguna:** `regina22its` / `password123`
- **Admin Verifikator:** `admin` / `admin123`

## Pengujian Postman
Import file `postman/GetTheBook_Membership_SOA.postman_collection.json` ke aplikasi Postman untuk menjalankan seluruh skenario **SUCCESS** dan **FAILED** (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `413`, `415`).
