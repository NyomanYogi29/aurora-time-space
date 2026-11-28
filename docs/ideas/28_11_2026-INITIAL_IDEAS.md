# Aurora Time Space — Initial Ideas & Blueprint

> **Tanggal:** 28 November 2026  
> **Konteks:** Tugas Akhir Mata Kuliah Teknologi Web  
> **Status:** Initial Ideation — Pra-Prototyping UI & Design System

---

## 1. Ringkasan Proyek (Project Overview)

**Aurora Time Space** adalah platform marketplace (etalase penyewaan ruangan) berbasis web yang mempertemukan **penyewa ruangan (Customer)** dengan **pemilik/pengelola tempat (Partner)**. Platform ini tidak memiliki atau mengoperasikan ruangan secara langsung, melainkan menyediakan media pencarian, perbandingan fasilitas & harga, konsultasi berbasis AI, hingga pemesanan slot waktu secara terpusat.

Fokus awal mencakup **3 kategori ruangan**:
1. **Meeting Room** — ruang rapat profesional (proyektor, whiteboard, konferensi video, kopi/teh).
2. **Coworking Space** — meja kerja bersama atau ruang fokus harian/per jam (Wi-Fi kencang, colokan listrik, area tenang).
3. **Music Studio** — studio latihan atau rekaman musik (drum akustik, ampli gitar/bass, sound system, peredam suara).

Keunggulan utama sistem:
- **Transparansi budget & fasilitas** dengan filter multidimensi dan kalender ketersediaan real-time.
- **Anti-double booking** menggunakan mekanisme *slot locking* selama 15 menit.
- **AI Agent Konsultan** (In-Web Chatbot & WhatsApp) yang memiliki nama, avatar, persona, akses langsung ke data riil database (*database-grounded*), serta **Guardrails berlapis** agar tetap fokus pada domain penyewaan ruangan.

---

## 2. Pemetaan Constraint Akademik & Arsitektur Monorepo

### 2.1 Checklist Constraint Mata Kuliah

| Domain | Requirement / Constraint | Rencana Implementasi di Aurora Time Space |
| :--- | :--- | :--- |
| **Frontend — Proses & UI** | Proses bisnis, user flow, prinsip usability | Dirancang bertahap dimulai dari prototyping di `apps/ui-prototype` dan distandardisasi ke `packages/ui`. |
| **Frontend — Framework** | Next.js | Next.js 16 (App Router) di `apps/web` (production) & `apps/ui-prototype` (eksperimen UI). |
| **Frontend — State** | State management, component rendering, Context/Hooks, Zustand | React Server & Client Components, Custom Hooks & Context (Auth, Theme, Toast), serta **Zustand** (filter pencarian, booking draft & timer lock, AI chat drawer). |
| **Frontpages** | SEO, Dynamic SEO, User Flow, UI Friendly | Metadata statis landing page, `generateMetadata()` + JSON-LD + OpenGraph dinamis di `/spaces/[slug]`, alur pencarian-ke-booking yang minim friksi. |
| **Backpages (Admin/Partner)** | CRUD, Relasi + Manajemen File, Routing, AI Module | Dashboard Partner (CRUD Venue/Space, relasi M:N Fasilitas, upload galeri foto) & Dashboard Admin (User/RBAC, moderasi listing, verifikasi bayar, konfigurasi & log AI Agent). |
| **Backend** | Node.js / Bun framework | **Hono.js** di atas runtime **Bun** (`apps/backend`). |
| **Database** | PostgreSQL + ORM, min. 4 tabel berelasi | **NeonDB (PostgreSQL)** + **Prisma ORM** (`packages/database`) dengan >10 tabel berelasi (1:N dan M:N). |
| **API & Keamanan** | REST API & Authorization (RBAC / Multi-role) | JWT/Session Auth + RBAC Middleware (`CUSTOMER`, `PARTNER`, `ADMIN`). |
| **Dokumentasi API** | Dokumentasi via Postman | Postman Collection & Environment yang diekspor ke repo (misal `docs/postman/`) dan terus disinkronkan dari kontrak API. |

### 2.2 Struktur Monorepo

```text
aurora-time-space/
├── apps/
│   ├── ui-prototype/     # Sandbox Next.js untuk eksperimen UI, layout, dan design system
│   ├── web/              # Aplikasi Next.js production (Frontpages + Backpages)
│   └── backend/          # REST API Hono.js (Bun), Auth/RBAC, Booking Engine, AI & WA Webhook
├── packages/
│   ├── ui/               # Shared Design System (Tailwind v4, komponen UI reusable)
│   ├── database/         # Prisma Schema, migrasi, client NeonDB
│   └── env/              # Validasi environment variables bersama
└── docs/
    └── ideas/            # Dokumen perencanaan, ide, spesifikasi UI & API
```

---

## 3. Aktor & Matriks RBAC (Multi-Role Access)

| Aktor / Role | Deskripsi | Hak Akses Utama |
| :--- | :--- | :--- |
| **Guest (Publik)** | Pengunjung tanpa akun | Lihat Landing Page, cari & filter ruangan, buka detail ruangan (`/spaces/[slug]`), klik tombol WA/In-Web AI (diarahkan registrasi sebelum memakai AI Agent). |
| **Customer** | Pengguna terdaftar pencari ruangan | Semua akses Guest + konsultasi AI Agent (In-Web & WA), membuat booking (slot lock 15 menit), upload bukti bayar / bayar sandbox, melihat e-ticket & riwayat transaksi. |
| **Partner** | Pemilik/pengelola venue | Login Backpage Partner, CRUD Venue & Space, upload galeri foto, atur fasilitas (M:N) & tarif, pantau booking `CONFIRMED`, atur blokir jadwal maintenance. |
| **Admin** | Pengelola platform | Login Backpage Admin, manajemen User & Role (RBAC), Approve/Reject listing Partner, verifikasi pembayaran manual, penuh akses **AI Module** (persona, prompt, log chat, log guardrail, status WA Gateway). |

---

## 4. User Flow & Business Logic

### 4.1 Flow 0 — Onboarding & WhatsApp-to-Web Registration Loop

Alur ini memastikan setiap pengguna yang ingin mengakses AI Agent via WhatsApp memiliki akun terdaftar tanpa membuang token LLM untuk pengguna yang belum terverifikasi.

```mermaid
sequenceDiagram
    actor User
    participant Landing as Landing Page (Web)
    participant WA as WhatsApp Gateway
    participant API as Backend (Hono.js)
    participant DB as NeonDB (Prisma)

    alt Akses dari Landing Page
        User->>Landing: Klik tombol "Tanya AI via WhatsApp"
        Landing->>User: Cek sesi login → Jika belum login, arahkan ke /register?redirect=whatsapp
    else Langsung chat nomor WA AI Agent (belum terdaftar)
        User->>WA: Kirim pesan ke nomor WA AI Agent
        WA->>API: Webhook incoming message (phone_number)
        API->>DB: Cek user berdasarkan phone_number
        DB-->>API: Tidak ditemukan
        Note over API: Tanpa memanggil LLM (No-LLM Gate)
        API->>DB: Generate registration token (expiry) terikat ke phone_number
        API->>WA: Kirim balasan template berisi URL Registrasi (?wa_token=...)
        WA-->>User: Terima link registrasi
    end

    User->>Landing: Buka URL Registrasi & selesaikan pendaftaran
    Landing->>API: POST /auth/register (termasuk wa_token jika ada)
    API->>DB: Buat akun Customer & verifikasi nomor WA
    API-->>Landing: Sukses + Flag asal registrasi

    alt Registrasi berasal dari WhatsApp (wa_token valid)
        Landing->>User: Tampilkan konfirmasi + Redirect otomatis kembali ke WhatsApp (wa.me/...)
        API->>WA: (Opsional) Kirim pesan sambutan AI Agent di WA
    else Registrasi normal dari Web
        Landing->>User: Arahkan ke Dashboard Customer (/dashboard)
    end
```

### 4.2 Flow 1 — Discovery & Eksplorasi (Frontpage & Dynamic SEO)

1. User membuka Landing Page (`/`) yang menampilkan hero section, akses cepat ke **3 kategori utama** (Meeting Room, Coworking Space, Music Studio), rekomendasi ruangan unggulan, dan CTA konsultasi AI Agent.
2. User masuk ke halaman eksplorasi (`/spaces`) dan dapat memfilter berdasarkan:
   - Kategori (`MEETING_ROOM`, `COWORKING_SPACE`, `MUSIC_STUDIO`)
   - Lokasi / Kota / Area
   - Kapasitas (jumlah orang)
   - Fasilitas spesifik (multi-select: sound system, drum akustik, proyektor, Wi-Fi, AC, dll.)
   - Rentang budget per jam (min–max Rp/jam)
3. User membuka halaman detail ruangan (`/spaces/[slug]`):
   - **Dynamic SEO**: `title`, `description`, `openGraph`, canonical URL, dan structured data (JSON-LD `LocalBusiness`/`Place`) dihasilkan dinamis dari data ruangan.
   - Menampilkan galeri foto, deskripsi, spesifikasi alat/fasilitas, harga per jam, aturan venue, dan **kalender ketersediaan slot real-time**.

### 4.3 Flow 2 — Konsultasi AI Agent dengan Guardrails (In-Web & WhatsApp)

1. User (terautentikasi) berinteraksi dengan **AI Agent** melalui widget chatbot in-web atau WhatsApp.
2. **Personalisasi**: Agent memiliki nama khusus, avatar, dan gaya bahasa/persona yang dikelola dari Admin AI Module.
3. **Database Grounding (Anti-Halusinasi)**: Saat user bertanya (contoh: *"Cari studio musik di bawah 100rb/jam yang ada drum akustik untuk besok sore"*), backend mengekstrak parameter dan melakukan query riil ke NeonDB via Prisma (tool calling / structured query) untuk mengambil harga, fasilitas, dan slot kosong yang akurat.
4. **Guardrails Berlapis**:
   - **Layer 1 — Intent / Topic Validation**: Sebelum atau saat memproses pesan, sistem memeriksa apakah pesan masih dalam ruang lingkup penyewaan ruangan (pencarian ruang, fasilitas, harga, jadwal, panduan booking).
   - **Layer 2 — System Prompt Enforcement**: Prompt sistem mengunci peran Agent.
   - Jika user mengirim permintaan *off-topic* (misal: soal matematika acak, minta dibuatkan kode program, esai umum), Agent menolak secara sopan, mengarahkan kembali ke layanan pencarian ruangan, dan **mencatat insiden ke tabel log Guardrails** agar dapat dipantau Admin.

### 4.4 Flow 3 — Transaksi Booking & Slot Locking (Customer)

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT: Customer pilih tanggal & slot\n(Validasi anti-overlap + Lock 15 menit)
    PENDING_PAYMENT --> CONFIRMED: Pembayaran terverifikasi\n(Webhook Sandbox / Approval Admin)
    PENDING_PAYMENT --> EXPIRED: Melewati 15 menit tanpa bayar\n(Slot otomatis dibuka kembali)
    PENDING_PAYMENT --> CANCELLED: Dibatalkan Customer
    CONFIRMED --> COMPLETED: Jadwal sewa selesai
```

- **Validasi Anti-Overlap**: Backend memeriksa apakah rentang `start_time`–`end_time` bertabrakan dengan booking berstatus `CONFIRMED`, booking `PENDING_PAYMENT` yang belum kedaluwarsa (`locked_until > now()`), atau jadwal blokir maintenance Partner.
- **Pembayaran**: Customer membayar melalui Payment Gateway Sandbox atau Upload Bukti Transfer di Dashboard Customer.
- **Notifikasi**: Saat status menjadi `CONFIRMED`, sistem menerbitkan e-ticket di Dashboard Customer dan mengirim notifikasi ke WhatsApp Customer.

### 4.5 Flow 4 — Manajemen Listing & Operasional (Partner)

- Partner mengakses Backpage Partner (`/partner`) untuk melakukan CRUD **Venue** (lokasi induk) dan **Space** (ruangan di dalam venue).
- Partner mengunggah **galeri foto ruangan** (manajemen file), memilih **fasilitas** (relasi M:N), dan menetapkan tarif per jam serta jam operasional.
- Setiap listing baru berstatus `PENDING_REVIEW` hingga disetujui Admin (`APPROVED`) agar tampil di frontpage publik.
- Partner melihat kalender & daftar booking `CONFIRMED` di ruangannya, serta dapat membuat **jadwal blokir (maintenance/offline booking)** agar slot tidak bisa dipesan Customer.

### 4.6 Flow 5 — Moderasi, Manajemen Sistem & AI Module (Admin)

- Admin mengakses Backpage Admin (`/admin`) dengan modul:
  1. **User & RBAC Management**: Kelola akun pengguna, ubah role (`CUSTOMER`, `PARTNER`, `ADMIN`), aktif/nonaktifkan akun.
  2. **Listing Moderation**: Tinjau ruangan `PENDING_REVIEW`, lakukan `APPROVE` atau `REJECT` (dengan alasan penolakan).
  3. **Payment Verification**: Tinjau bukti transfer manual, verifikasi pembayaran menjadi `CONFIRMED` atau tolak.
  4. **Master Data Fasilitas**: Kelola daftar fasilitas standar lintas kategori agar filter pencarian konsisten.
  5. **AI Module**:
     - Pengaturan nama agent, avatar, persona, welcome message, dan system prompt.
     - Log percakapan lintas kanal (**In-Web** & **WhatsApp**).
     - Dashboard log pertanyaan yang diblokir oleh **Guardrails** (kategori pelanggaran, pesan, waktu, user).
     - Panel status koneksi **WhatsApp Gateway** (connected/disconnected, webhook health).

---

## 5. Strategi Prototyping UI & Design System (Tahap Awal)

Sesuai arahan, sebelum menulis implementasi backend dan migrasi database final, kita akan melakukan **UI Prototyping & standarisasi Design System** di `apps/ui-prototype`. Tujuannya agar bentuk data (DTO Request/Response API) dan kolom tabel database lahir dari kebutuhan nyata layar antarmuka.

### 5.1 Prinsip Usability yang Diterapkan
- **Visibility of System Status**: Countdown timer 15 menit saat slot dikunci, badge status jelas (`PENDING_REVIEW`, `PENDING_PAYMENT`, `CONFIRMED`, `EXPIRED`), indikator koneksi WA Gateway.
- **Match Between System & Real World**: Kategori & filter memakai istilah familiar (kapasitas orang, harga/jam, peralatan studio/meeting), format Rupiah (`Rp 75.000/jam`) dan waktu lokal WIB/WITA.
- **Error Prevention & Recovery**: Disabled slot untuk jam yang sudah terisi/maintenance pada date-time picker; pesan validasi form yang spesifik; konfirmasi sebelum aksi destruktif.
- **Consistency & Standards**: Komponen tombol, kartu ruangan, modal, badge, tabel, dan form dibakukan lewat token desain dan nantinya dipindahkan ke `packages/ui`.
- **Responsive & Accessible**: Navigasi mudah diakses di desktop maupun mobile, kontras teks memenuhi standar keterbacaan (WCAG AA), dan keyboard-friendly.

### 5.2 Daftar Layar untuk Prototyping di `apps/ui-prototype`

1. **Design System Showcase (`/design-system`)**
   - Palet warna, tipografi, spacing, Button, Input, Select, Badge, Card, Modal/Drawer, Skeleton, Toast, Empty State.
2. **Frontpages (Publik)**
   - `/` — Landing Page (Hero + Search Bar cepat, 3 Kategori Kartu, Featured Spaces, Cara Kerja, CTA AI Agent Web & WhatsApp).
   - `/spaces` — Katalog & Filter Interaktif (sidebar/drawer filter kategori, lokasi, kapasitas, fasilitas, budget slider, sorting, grid kartu ruangan).
   - `/spaces/[slug]` — Detail Ruangan (Galeri foto, spesifikasi fasilitas, peta/lokasi, widget pemilihan tanggal & slot jam + ringkasan harga real-time).
3. **Auth & Onboarding**
   - `/login` & `/register` (termasuk simulasi banner & redirect state ketika datang dari `?wa_token=...`).
4. **In-Web AI Chatbot Widget (Global Floating / Drawer)**
   - Avatar & nama persona agent, bubble chat, kartu rekomendasi ruangan interaktif yang bisa langsung diklik ke `/spaces/[slug]`, serta simulasi respons penolakan Guardrails.
5. **Customer Dashboard (`/dashboard`)**
   - Daftar booking aktif & riwayat, tampilan countdown 15 menit untuk `PENDING_PAYMENT`, form upload bukti transfer / tombol bayar sandbox, tampilan E-Ticket untuk `CONFIRMED`.
6. **Partner Backpage (`/partner`)**
   - Ringkasan metrik, CRUD Venue & Space (stepper/form lengkap + uploader multi-gambar + checkbox fasilitas M:N), tabel booking masuk, kalender blokir maintenance.
7. **Admin Backpage (`/admin`)**
   - Overview statistik platform, tabel User & RBAC, antrean moderasi listing (`APPROVE`/`REJECT`), verifikasi bukti pembayaran, master fasilitas, dan **AI Module** (konfigurasi persona/prompt, log chat Web & WA, log Guardrails, indikator WA Gateway).

### 5.3 Rencana State Management (Frontend)
- **Zustand Stores**:
  - `useSearchFilterStore`: menyimpan state filter katalog (kategori, kota, kapasitas, fasilitas[], budget min/max, halaman/sort) agar sinkron dengan URL query.
  - `useBookingDraftStore`: menyimpan pilihan ruangan, tanggal, slot jam, kalkulasi total durasi/harga, serta countdown lock 15 menit.
  - `useAIChatStore`: menyimpan status buka/tutup drawer chatbot, riwayat pesan sesi aktif, dan status loading/typing agent.
  - `useAuthStore`: menyimpan state user & role aktif di sisi client untuk kontrol tampilan navigasi (tetap divalidasi oleh backend/middleware).
- **React Context & Custom Hooks**:
  - `ToastContext` / `ThemeContext`, serta custom hooks seperti `useAvailability(spaceId, date)`, `useCountdown(expiresAt)`, dan `useDebounce`.

---

## 6. Draft Awal Entitas Database (Preview untuk NeonDB + Prisma)

Skema berikut adalah rancangan awal yang akan divalidasi ulang setelah UI Prototype selesai (memenuhi & melampaui syarat minimal 4 relasi tabel):

```mermaid
erDiagram
    USERS ||--o{ VENUES : "owns (PARTNER)"
    USERS ||--o{ BOOKINGS : "creates (CUSTOMER)"
    USERS ||--o{ AI_CHAT_SESSIONS : "has"
    VENUES ||--o{ SPACES : "contains"
    SPACES ||--o{ SPACE_IMAGES : "has gallery"
    SPACES ||--o{ SPACE_FACILITIES : "has"
    FACILITIES ||--o{ SPACE_FACILITIES : "assigned to"
    SPACES ||--o{ SPACE_BLOCKS : "blocked for maintenance"
    SPACES ||--o{ BOOKINGS : "booked in"
    BOOKINGS ||--o| PAYMENTS : "paid via"
    AI_CHAT_SESSIONS ||--o{ AI_CHAT_MESSAGES : "contains"
```

Ringkasan entitas utama:
1. **`users`** — `id`, `name`, `email`, `password_hash`, `phone_number` (unik, untuk WA), `role` (`CUSTOMER` | `PARTNER` | `ADMIN`), `is_active`, timestamps.
2. **`whatsapp_registration_tokens`** — `id`, `phone_number`, `token`, `expires_at`, `used_at` (untuk onboarding WA -> Web -> WA).
3. **`venues`** — `id`, `partner_id` (FK → `users`), `name`, `address`, `city`, `description`, `open_time`, `close_time`.
4. **`spaces`** — `id`, `venue_id` (FK → `venues`), `name`, `slug` (unik, untuk Dynamic SEO), `category` (`MEETING_ROOM` | `COWORKING_SPACE` | `MUSIC_STUDIO`), `capacity`, `price_per_hour`, `description`, `status` (`PENDING_REVIEW` | `APPROVED` | `REJECTED`), `rejection_reason`.
5. **`space_images`** — `id`, `space_id` (FK → `spaces`), `url`, `alt_text`, `is_primary`, `sort_order`.
6. **`facilities`** — `id`, `name`, `icon`, `category_scope`.
7. **`space_facilities`** — tabel pivot M:N (`space_id`, `facility_id`, `notes` opsional untuk detail alat seperti *"Drum Pearl Export"*).
8. **`space_blocks`** — `id`, `space_id` (FK → `spaces`), `start_time`, `end_time`, `reason` (blokir maintenance oleh Partner).
9. **`bookings`** — `id`, `booking_code`, `customer_id` (FK → `users`), `space_id` (FK → `spaces`), `start_time`, `end_time`, `total_price`, `status` (`PENDING_PAYMENT` | `CONFIRMED` | `EXPIRED` | `CANCELLED` | `COMPLETED`), `locked_until`.
10. **`payments`** — `id`, `booking_id` (FK → `bookings`), `method` (`SANDBOX_GATEWAY` | `MANUAL_TRANSFER`), `amount`, `proof_url`, `status` (`PENDING` | `VERIFIED` | `REJECTED`), `verified_by` (FK → `users`), `paid_at`.
11. **`ai_agent_configs`** — `id`, `name`, `avatar_url`, `persona_description`, `system_prompt`, `guardrail_rules`, `welcome_message`, `is_active`.
12. **`ai_chat_sessions`** — `id`, `user_id` (FK → `users`), `channel` (`WEB` | `WHATSAPP`), `created_at`.
13. **`ai_chat_messages`** — `id`, `session_id` (FK → `ai_chat_sessions`), `sender` (`USER` | `ASSISTANT` | `SYSTEM`), `content`, `is_blocked_by_guardrail`, `guardrail_reason`, `created_at`.

---

## 7. Draft Awal Kelompok Endpoint REST API (Kontrak Postman)

| Grup | Contoh Endpoint | Akses |
| :--- | :--- | :--- |
| **Auth & Onboarding** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/auth/wa-token/:token` | Public / Auth |
| **Public Discovery** | `GET /api/spaces` (filter & pagination), `GET /api/spaces/:slug`, `GET /api/spaces/:slug/availability?date=YYYY-MM-DD`, `GET /api/facilities` | Public |
| **Customer Bookings** | `POST /api/bookings` (lock 15 menit), `GET /api/bookings/me`, `GET /api/bookings/:id`, `POST /api/bookings/:id/pay` (sandbox / upload bukti), `PATCH /api/bookings/:id/cancel` | `CUSTOMER` |
| **Partner Management** | `GET/POST/PATCH/DELETE /api/partner/venues`, `GET/POST/PATCH/DELETE /api/partner/spaces`, `POST /api/partner/spaces/:id/images`, `GET /api/partner/bookings`, `POST/DELETE /api/partner/spaces/:id/blocks` | `PARTNER` |
| **Admin Moderation** | `GET/PATCH /api/admin/users`, `GET /api/admin/spaces/pending`, `PATCH /api/admin/spaces/:id/review`, `GET /api/admin/payments/pending`, `PATCH /api/admin/payments/:id/verify`, `CRUD /api/admin/facilities` | `ADMIN` |
| **AI Module & WhatsApp** | `POST /api/ai/chat`, `GET /api/ai/sessions/me`, `POST /api/webhooks/whatsapp`, `GET/PATCH /api/admin/ai/config`, `GET /api/admin/ai/logs`, `GET /api/admin/ai/guardrails`, `GET /api/admin/ai/wa-status` | `CUSTOMER` / Webhook / `ADMIN` |

---

## 8. Roadmap Bertahap

1. **Fase 1 — UI Prototyping & Design System (`apps/ui-prototype`)** *(Sedang dimulai)*
   - Menentukan arah visual (palet warna, tipografi, komponen dasar) untuk Aurora Time Space.
   - Membangun prototype interaktif dengan mock data (Frontpages, Auth/WA onboarding, AI Chatbot Widget, Dashboard Customer, Partner, Admin + AI Module).
2. **Fase 2 — Finalisasi Kontrak API & Skema Database**
   - Menurunkan bentuk payload Request/Response final dari hasil prototype UI.
   - Mengimplementasikan `schema.prisma` di `packages/database` + seeding data awal di NeonDB.
3. **Fase 3 — Backend REST API (`apps/backend`) & Dokumentasi Postman**
   - Implementasi Hono.js + RBAC middleware, Booking Slot Locking engine, File Upload, dan dokumentasi Postman Collection.
4. **Fase 4 — Implementasi Frontend Production (`apps/web` & `packages/ui`)**
   - Memindahkan komponen stabil ke `packages/ui`, menyambungkan UI ke REST API dengan Zustand/Hooks/Context, serta menerapkan Dynamic SEO penuh.
5. **Fase 5 — Integrasi AI Agent, Guardrails & WhatsApp Gateway**
   - Implementasi tool calling ke Prisma, layered guardrails, webhook WhatsApp (No-LLM onboarding gate + chat agent), dan panel monitoring Admin AI Module.

---

## 9. Hal yang Perlu Disepakati Sebelum Mulai Prototyping UI

Beberapa keputusan cepat yang bisa kita kunci sebelum membangun layar pertama di `apps/ui-prototype`:
1. **Arah Visual & Identitas Brand**: Apakah kita ingin nuansa modern-clean terang (editorial/Airbnb-style dengan aksen hangat/aurora) atau dark-accented tech?
2. **Nama & Persona AI Agent**: Misalnya **"Rora"** (asisten ramah & ringkas spesialis rekomendasi ruang Aurora Time Space) — atau sudah ada nama pilihan?
3. **Skala Prototyping Awal**: Apakah di `apps/ui-prototype` kita mulai dari **Design System + Frontpages (Landing, Katalog, Detail + AI Chat Widget)** dulu, lalu lanjut ke **Backpages (Customer, Partner, Admin)**?
