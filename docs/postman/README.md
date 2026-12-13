# Dokumentasi Postman — Aurora Time Space API

Direktori ini berisi **Postman Collection** dan **Environment** untuk menguji seluruh endpoint REST API `@aurora/backend` secara lokal maupun saat presentasi.

## 1. Cara Import ke Postman

1. Buka aplikasi **Postman**.
2. Klik **Import** di kiri atas, lalu pilih kedua file berikut:
   - `docs/postman/aurora-time-space.postman_collection.json`
   - `docs/postman/aurora-local.postman_environment.json`
3. Pada dropdown Environment di kanan atas Postman, pilih **`Aurora Time Space - Local`**.
4. Pastikan backend berjalan di `http://localhost:3001` (`bun run dev:backend`) dan database sudah terisi seed (`bun --filter @aurora/database db:seed`).
5. Jika ingin menguji **Midtrans Webhook**, isi variabel `midtrans_server_key` pada Environment dengan nilai `MIDTRANS_SERVER_KEY` dari `.env` Anda.

---

## 2. Alur Pengujian & Contoh Kasus Uji Authorization (RBAC)

Postman secara otomatis menyimpan cookie session Better Auth di **Cookie Jar** setelah Anda menjalankan request `Sign In`.

### A. Public & `401 Unauthorized` (Tanpa Login)
1. Jalankan **Folder 1 → `Sign Out`** (atau pastikan belum login).
2. Jalankan **Folder 2 → `List Spaces`** → hasil `200 OK` (endpoint public).
3. Jalankan **Folder 3 → `Get My Bookings`** atau **Folder 8 → `Admin Dashboard Stats`** → hasil **`401 Unauthorized`** (`"code": "UNAUTHORIZED"`).

### B. `403 Forbidden` (`USER` Biasa Mengakses Endpoint `VENDOR` / `ADMIN`)
1. Jalankan **Folder 1 → `Sign In (Customer Seed)`** (`user@auroratimespace.com` / `Password123!`).
2. Jalankan **Folder 3 → `Get My Bookings`** → hasil `200 OK`.
3. Jalankan **Folder 7 → `Vendor Dashboard Stats`** → hasil **`403 Forbidden`** (`"code": "FORBIDDEN"`).
4. Jalankan **Folder 8 → `Admin Dashboard Stats`** → hasil **`403 Forbidden`** (`"code": "FORBIDDEN"`).

### C. Akses Sukses `VENDOR` & `ADMIN`
1. Jalankan **Folder 1 → `Sign In (Vendor Seed)`** (`vendor@auroratimespace.com` / `Password123!`) → akses **Folder 7** (`200 OK`).
2. Jalankan **Folder 1 → `Sign In (Admin Seed)`** (`admin@auroratimespace.com` / `Password123!`) → akses **Folder 8** (`200 OK`).

---

## 3. Pengujian Alur End-to-End Booking + Midtrans Webhook

1. Jalankan **Folder 2 → `Get Space Detail by Slug`** (otomatis mengisi `space_id`).
2. Jalankan **Folder 1 → `Sign In (Customer Seed)`**.
3. Jalankan **Folder 3 → `Create Booking`** (otomatis menyimpan `booking_id`, `booking_code`, dan `grand_total` ke Environment).
4. Jalankan **Folder 4 → `Midtrans Webhook (Auto SHA-512 Signature)`**:
   - **Pre-request Script** otomatis menghitung `CryptoJS.SHA512(order_id + status_code + gross_amount + midtrans_server_key)`.
   - Backend memverifikasi signature dan mengubah status booking menjadi `CONFIRMED`.
5. Jalankan **Folder 4 → `Get Payment Status`** untuk memverifikasi `bookingStatus: "CONFIRMED"`, `paymentStatus: "PAID"`, dan payload `eTicket`.
