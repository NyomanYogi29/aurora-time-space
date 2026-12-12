# Panduan Demo & Testing Webhook Midtrans Sandbox (Localhost)

Saat menjalankan backend di `http://localhost:3001`, server Midtrans Sandbox membutuhkan URL HTTPS publik agar dapat mengirim HTTP Notification Webhook (`POST /api/webhooks/midtrans`).

## 1. Jalankan Tunnel Lokal

Pilih salah satu tool tunneling berikut saat backend (`bun run dev:backend`) aktif di port `3001`:

### Opsi A — Cloudflare Tunnel (tanpa akun)
```bash
cloudflared tunnel --url http://localhost:3001
```

### Opsi B — ngrok
```bash
ngrok http 3001
```

Salin URL HTTPS publik yang dihasilkan (contoh: `https://example-name.trycloudflare.com`).

## 2. Konfigurasi di Midtrans Sandbox Dashboard

1. Login ke **Midtrans Dashboard** (pastikan mode **Sandbox**).
2. Buka **Settings → Configuration**.
3. Pada kolom **Payment Notification URL**, isi:
   ```text
   https://<tunnel-url>/api/webhooks/midtrans
   ```
4. Simpan perubahan.

## 3. Alur Pengujian End-to-End

1. Pastikan `.env` sudah terisi `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`, dan `MIDTRANS_IS_PRODUCTION="false"`.
2. Buat booking via `POST /api/bookings` untuk mendapatkan `bookingCode`, `snapToken`, dan `paymentUrl`.
3. Buka `paymentUrl` (atau Snap Popup) lalu pilih metode pembayaran (mis. VA / QRIS / GoPay).
4. Selesaikan pembayaran di **Midtrans Payment Simulator** (`https://simulator.sandbox.midtrans.com/`).
5. Backend akan menerima `POST /api/webhooks/midtrans`, memverifikasi `signature_key` (SHA-512), mengubah status `Payment` → `PAID` dan `Booking` → `CONFIRMED`, serta mengirim respons `200 OK`.
6. Verifikasi status terbaru melalui `GET /api/payments/:bookingCode/status` (atau `POST /api/payments/:bookingCode/sync` sebagai fallback jika webhook tertunda).
