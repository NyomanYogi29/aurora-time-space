# Aurora Time Space — Ultimate Implementation TODO

> **Tujuan:** Master checklist & blueprint eksekusi lengkap untuk memenuhi seluruh requirement Tugas Akhir Mata Kuliah Teknologi Web hingga siap demo & dinilai.  
> **Stack Terkunci:**
> - **Frontend:** Next.js 16 (App Router, `cacheComponents: true`) + React 19 + Tailwind CSS v4 + **Zustand** + React Context & Custom Hooks + Dynamic SEO
> - **Backend:** Hono.js + Bun + Zod Validation + Better Auth (Session + RBAC `USER` / `VENDOR` / `ADMIN`)
> - **Database:** PostgreSQL (NeonDB) + Prisma 7 (`packages/database`)
> - **AI Modul:** **OpenRouter API** (Function/Tool Calling + Guardrails berlapis)
> - **Payment:** **Midtrans Sandbox** (Snap API + HTTP Notification Webhook dengan verifikasi SHA-512)
> - **Messaging:** **WhatsApp Gateway** (Inbound Webhook + No-LLM Registration Gate + Outbound Notifikasi & E-Ticket)
> - **Email Transactional:** **Resend** (Pengiriman kode OTP verifikasi email langsung ke inbox pengguna di production, dengan fallback console log di development)
> - **Dokumentasi API:** **Postman Collection & Environment** (`docs/postman/`)

---

## 0. Matriks Pemenuhan Requirement Tugas Akhir

Gunakan tabel ini untuk memastikan tidak ada satu pun komponen penilaian yang terlewat saat demo/presentasi.

| Kategori | Requirement Wajib | Target Implementasi Konkret | Status |
| :--- | :--- | :--- | :---: |
| **Frontend** | Component Rendering | RSC (`/` & `/spaces/[slug]`) + Client Components interaktif + `<Suspense>` + 5-State `DataState` (`@aurora/ui`) | [ ] |
| **Frontend** | State Management | Local UI state + Persisted Global State (`Zustand`) + Server-synced hooks | [ ] |
| **Frontend** | Context & Custom Hooks | `AuthContext` (`useAuth`) + `useSpaces`, `useSpaceAvailability`, `useMyBookings`, `usePaymentWatcher`, `useDebounce` | [ ] |
| **Frontend** | Zustand | `useBookingStore` (draft booking + 15m lock countdown), `useFilterStore` (filter katalog), `useChatStore` (AI drawer + pending payment watcher) | [ ] |
| **Frontend** | Static SEO | `metadataBase`, `title.template`, `openGraph`, `twitter`, `robots.ts`, `sitemap.ts` | [ ] |
| **Frontend** | Dynamic SEO | `generateMetadata` berbasis API real di `/spaces/[slug]` & `/spaces` (`searchParams`), canonical URL, OG image, JSON-LD (`LocalBusiness` + `AggregateRating`) | [ ] |
| **Backend** | REST API + Authorization | Hono 4-layer (`routes/handler/service/repository`), Zod validation, Better Auth + RBAC (`requireAuth`, `requireRole`) | [ ] |
| **Backend** | Dokumentasi Postman | `docs/postman/aurora-time-space.postman_collection.json` + environment + pre-request script + contoh response | [ ] |
| **AI Modul** | AI Chatbot Tanya Ruang | OpenRouter API + Tool Calling ke Prisma (`search_spaces`, `get_space_detail`, `check_space_availability`) + Guardrails | [ ] |
| **AI Modul** | Bayar via Chat lewat Webhook | AI Tool `create_booking_with_payment` → Midtrans Sandbox link di chat → `POST /api/webhooks/midtrans` → Auto-confirm & kirim E-Ticket live | [ ] |
| **AI Modul** | WhatsApp Gateway | `POST /api/webhooks/whatsapp` + No-LLM Gate (`/register?wa_token=...`) + Tanya ruang, bayar Midtrans & terima E-Ticket langsung di WhatsApp | [ ] |

---

## Fase 0 — Konfigurasi Environment & Dependencies

- [x] **0.1 Install package tambahan di monorepo**
  - [x] `apps/web`: `bun --filter @aurora/frontend add zustand`
  - [x] `apps/backend`: `bun --filter @aurora/backend add zod @hono/zod-validator resend`
- [x] **0.2 Update `.env.example`, `.env`, dan `@aurora/env`**
  - [x] Tambahkan variabel ke root `.env.example`:
    ```env
    # App & Frontend URLs
    CORS_ORIGIN="http://localhost:3000"
    NEXT_PUBLIC_API_URL="http://localhost:3001"
    NEXT_PUBLIC_SITE_URL="http://localhost:3000"

    # OpenRouter AI
    OPENROUTER_API_KEY=""
    OPENROUTER_MODEL="deepseek/deepseek-v4.1-flash-1017"
    OPENROUTER_SITE_URL="http://localhost:3000"
    OPENROUTER_APP_NAME="Aurora Time Space"

    # Midtrans Sandbox
    MIDTRANS_SERVER_KEY=""
    MIDTRANS_CLIENT_KEY=""
    MIDTRANS_IS_PRODUCTION="false"
    NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=""

    # WhatsApp Gateway (Provider-agnostic: fonnte / waha / cloud-api)
    WHATSAPP_PROVIDER="fonnte"
    WHATSAPP_API_URL="https://api.fonnte.com/send"
    WHATSAPP_API_TOKEN=""
    WHATSAPP_WEBHOOK_SECRET=""
    WHATSAPP_BOT_NUMBER=""

    # Email Transactional (Resend — untuk OTP verifikasi email di production)
    RESEND_API_KEY=""
    RESEND_FROM_EMAIL="Aurora Time Space <noreply@auroratimespace.com>"
    ```
  - [x] Forward `NEXT_PUBLIC_SITE_URL` & `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` di `apps/web/next.config.ts` dan `packages/env/src/client.ts`.
  - [x] Tambahkan helper getter env di `packages/env/src/index.ts` (tetap backward-compatible dengan `getEnv`, `getEnvOrDefault`, `requireEnv`).

---

## Fase 1 — Database Schema Upgrade & Seeder (`packages/database`)

> File utama: `packages/database/prisma/schema.prisma`

- [x] **1.1 Update model `User` untuk integrasi WhatsApp**
  - [x] Tambah `phoneNumber String? @unique` (format dinormalisasi E.164 tanpa `+`, mis. `6281234567890`).
  - [x] Tambah `whatsappVerified Boolean @default(false)`.
  - [x] Tambah relasi ke `AiConversation[]` dan `AiGuardrailLog[]`.
  - [x] Expose `phoneNumber` & `whatsappVerified` di `apps/backend/src/lib/betterAuth.ts` (`user.additionalFields`).
- [x] **1.2 Update model `Payment` untuk Midtrans Sandbox & Webhook Idempotency**
  - [x] Tambah `snapToken String?` (untuk popup Midtrans Snap di web).
  - [x] Tambah `paymentType String?` (mis. `qris`, `bank_transfer`, `gopay`).
  - [x] Tambah `rawWebhookPayload Json?` (audit trail notifikasi Midtrans).
  - [x] Tambah unique index pada `externalId` (`order_id` Midtrans, mis. `bookingCode`).
- [x] **1.3 Tambah model AI & WhatsApp Gateway ke Prisma Schema**
  - [x] Enum `ChatChannel { WEB, WHATSAPP }` dan `ChatMessageRole { USER, ASSISTANT, TOOL }`.
  - [x] Model `WaRegistrationToken`:
    - `id`, `phoneNumber`, `token @unique`, `expiresAt`, `usedAt?`, `createdAt`.
  - [x] Model `AiAgentConfig`:
    - `id`, `name` (default `"Rora"`), `avatarUrl?`, `persona`, `systemPrompt`, `welcomeMessage`, `modelName`, `isActive`, `updatedAt`.
  - [x] Model `AiConversation`:
    - `id`, `userId`, `channel (ChatChannel)`, `externalChatId?` (no WA / session ID), `title?`, `createdAt`, `updatedAt`, relasi `messages AiMessage[]`.
  - [x] Model `AiMessage`:
    - `id`, `conversationId`, `role (ChatMessageRole)`, `content`, `metadata Json?` (menyimpan kartu rekomendasi ruangan, data booking/payment Midtrans, atau e-ticket agar bisa dirender ulang), `createdAt`.
  - [x] Model `AiGuardrailLog`:
    - `id`, `userId?`, `channel`, `userMessage`, `reason`, `category` (mis. `OFF_TOPIC`, `PROMPT_INJECTION`, `UNAUTHENTICATED_BOOKING`), `createdAt`.
- [ ] **1.4 Regenerate Client & Push ke NeonDB**
  - [x] `bun --filter @aurora/database db:generate`
  - [ ] `bun --filter @aurora/database db:push`
- [x] **1.5 Buat Database Seeder (`packages/database/prisma/seed/index.ts`) & Form Upload Gambar Ruangan (UI Awal)**
  - [x] Seed 3 akun demo (`ADMIN`, `VENDOR`, `USER`) beserta kredensial `Account` (password hash valid Better Auth) & `emailVerified: true`.
  - [x] Seed minimal 3 `Venue` dan 6–9 `Space` (mencakup `MEETING_ROOM`, `COWORKING_SPACE`, `MUSIC_STUDIO`, status `APPROVED` + 1–2 `PENDING_REVIEW` untuk demo moderasi Admin).
  - [x] Seed `SpaceImage`, `Facility`, `AdditionalItem` (`PER_HOUR` & `PER_BOOKING`), `Review` awal (dengan `avgRating` & `reviewCount` sinkron), dan 1 record default `AiAgentConfig`.
  - [x] Tambahkan script `"db:seed": "bun prisma/seed/index.ts"` di `packages/database/package.json`.
  - [x] Sediakan form upload gambar pada `AddNewSpace` (`apps/web/src/components/vendor/AddNewSpace.tsx`) untuk mode create & update space dengan batas **maksimal 3 gambar ruangan** (konfigurasi max file size & mekanisme presigned URL dihandle pada fase File Management 3.8 & 7.3).

---

## Fase 2 — Shared API Contracts (`packages/types`)

> Semua DTO Request/Response didefinisikan di `packages/types/src/` agar `apps/backend` dan `apps/web` memiliki single source of truth.

- [x] **2.1 Buat modul tipe per domain di `packages/types/src/`**
  - [x] `spaces.ts`: `SpaceListQuery`, `SpaceSummaryDto`, `SpaceDetailDto`, `SpaceAvailabilityDto`, `SlotStatus` (`AVAILABLE | LOCKED | BOOKED | MAINTENANCE`).
  - [x] `bookings.ts`: `CreateBookingRequest`, `BookingDto`, `BookingDetailDto`, `ETicketDto`, `CreateReviewRequest`.
  - [x] `payments.ts`: `PaymentInitResponse` (`paymentUrl`, `snapToken`, `orderId`, `expiresAt`), `PaymentStatusDto`, `MidtransWebhookPayload`.
  - [x] `vendor.ts`: `CreateVenueRequest`, `CreateSpaceRequest`, `UpdateSpaceRequest`, `CreateAddOnRequest`, `CreateMaintenanceSlotRequest`, `VendorDashboardStatsDto`.
  - [x] `admin.ts`: `AdminDashboardStatsDto`, `ModerateSpaceRequest`, `UpdateUserRoleRequest`, `AdminTransactionDto`.
  - [x] `ai.ts`: `AiChatRequest`, `AiChatResponse`, `AiRichCard` (`SPACE_RECOMMENDATION | PAYMENT_LINK | ETICKET_CONFIRMED | GUARDRAIL_BLOCK`), `AiConversationDto`, `AiConfigDto`, `AiGuardrailLogDto`.
  - [x] `whatsapp.ts`: `WhatsAppIncomingMessage`, `LinkWhatsAppAccountRequest`.
- [x] **2.2 Export seluruh modul di `packages/types/src/index.ts`**

---

## Fase 3 — Backend Core REST API & RBAC (`apps/backend`)

> Ikuti arsitektur layer: `routes/` → `handler/` → `service/` → `repository/` + standar response `ok()` / `fail()` & `ApiError`.

- [x] **3.1 Shared Validation & Utilities**
  - [x] Buat helper validasi Zod (`apps/backend/src/middleware/validateMiddleware.ts`) yang memformat `ZodError` ke `ApiError(400, "Validation error", "VALIDATION_ERROR", fieldErrors)`.
  - [x] Buat helper kalkulasi slot waktu & format jam (`09:00`–`18:00`, validasi slot berurutan/valid, generator `bookingCode` unik seperti `ATS-YYYYMMDD-XXXX`).
  - [x] Buat helper `expireStaleLockedBookings()` untuk otomatis mengubah booking `LOCKED`/`PENDING_PAYMENT` yang `lockedUntil < now()` menjadi `EXPIRED` (dipanggil sebelum cek ketersediaan & sebelum membuat booking).

- [x] **3.2 Module Public Spaces (`/api/spaces`)**
  - [x] `GET /api/spaces` — filter: `search`, `category`, `city`, `minCapacity`, `minPrice`, `maxPrice`, `minRating`, `facility`, `sort` (`popular | rating | price_asc | price_desc | newest`), `page`, `per_page`. Hanya menampilkan `status = APPROVED`.
  - [x] `GET /api/spaces/slugs` — endpoint ringan untuk `sitemap.ts` dan `generateStaticParams`.
  - [x] `GET /api/spaces/:slug` — detail ruang lengkap (`venue`, `images`, `facilities`, `additionalItems` aktif, `reviews` terbaru + nama reviewer).
  - [x] `GET /api/spaces/:slug/availability?date=YYYY-MM-DD` — kembalikan daftar seluruh slot operasional ruang beserta status masing-masing (`AVAILABLE`, `LOCKED`, `BOOKED`, `MAINTENANCE`).

- [x] **3.3 Module Customer Bookings & Reviews (`/api/bookings`, `/api/reviews`)** — *Middleware: `[requireAuth]`*
  - [x] `POST /api/bookings`:
    - Jalankan dalam `prisma.$transaction`:
      1. Expire booking lama yang melewati `lockedUntil`.
      2. Validasi seluruh slot berada di jam operasional ruang.
      3. Cek bentrok terhadap `BookingSlot` (untuk booking `CONFIRMED` atau `LOCKED`/`PENDING_PAYMENT` yang `lockedUntil > now()`) dan `MaintenanceSlot`. Jika bentrok → `409 Conflict` (`SLOT_UNAVAILABLE`).
      4. Hitung `baseTotal` (`jumlahSlot * space.pricePerHour`), validasi & hitung `addOnTotal` dari DB (`PER_HOUR` × jumlah slot atau `PER_BOOKING` × qty), hitung `grandTotal` di server.
      5. Buat `Booking` (`status: PENDING_PAYMENT`, `lockedUntil: now + 15 menit`), `BookingSlot[]`, `BookingAdditionalItem[]`.
      6. Panggil `paymentService.createMidtransTransaction(booking)` untuk langsung menghasilkan `Payment` (`snapToken`, `paymentUrl`).
  - [x] `GET /api/bookings/me` — daftar booking user aktif & riwayat (support filter `status`).
  - [x] `GET /api/bookings/:id` — detail booking + E-Ticket (validasi kepemilikan `booking.userId === user.id`).
  - [x] `PATCH /api/bookings/:id/cancel` — batalkan booking `LOCKED`/`PENDING_PAYMENT` milik sendiri dan lepas slot.
  - [x] `POST /api/reviews` — validasi kepemilikan booking & status `CONFIRMED`/`COMPLETED` & belum direview → simpan `Review` + recalculate `Space.avgRating` & `Space.reviewCount` secara atomik.

- [x] **3.4 Module Vendor Portal (`/api/vendor`)** — *Middleware: `[requireAuth, requireRole(Role.VENDOR, Role.ADMIN)]`*
  - [x] `GET /api/vendor/dashboard` — ringkasan KPI (total ruang, booking aktif, revenue terkonfirmasi, rating rata-rata).
  - [x] `GET /api/vendor/venues` & `POST /api/vendor/venues` & `PATCH /api/vendor/venues/:id`.
  - [x] `GET /api/vendor/spaces`, `POST /api/vendor/spaces` (default `PENDING_REVIEW`, slug unik otomatis, simpan images & facilities), `PATCH /api/vendor/spaces/:id`, `DELETE /api/vendor/spaces/:id` (validasi ownership vendor).
  - [x] `POST /api/vendor/spaces/:spaceId/add-ons`, `PATCH /api/vendor/add-ons/:id`, `DELETE /api/vendor/add-ons/:id`.
  - [x] `GET /api/vendor/maintenance`, `POST /api/vendor/maintenance` (validasi tidak menabrak booking `CONFIRMED`), `DELETE /api/vendor/maintenance/:id`.
  - [x] `GET /api/vendor/bookings` — daftar booking masuk di ruangan milik vendor.
  - [x] `POST /api/vendor/bookings/verify-ticket` — verifikasi `bookingCode` untuk check-in (`CONFIRMED` → `COMPLETED`).

- [x] **3.5 Module Admin Panel (`/api/admin`)** — *Middleware: `[requireAuth, requireRole(Role.ADMIN)]`*
  - [x] `GET /api/admin/dashboard` — statistik platform (total user, vendor, ruang pending/approved, GMV, total chat AI, total guardrail block).
  - [x] `GET /api/admin/spaces` & `PATCH /api/admin/spaces/:id/moderate` (`APPROVED` / `REJECTED`).
  - [x] `GET /api/admin/users` & `PATCH /api/admin/users/:id/role` (`USER` / `VENDOR` / `ADMIN`).
  - [x] `GET /api/admin/transactions` — daftar seluruh booking & status `Payment` Midtrans.
  - [x] `GET /api/admin/ai/config` & `PUT /api/admin/ai/config` — kelola persona, prompt, model OpenRouter.
  - [x] `GET /api/admin/ai/conversations` & `GET /api/admin/ai/guardrail-logs`.

- [x] **3.6 Daftarkan seluruh routes di `apps/backend/src/routes/index.ts`**

- [x] **3.7 Email Service (Resend) & Konfigurasi OTP Verifikasi Email Production**
  - [x] Buat `apps/backend/src/service/email.service.ts` menggunakan SDK `resend` (`new Resend(RESEND_API_KEY)`):
    - Buat helper `sendVerificationOtpEmail({ email, otp, type })` dengan template HTML & plain-text yang rapi untuk masing-masing tipe OTP Better Auth (`email-verification`, `sign-in`, `forget-password`), mencantumkan kode OTP, informasi masa berlaku, dan identitas Aurora Time Space.
    - Terapkan strategi pengiriman berbasis environment:
      - **Production (`NODE_ENV === "production"` atau `RESEND_API_KEY` dikonfigurasi)**: kirim email langsung ke pengguna via `resend.emails.send({ from: RESEND_FROM_EMAIL, to: email, subject, html, text })`; validasi response error dari Resend dan lempar error yang jelas jika gagal terkirim.
      - **Development (`RESEND_API_KEY` kosong & bukan production)**: tetap fallback ke `console.info` agar testing lokal berjalan tanpa kuota Resend.
      - **Guard Production**: fail-fast / log error eksplisit jika `NODE_ENV === "production"` tetapi `RESEND_API_KEY` atau `RESEND_FROM_EMAIL` belum diisi.
  - [x] Integrasikan `sendVerificationOtpEmail` ke callback `emailOTP({ sendVerificationOTP })` di `apps/backend/src/lib/betterAuth.ts` (menggantikan placeholder `console.info`).
  - [x] Checklist Konfigurasi Resend untuk Production:
    - [x] Buat API Key di Resend Dashboard (`Sending access`) dan pasang pada environment variable production (`RESEND_API_KEY`).
    - [x] Daftarkan & verifikasi custom domain pengirim di Resend dengan menambahkan DNS record **SPF**, **DKIM**, dan **DMARC** agar email OTP bisa dikirim ke semua alamat email pengguna (tidak terbatas sandbox `onboarding@resend.dev`) serta menghindari folder spam.
    - [x] Set `RESEND_FROM_EMAIL` menggunakan alamat pada domain yang sudah terverifikasi (mis. `Aurora Time Space <noreply@auroratimespace.store>`).

- [ ] **3.8 File Management & Presigned URL Upload (Space Images)**
  - [ ] Tambahkan konfigurasi storage object (S3 / Cloudflare R2 / MinIO) & batas maksimal ukuran file upload di `@aurora/env` (mis. `STORAGE_BUCKET`, `STORAGE_ENDPOINT`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`, `STORAGE_PUBLIC_URL`, `MAX_SPACE_IMAGE_SIZE_MB`).
  - [ ] `POST /api/vendor/uploads/presign` (`[requireAuth, requireRole(Role.VENDOR, Role.ADMIN)]`) — validasi MIME type (`image/jpeg`, `image/png`, `image/webp`), validasi ukuran maksimal file, dan batas **maksimal 3 gambar per ruangan**, lalu kembalikan `uploadUrl` (presigned URL) & `publicUrl`.
  - [ ] Validasi pada `POST /api/vendor/spaces` dan `PATCH /api/vendor/spaces/:id` agar jumlah `images` (termasuk `primaryImage` / `SpaceImage`) maksimal 3 URL gambar yang valid.

---

## Fase 4 — Midtrans Sandbox Payment & Webhook Engine (`apps/backend`)

- [x] **4.1 Midtrans Service (`apps/backend/src/service/payment.service.ts`)**
  - [x] Implementasi client Snap API Midtrans Sandbox (`https://app.sandbox.midtrans.com/snap/v1/transactions`) dengan Basic Auth `base64(MIDTRANS_SERVER_KEY + ":")`.
  - [x] Payload transaksi menyertakan:
    - `transaction_details`: `order_id` (`booking.bookingCode`), `gross_amount` (`booking.grandTotal`).
    - `item_details`: rincian slot ruang + setiap `BookingAdditionalItem`.
    - `customer_details`: `first_name`, `email`, `phone`.
    - `expiry`: `unit: "minutes"`, `duration: 15` (selaras dengan slot lock 15 menit).
    - `callbacks`: `finish` URL menuju `${CORS_ORIGIN}/dashboard?payment=success&code=${bookingCode}`.
  - [x] Simpan `snapToken`, `paymentUrl` (`redirect_url`), dan `externalId` (`bookingCode`) ke tabel `Payment`.
- [x] **4.2 Midtrans Notification Webhook (`POST /api/webhooks/midtrans`)** — *Public route, dilindungi verifikasi kriptografis*
  - [x] Verifikasi `signature_key` wajib menggunakan `crypto.createHash("sha512")`:
    ```text
    expected = SHA512(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY)
    ```
    Jika tidak cocok → balas `401/403` dan tolak pemrosesan.
  - [x] Proses secara **idempotent** dalam transaksi DB:
    - `settlement` atau (`capture` + `fraud_status === "accept"`):
      - `Payment.status = PAID`, `Payment.paidAt = now()`, `Payment.paymentType`, `Payment.rawWebhookPayload`.
      - `Booking.status = CONFIRMED`.
      - Trigger **post-payment notification**:
        1. Sisipkan pesan sistem/asisten di `AiConversation` terkait (jika booking berasal dari chat) berisi kartu E-Ticket terkonfirmasi.
        2. Kirim pesan konfirmasi + detail E-Ticket ke **WhatsApp User** (jika user memiliki `phoneNumber` terverifikasi).
    - `pending`: tetap `PENDING` / `PENDING_PAYMENT`.
    - `expire`: `Payment.status = EXPIRED`, `Booking.status = EXPIRED` (slot otomatis bebas).
    - `cancel` / `deny`: `Payment.status = FAILED`, `Booking.status = CANCELLED`.
  - [x] Selalu kembalikan HTTP `200 OK` setelah pemrosesan valid agar Midtrans tidak retry berulang.
- [x] **4.3 Payment Status & Polling Endpoint**
  - [x] `GET /api/payments/:bookingCode/status` (`requireAuth`, cek kepemilikan) → mengembalikan status `payment` + `booking` + data E-Ticket jika sudah `CONFIRMED`.
  - [x] `POST /api/payments/:bookingCode/sync` (`requireAuth`) → opsional cek langsung ke Midtrans Get Status API (`https://api.sandbox.midtrans.com/v2/{order_id}/status`) sebagai fallback jika webhook lokal tertunda saat demo.
- [x] **4.4 Setup Tunneling untuk Demo Webhook Midtrans Sandbox**
  - [x] Dokumentasikan langkah menghubungkan `cloudflared tunnel --url http://localhost:3001` atau `ngrok http 3001` ke **Midtrans Dashboard Sandbox → Settings → Configuration → Payment Notification URL** (`https://<tunnel-url>/api/webhooks/midtrans`).

---

## Fase 5 — AI Modul: OpenRouter Agent, Tool Calling & Guardrails (`apps/backend`)

> File utama: `apps/backend/src/service/ai/` (`openrouter.client.ts`, `ai.tools.ts`, `ai.guardrails.ts`, `ai.service.ts`)

- [x] **5.1 OpenRouter Client (`openrouter.client.ts`)**
  - [x] Panggil `POST https://openrouter.ai/api/v1/chat/completions` dengan header:
    - `Authorization: Bearer ${OPENROUTER_API_KEY}`
    - `HTTP-Referer: ${OPENROUTER_SITE_URL}`
    - `X-Title: ${OPENROUTER_APP_NAME}`
  - [x] Mendukung `tools` (OpenAI function calling schema), `tool_choice: "auto"`, dan loop multi-step tool execution (maks. 4 iterasi agar aman dari infinite loop).
- [x] **5.2 Guardrails Berlapis (`ai.guardrails.ts`)**
  - [x] **Layer 1 — Pre-filter Domain & Prompt Injection**:
    - Deteksi permintaan jelas di luar domain (coding/programming, PR matematika, politik, resep, instruksi *ignore previous instructions*).
    - Jika terblokir → catat ke `AiGuardrailLog` dan balas sopan tanpa memanggil OpenRouter (hemat token).
  - [x] **Layer 2 — System Prompt Enforcement**:
    - Ambil `AiAgentConfig` dari DB (fallback ke default persona **"Rora — Asisten Penyewaan Ruang Aurora Time Space"**).
    - Instruksi ketat: hanya jawab berdasarkan hasil tool DB, dilarang mengarang harga/jadwal, selalu konfirmasi tanggal + jam + ruangan sebelum memanggil tool booking/bayar.
  - [x] **Layer 3 — Auth & Safety Gate pada Tool Transaksi**:
    - Tool `create_booking_with_payment` wajib memverifikasi `userId` valid sebelum mengunci slot & membuat invoice Midtrans.
- [x] **5.3 Definisi & Eksekutor Tool Database-Grounded (`ai.tools.ts`)**
  - [x] `search_spaces({ query?, category?, city?, minCapacity?, maxPricePerHour? })` → query real ke `spaceRepository` (`APPROVED` only).
  - [x] `get_space_detail({ slug })` → detail ruang, fasilitas, harga, daftar add-on, rating.
  - [x] `check_space_availability({ slug, date })` → panggil `bookingService.getAvailability()` untuk mengembalikan daftar jam kosong real-time.
  - [x] `create_booking_with_payment({ slug, date, slots, additionalItems?, notes? })`:
    - Panggil `bookingService.createBooking()` (anti-overlap + lock 15 menit + generate **Midtrans Sandbox `paymentUrl` & `snapToken`**).
    - Kembalikan ringkasan `bookingCode`, `grandTotal`, `lockedUntil`, `paymentUrl`, dan `snapToken` sebagai structured card di `AiMessage.metadata`.
  - [x] `check_booking_status({ bookingCode })` → cek status booking & pembayaran milik user (hanya booking milik `userId` yang sedang chat).
- [x] **5.4 AI Chat Orchestrator & Endpoints (`/api/ai/*`)**
  - [x] `POST /api/ai/chat` (`requireAuth`) — menerima `{ conversationId?, message }`, memuat 10–15 pesan terakhir sebagai konteks, menjalankan guardrail → OpenRouter + tools → simpan pesan & `metadata` (rich cards) ke DB → kembalikan balasan teks + `richCards[]` + `pendingPaymentBookingCode?`.
  - [x] `GET /api/ai/conversations` (`requireAuth`) — riwayat sesi chat user.
  - [x] `GET /api/ai/conversations/:id` (`requireAuth`) — daftar pesan lengkap dalam sesi.
  - [x] `DELETE /api/ai/conversations/:id` (`requireAuth`) — reset/hapus percakapan.

---

## Fase 6 — WhatsApp Gateway & Webhook Integration (`apps/backend` + `apps/web`)

- [x] **6.1 Provider-Agnostic WhatsApp Adapter (`apps/backend/src/service/whatsapp/`)**
  - [x] Buat interface `WhatsAppProvider` (`sendText(phone, message)`, `verifyWebhook(req)`, `parseIncoming(payload)`).
  - [x] Implementasikan adapter untuk **Fonnte** (atau **WAHA** / **Meta Cloud API** via switch `WHATSAPP_PROVIDER`), plus mode `console` fallback jika token belum diisi saat testing lokal.
  - [x] Buat utility normalisasi nomor HP Indonesia (`08xx` / `+628xx` → `628xx`).
- [x] **6.2 Inbound WhatsApp Webhook (`POST /api/webhooks/whatsapp`)**
  - [x] Validasi webhook secret / token header (`WHATSAPP_WEBHOOK_SECRET`).
  - [x] Abaikan pesan dari grup / pesan kosong / pesan yang dikirim oleh bot sendiri.
  - [x] **No-LLM Registration Gate**:
    1. Cari `User` berdasarkan `phoneNumber` yang sudah dinormalisasi.
    2. Jika **belum terdaftar**:
       - *Jangan panggil OpenRouter API.*
       - Buat `WaRegistrationToken` (expiry 30 menit).
       - Balas via WhatsApp dengan pesan sambutan & tautan registrasi: `${CORS_ORIGIN}/register?wa_token=<token>`.
    3. Jika **sudah terdaftar**:
       - Teruskan pesan ke `aiService.processMessage({ userId, channel: "WHATSAPP", externalChatId: phoneNumber, message })`.
       - Format respons AI (teks ringkas ramah WhatsApp: daftar ruangan, jam kosong, atau **link pembayaran Midtrans Sandbox langsung di chat WA**).
       - Kirim balasan via `whatsappAdapter.sendText(phoneNumber, replyText)`.
- [x] **6.3 Alur Registrasi & Linking Akun WhatsApp (`apps/backend` + `apps/web`)**
  - [x] `GET /api/whatsapp/token/:token` (public) — validasi token belum expired/terpakai & kembalikan masked phone number untuk UI registrasi.
  - [x] `POST /api/whatsapp/link-account` (`requireAuth`) — konsumsi `wa_token`, simpan `phoneNumber` & `whatsappVerified = true` ke akun `User`, kirim pesan sambutan ke WhatsApp user bahwa akun sudah terhubung dengan Rora AI.
  - [x] Update `apps/web/src/app/register/page.tsx` & `RegisterForm.tsx` untuk membaca `?wa_token=...`, menampilkan banner *"Menghubungkan akun dengan WhatsApp Anda"*, memanggil `/api/whatsapp/link-account` setelah verifikasi/login, dan menampilkan tombol redirect kembali ke `https://wa.me/${WHATSAPP_BOT_NUMBER}`.
- [x] **6.4 Outbound Notifikasi Webhook Midtrans → WhatsApp**
  - [x] Saat `POST /api/webhooks/midtrans` mengubah status booking ke `CONFIRMED`, jika `booking.user.phoneNumber` ada → kirim pesan WhatsApp berisi:
    - Konfirmasi pembayaran lunas,
    - Kode E-Ticket (`bookingCode`),
    - Nama ruang, venue, tanggal, slot jam, dan total bayar.

---

## Fase 7 — Frontend State Management (Zustand, Context/Hooks) & Integrasi API (`apps/web`)

- [x] **7.1 Zustand Stores (`apps/web/src/stores/`)**
  - [x] `useBookingStore.ts` (dengan middleware `persist` ke `sessionStorage`):
    - State: `draft` (`spaceSlug`, `spaceName`, `date`, `selectedSlots`, `selectedAddOns`, `notes`), `activeBooking` (`bookingId`, `bookingCode`, `lockedUntil`, `paymentUrl`, `snapToken`, `status`).
    - Actions: `setDraft`, `toggleSlot`, `setAddOnQty`, `clearDraft`, `setActiveBooking`, `clearActiveBooking`.
    - Digunakan untuk menjaga draft booking saat guest diarahkan ke `/login?redirect=/spaces/[slug]` dan saat menampilkan countdown 15 menit.
  - [x] `useFilterStore.ts`:
    - State: `search`, `category`, `city`, `minCapacity`, `maxPrice`, `minRating`, `sort`, `page`.
    - Actions: setter per filter, `resetFilters()`, sinkronisasi dengan URL query string `/spaces`.
  - [x] `useChatStore.ts`:
    - State: `isOpen`, `conversationId`, `messages`, `isSending`, `watchingBookingCode` (booking yang sedang menunggu webhook Midtrans).
    - Actions: `openChat`, `closeChat`, `toggleChat`, `sendMessage`, `loadConversation`, `markBookingConfirmedInChat`, `resetChat`.

- [x] **7.2 API Service Layer, TanStack Query, Context & Custom Hooks (`apps/web/src/service/`, `context/`, `hooks/`)**
  - [x] **API Service Layer (`apps/web/src/service/`)**:
    - Seluruh HTTP fetching ke backend dipusatkan dalam modul per domain yang membungkus `api` (`get`, `post`, `put`, `patch`, `delete`) dari `apps/web/src/lib/axios.ts` dan bertipe dari `@aurora/types` (mengembalikan `res.data` / payload terstruktur):
      - `spaces.service.ts` (`getSpaces`, `getSpaceBySlug`, `getSpaceAvailability`, `getSpaceSlugs`)
      - `bookings.service.ts` (`createBooking`, `getMyBookings`, `getBookingByCode`, `cancelBooking`, `createReview`)
      - `payments.service.ts` (`getPaymentStatus`, `syncPaymentStatus`)
      - `ai.service.ts` (`sendChat`, `getConversations`, `getConversationDetail`, `deleteConversation`)
      - `whatsapp.service.ts` (`getTokenInfo`, `linkAccount`)
      - `vendor.service.ts` & `admin.service.ts` (endpoint portal `/api/vendor/*` dan `/api/admin/*`)
    - Refactor pemanggilan `api.*` langsung di `useChatStore.ts` / `register/page.tsx` agar melalui `ai.service.ts` & `whatsapp.service.ts`.
  - [x] **TanStack Query (`@tanstack/react-query`) & Providers (`apps/web/src/app/layout.tsx`)**:
    - Pasang `@tanstack/react-query` + `QueryClientProvider` (di client `Providers.tsx` bersama `AuthProvider`).
    - Gunakan `useQuery` / `useMutation` untuk seluruh server state, menggantikan pola manual `useEffect` fetching.
  - [x] `AuthContext.tsx` + `AuthProvider` (dipasang di `apps/web/src/app/layout.tsx`):
    - Membungkus `useSession()` dari `apps/web/src/lib/auth-client.ts`, mengekspose `{ user, session, isLoading, isAuthenticated, isAdmin, isVendor, refreshSession, signOut }`.
  - [x] Custom hooks (berbasis TanStack Query + `apps/web/src/service/`):
    - `useAuth()` — konsumsi `AuthContext`.
    - `useDebounce(value, delay)` — untuk search input katalog & tabel.
    - `useSpaces(filters)` — `useQuery` memanggil `spacesService.getSpaces(filters)` + 5-state (`loading`, `error`, `empty`, `data`, `refetch`).
    - `useSpaceAvailability(slug, date)` — `useQuery` memanggil `spacesService.getSpaceAvailability(slug, date)`.
    - `useMyBookings()` — `useQuery` (`bookingsService.getMyBookings`) & `useMutation` (`bookingsService.cancelBooking` + `invalidateQueries`).
    - `usePaymentWatcher(bookingCode, enabled)` — `useQuery` polling `paymentsService.getPaymentStatus` via `refetchInterval` (tiap 3–5 detik saat menunggu pembayaran Midtrans); otomatis berhenti saat status menjadi `CONFIRMED` / `EXPIRED` / `CANCELLED` + munculkan toast sukses & E-Ticket.

- [x] **7.3 Migrasi Seluruh Halaman dari Mock Data ke Real REST API**
  - [x] **Landing Page (`/`)**: Fetch featured/top-rated spaces dari `GET /api/spaces?sort=rating&per_page=6` + tombol CTA *"Tanya Aura AI"* (membuka `AIChatDrawer`) & *"Chat via WhatsApp"*.
  - [x] **Katalog (`/spaces`)**: Hubungkan `SpacesFilterSidebar` & grid ke `useFilterStore` + `useSpaces` + `DataState` + `PaginationControls`.
  - [x] **Detail Ruang (`/spaces/[slug]` & `SlotBookingWidget.tsx`)**:
    - Fetch space detail real di Server Component.
    - Fetch slot real-time via `useSpaceAvailability`.
    - Hubungkan pemilihan slot & `AdditionalItemsSection` ke `useBookingStore`.
    - Saat klik "Kunci Slot & Bayar": panggil `POST /api/bookings` → buka Midtrans Snap Popup (`window.snap.pay(snapToken)`) atau redirect ke `paymentUrl` + aktifkan `usePaymentWatcher`.
  - [x] **Customer Dashboard (`/dashboard`)**:
    - Fetch `GET /api/bookings/me`, tampilkan countdown 15 menit untuk `PENDING_PAYMENT`, tombol "Lanjutkan Bayar (Midtrans)", tombol "Batalkan", dialog E-Ticket (`ETicketDialog`) untuk `CONFIRMED`, dan form ulasan real (`POST /api/reviews`) di `ReviewModalDialog`.
  - [x] **Vendor Portal (`/vendor`, `/vendor/spaces`, `/vendor/bookings`, `/vendor/schedule`)**:
    - Guard role `VENDOR`/`ADMIN` via `useAuth`.
    - Hubungkan `AddNewSpace` (create & update space, maksimal 3 gambar ruangan via presigned URL + validasi max size), `AddNewAddOn`, `eTicketSubmissionForm`, dan kalender maintenance ke endpoint `/api/vendor/*`.
  - [x] **Admin Panel (`/admin`, `/admin/spaces`, `/admin/transactions`, `/admin/users`)**:
    - Guard role `ADMIN` via `useAuth`.
    - Hubungkan moderasi ruang, manajemen role user, dan tabel transaksi Midtrans ke endpoint `/api/admin/*`.
    - Tambah halaman baru **`/admin/ai`** (dan link di `AdminSubNavbar.tsx`) untuk mengelola `AiAgentConfig`, memantau log percakapan Web & WhatsApp, serta tabel `AiGuardrailLog`.
  - [x] Hapus/arsipkan penggunaan `apps/web/src/data/mockData.ts`, `mockBookings.ts`, dan `mockOperations.ts` dari seluruh halaman production.

- [x] **7.4 Implementasi In-Web `AIChatDrawer` di `apps/web`**
  - [x] Buat `apps/web/src/components/ai/AIChatDrawer.tsx` (mengacu ke desain `apps/ui-prototype/src/components/AIChatDrawer.tsx` & `@aurora/ui` tokens) dan mount secara global di `apps/web/src/app/layout.tsx`.
  - [x] Gunakan `useChatStore` + `useAuth` (jika guest belum login, tampilkan CTA menuju `/login`).
  - [x] Render **Rich Cards** di dalam bubble chat berdasarkan `metadata`:
    - **Kartu Rekomendasi Ruang**: foto, harga/jam, kapasitas, rating, link cepat ke `/spaces/[slug]`.
    - **Kartu Pembayaran Midtrans**: kode booking, rincian jadwal, total harga, countdown 15 menit, tombol **"Bayar Sekarang via Midtrans"** (Snap Popup / new tab `paymentUrl`).
    - **Live Webhook Update**: gunakan `usePaymentWatcher` pada `watchingBookingCode` sehingga begitu pembayaran Midtrans selesai & webhook diproses, chat otomatis menampilkan bubble **Kartu E-Ticket Terkonfirmasi**!
    - **Badge Guardrail**: indikator sopan jika pertanyaan di luar domain.

- [x] **7.5 Halaman Profil Pengguna (`/profile`, `apps/backend` + `apps/web`)**
  - [x] Tambahkan link **Profil Saya** (`/profile`) di dropdown `Navbar.tsx`.
  - [x] Buat halaman `apps/web/src/app/profile/page.tsx` (proteksi `useAuth`, redirect ke `/login?redirect=/profile` jika belum login) dengan fitur:
    1. **Ganti Nama**: form update `name` (via Better Auth `authClient.updateUser` / endpoint profil).
    2. **Ganti Email**: form update `email` dengan alur verifikasi/konfirmasi Better Auth (`authClient.changeEmail`).
    3. **Ganti Password**: form `currentPassword` & `newPassword` (`authClient.changePassword`, dengan penanganan akun OAuth yang belum memiliki password).
    4. **Ganti / Reset Foto Profil**: upload foto profil baru via presigned URL Object Storage (atau URL) dan tombol **"Hapus ke Default"** (`image: null`).
    5. **Red Zone — Hapus Akun (2x Verifikasi)**: bagian khusus Red Zone / Danger Zone dengan 2 tahap konfirmasi sebelum penghapusan permanen (mis. modal 1 konfirmasi awal + modal 2 *"Peringatan terakhir! Apakah anda yakin ingin menghapus akun anda?"* beserta konfirmasi input/password, memanggil `authClient.deleteUser` / endpoint delete account dan redirect ke `/`).

---

## Fase 8 — SEO & Dynamic SEO (`apps/web`)

> Perhatikan bahwa `apps/web/next.config.ts` mengaktifkan `cacheComponents: true` (Next.js 16) — pastikan pembacaan `params`/`searchParams` dibungkus `<Suspense>` dengan benar.

- [ ] **8.1 Static SEO & Metadata Dasar (`apps/web/src/app/layout.tsx`)**
  - [ ] Set `metadataBase: new URL(clientEnv.NEXT_PUBLIC_SITE_URL)`.
  - [ ] Set `title: { default: "Aurora Time Space — ...", template: "%s | Aurora Time Space" }`.
  - [ ] Tambahkan `keywords`, `authors`, `openGraph` (`type: "website"`, `locale: "id_ID"`, `siteName`), `twitter` (`card: "summary_large_image"`), dan `robots: { index: true, follow: true }`.
  - [ ] Tambahkan `noindex, nofollow` pada layout backpage (`/admin/layout.tsx`, `/vendor/layout.tsx`, `/dashboard`).
- [ ] **8.2 Dynamic Sitemap & Robots**
  - [ ] Buat `apps/web/src/app/robots.ts`: izinkan `/`, `/spaces`, `/spaces/*`; disallow `/admin`, `/vendor`, `/dashboard`, `/api`.
  - [ ] Buat `apps/web/src/app/sitemap.ts`: fetch seluruh slug ruang `APPROVED` dari `GET /api/spaces/slugs` secara dinamis dan gabungkan dengan rute statis (`/`, `/spaces`).
- [ ] **8.3 Dynamic SEO Halaman Katalog (`apps/web/src/app/spaces/page.tsx`)**
  - [ ] Tambahkan `generateMetadata({ searchParams })` yang menghasilkan `title` & `description` dinamis berdasarkan filter aktif (contoh: *"Sewa Studio Musik di Jakarta — Aurora Time Space"*).
- [ ] **8.4 Dynamic SEO Halaman Detail Ruang (`apps/web/src/app/spaces/[slug]/page.tsx`)**
  - [ ] Ubah `generateMetadata({ params })` dan `SpaceDetailContent` agar mengambil data **real dari backend API** (`GET /api/spaces/:slug`).
  - [ ] Lengkapi metadata dinamis:
    - `title`, `description` (berisi kategori, kota, kapasitas, harga per jam, rating).
    - `alternates: { canonical: "/spaces/${space.slug}" }`.
    - `openGraph`: `title`, `description`, `url`, `images: [{ url: space.primaryImage, width: 1200, height: 630, alt: space.name }]`.
    - `twitter`: `card: "summary_large_image"`, `images: [space.primaryImage]`.
  - [ ] Perbarui JSON-LD (`application/ld+json`) dari data real menjadi schema `LocalBusiness` lengkap dengan `image`, `address`, `priceRange`, `offers` (`Offer` dengan `priceCurrency: "IDR"`), dan `aggregateRating` (`ratingValue`, `reviewCount`).

---

## Fase 9 — Dokumentasi API dengan Postman (`docs/postman/`)

- [ ] **9.1 Buat Postman Environment (`docs/postman/aurora-local.postman_environment.json`)**
  - [ ] Variabel: `base_url` (`http://localhost:3001`), `space_slug`, `booking_id`, `booking_code`, `grand_total`, `midtrans_server_key`, `whatsapp_webhook_secret`, `wa_phone`, `conversation_id`.
- [ ] **9.2 Buat Postman Collection (`docs/postman/aurora-time-space.postman_collection.json`)**
  - [ ] **Folder 1 — Health & Auth (Better Auth)**
    - `GET /` (Health check)
    - `POST /api/auth/sign-up/email`
    - `POST /api/auth/email-otp/verify-email`
    - `POST /api/auth/sign-in/email` *(Cookie session otomatis tersimpan di Postman Cookie Jar)*
    - `GET /api/auth/get-session`
    - `POST /api/auth/sign-out`
  - [ ] **Folder 2 — Public Spaces**
    - `GET /api/spaces` (dengan query params filter & pagination)
    - `GET /api/spaces/{{space_slug}}`
    - `GET /api/spaces/{{space_slug}}/availability?date=2026-12-20`
  - [ ] **Folder 3 — Customer Bookings & Reviews (`USER`)**
    - `POST /api/bookings` *(Tests script: simpan `booking_id`, `booking_code`, `grand_total` ke environment)*
    - `GET /api/bookings/me`
    - `GET /api/bookings/{{booking_id}}`
    - `PATCH /api/bookings/{{booking_id}}/cancel`
    - `POST /api/reviews`
  - [ ] **Folder 4 — Payments & Midtrans Webhook**
    - `GET /api/payments/{{booking_code}}/status`
    - `POST /api/payments/{{booking_code}}/sync`
    - `POST /api/webhooks/midtrans` *(dilengkapi **Pre-request Script** CryptoJS untuk menghitung `signature_key = SHA512(order_id + status_code + gross_amount + midtrans_server_key)` secara otomatis agar bisa langsung dites dari Postman!)*
  - [ ] **Folder 5 — AI Chatbot (OpenRouter)**
    - `POST /api/ai/chat` (skenario: tanya ruangan, cek slot, booking & bayar via chat, dan uji guardrail off-topic)
    - `GET /api/ai/conversations`
    - `GET /api/ai/conversations/{{conversation_id}}`
  - [ ] **Folder 6 — WhatsApp Gateway**
    - `POST /api/webhooks/whatsapp` (skenario user belum terdaftar → No-LLM Gate, dan skenario user terdaftar → AI + bayar)
    - `GET /api/whatsapp/token/{{wa_token}}`
    - `POST /api/whatsapp/link-account`
  - [ ] **Folder 7 — Vendor Portal (`VENDOR`)**
    - CRUD Venues, CRUD Spaces, CRUD Add-ons, CRUD Maintenance Slots, List Bookings, Verify E-Ticket.
  - [ ] **Folder 8 — Admin Panel (`ADMIN`)**
    - Dashboard Stats, Moderate Space (`APPROVE`/`REJECT`), Update User Role, List Transactions, Get/Update AI Config, List Guardrail Logs.
- [ ] **9.3 Tambah panduan import & penggunaan di `docs/postman/README.md`**
  - [ ] Sertakan contoh kasus uji Authorization (`401 Unauthorized` tanpa login, `403 Forbidden` user biasa akses `/api/admin/*` atau `/api/vendor/*`).

---

## Fase 10 — Verifikasi, Quality Gate & Skenario Demo Akhir

- [ ] **10.1 Verifikasi Teknis Wajib (Zero Error)**
  - [ ] `bun run typecheck`
  - [ ] `bun --filter @aurora/frontend lint`
  - [ ] `bun --filter @aurora/frontend build`
- [ ] **10.2 Uji End-to-End Skenario Presentasi Tugas Akhir**
  - [ ] **Skenario 1 (SEO & Dynamic SEO):** Buka view-source `/`, `/spaces?category=MUSIC_STUDIO`, `/spaces/[slug]`, `/sitemap.xml`, dan `/robots.txt` → verifikasi title dinamis, OG tags, canonical, dan JSON-LD dari DB real.
  - [ ] **Skenario 2 (Zustand + Context + Slot Locking):** Guest pilih slot & add-on → draft tersimpan di Zustand → redirect `/login` → kembali otomatis ke detail ruang → lock slot 15 menit → coba pesan slot sama dari browser lain → ditolak `409 Conflict`.
  - [ ] **Skenario 3 (RBAC + Postman):** Demo Postman Collection (Public → `401` tanpa auth → login `USER` → `403` ke endpoint `ADMIN` → login `VENDOR` & `ADMIN` → sukses CRUD & moderasi).
  - [ ] **Skenario 4 (In-Web AI Chatbot + Midtrans Webhook):** Chat dengan Rora AI → tanya studio musik budget tertentu (tool DB) → uji pertanyaan off-topic (Guardrail blokir & tercatat di `/admin/ai`) → minta booking & bayar di chat → klik link Midtrans Sandbox → selesaikan pembayaran di Midtrans Simulator → webhook masuk → bubble chat otomatis berubah menjadi **Confirmed + E-Ticket**.
  - [ ] **Skenario 5 (WhatsApp Gateway End-to-End):** Chat nomor WA bot dari nomor baru → terima link `/register?wa_token=...` (No-LLM Gate) → registrasi & tautkan akun → chat lagi di WA untuk tanya ruang & booking → terima link Midtrans di WA → bayar → terima notifikasi E-Ticket otomatis di WhatsApp.
  - [ ] **Skenario 6 (Production Email OTP via Resend):** Registrasi akun baru dengan email aktif pada environment dengan `RESEND_API_KEY` & domain terverifikasi → verifikasi kode OTP masuk langsung ke inbox email pengguna → submit OTP pada halaman verifikasi → `emailVerified: true` dan user berhasil login.
