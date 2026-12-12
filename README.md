# Kedai VIMI - React + Vite + Supabase

Website customer dan dashboard admin Kedai VIMI menggunakan React, Vite, Supabase Auth, PostgreSQL, RLS, dan PostgreSQL RPC.

## Struktur

```text
src/
  components/common/
  contexts/AuthContext.jsx
  layouts/
  pages/customer/
  pages/admin/
  services/
  styles.css
  App.jsx
  main.jsx
public/assets/images/
supabase/migrations/
```

## Menjalankan Lokal

1. Install Node.js 18 atau lebih baru.
2. Salin `.env.example` menjadi `.env`.
3. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
4. Jalankan:

```bash
npm install
npm run dev
```

5. Buka alamat yang ditampilkan Vite, biasanya `http://localhost:5173`.

## Setup Supabase

1. Buat project Supabase baru.
2. Buka SQL Editor dan jalankan berurutan isi file:
   - `supabase/migrations/202612120001_initial_schema.sql`
   - `supabase/migrations/202612120002_rls.sql`
   - `supabase/migrations/202612120003_loyalty_rpc.sql`
   - `supabase/migrations/202612120004_unlimited_loyalty_validity.sql`
3. Aktifkan Email/Password pada Authentication > Providers.
4. Di Project Settings > API, salin Project URL dan `anon`/publishable key ke `.env.local`:

```env
VITE_SUPABASE_URL=https://project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...atau_publishable_key
```

Jangan menaruh `service_role` key di frontend atau mengirimkannya melalui chat.
5. Sesuaikan Supabase Auth URL Configuration:
   - Local: `http://localhost:5173/**` dan `http://127.0.0.1:5173/**`
   - Production: `https://domain-kamu/**`

### Email konfirmasi dengan branding Kedai VIMI

1. Buka Authentication > Email Templates > Confirm signup.
2. Subject: `Konfirmasi email kamu — Kedai VIMI`.
3. Ganti isi template dengan `supabase/templates/confirm-signup.html`.
4. Untuk mengganti pengirim `Supabase Auth <...supabase.io>` dengan alamat Kedai VIMI, atur custom SMTP di Authentication > SMTP Settings menggunakan provider email dan domain yang kamu miliki.
5. Verifikasi domain pengirim pada provider email dan pasang record SPF, DKIM, serta DMARC sesuai petunjuk provider.

Template saja dapat mengubah isi dan tampilan email. Pengirim beralamat `supabase.io` baru dapat diganti setelah custom SMTP dikonfigurasi. Jangan pernah menaruh password SMTP di frontend atau file `.env.example`.

Migrations membuat:

- `profiles`
- `loyalty_cards`
- `loyalty_logs`
- RLS
- Trigger pembuatan profile dan kartu awal
- RPC lookup member, stamp, dan redeem

Untuk project Supabase yang sudah ada, jalankan hanya migration
`202612120004_unlimited_loyalty_validity.sql` melalui SQL Editor. Migration ini menghapus proses expiry, memulihkan kartu lama yang belum diredeem, menggabungkan saldo kartu non-redeemed yang bertumpuk bila perlu, dan tetap menyimpan riwayat loyalty. Kolom `expires_at` lama tetap nullable untuk kompatibilitas, tetapi tidak lagi dipakai untuk menentukan status kartu.

## Provisioning Admin

Tidak ada registrasi admin publik.

1. Buat user melalui Supabase Dashboard atau halaman registrasi customer.
2. Jalankan SQL berikut dengan service owner SQL Editor, ganti email:

```sql
update public.profiles
set role = 'admin'
where email = 'admin@domain-anda.com';
```

Pastikan admin tidak pernah dapat mengubah role melalui frontend. RLS migration tidak menyediakan direct update role.

## Logic Loyalty

- Pembelian 1 cup Matcha Series menambah 1 stamp.
- Maksimum 10 stamp.
- 10 stamp dapat ditukar dengan 1 Original Thai Tea gratis.
- Redeem membuat kartu baru kosong.
- Kartu tidak memiliki masa kedaluwarsa.
- Stamp dan redeem hanya dapat dipanggil melalui RPC oleh admin terotorisasi.

## QR Member

Customer mendapatkan QR berisi `member_code` yang unik.

Admin dapat:

- memindai QR dari kamera;
- mencari menggunakan Member ID;
- menambah stamp;
- mengonfirmasi redeem.

Kamera memerlukan HTTPS atau `localhost`.

## Build Produksi

```bash
npm run build
```

Hasil build berada di folder `dist`.

## Deploy InfinityFree

1. Build project.
2. Upload seluruh isi `dist/` ke document root hosting.
3. Pastikan file `public/.htaccess` tersedia sebagai `.htaccess` di document root. Karena Vite menyalinnya ke `dist/.htaccess`, upload beserta isi dist.
4. Konfigurasikan domain production pada Supabase Auth URL Configuration.
5. Pastikan CORS/redirect URL domain production sesuai.
6. Uji refresh halaman `/loyalty`, `/admin/scan`, dan route lainnya.

## Deploy Vercel

1. Buat project Vercel baru dan import repository ini, atau jalankan `npx vercel` dari root project.
2. Set environment variables di Vercel Project Settings > Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY` (anon/publishable key saja)
3. Pastikan variable diterapkan ke Production dan Preview sesuai kebutuhan.
4. Deploy dengan `npx vercel --prod` atau tombol Deploy di Vercel.
5. Setelah mendapat domain Vercel, tambahkan domain itu di Supabase Authentication > URL Configuration:
   - Site URL: domain produksi Vercel
   - Redirect URL: `https://domain-vercel-kamu/**`
6. Tes refresh langsung pada `/loyalty`, `/admin`, dan `/admin/scan`.

`vercel.json` mengatur build Vite dan fallback React Router. `.vercelignore` mengecualikan file `.env*`; jangan upload atau menambahkan `service_role` key sebagai variable `VITE_*`.

## Environment

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Jangan pernah menaruh `SUPABASE_SERVICE_ROLE_KEY` atau credential database di frontend.

## Pengujian Sebelum Publikasi

- Register dan login customer.
- Pastikan profile, member code, dan kartu awal dibuat otomatis.
- Logout/login dan persistence session.
- QR generation dan scanner admin.
- Pencarian member manual.
- Tambah stamp 1–10.
- Penolakan melebihi 10.
- Redeem pada stamp 10 dan pembuatan kartu baru.
- Kartu tetap aktif tanpa batas masa berlaku, termasuk kartu non-redeemed yang dipulihkan migration.
- Riwayat stamp dan redeem tetap tersedia setelah migration.
- RLS customer tidak dapat membaca member lain atau mengubah role.
- Customer tidak dapat memanggil RPC stamp/redeem.
