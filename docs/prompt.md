Oke, saatnya mengumpulkan ide untuk membuat project ini menjadi kenyataan.

Aku mengerjakan project ini demi menyelesaikan tugas akhir dari mata kuliah Teknologi Web di kampus.

Constraint beserta aturan pengerjaan projek:

1. Frontend:

- Merancang proses bisnis dan user flow
- Frontend/UI harus sesuai dengan prinsip usability
- Menggunakan nextjs (sudah diinisiasi dengan @apps/web dan @apps/ui-prototype)
- Harus memiliki state management, component rendering, context/hooks, zustand state management.

Frontpages wajib ada: 

- SEO
- Implementasi User Flow
- Dynamic SEO
- UI Friendly sesuai prinsip usability

Backpages untuk admin:

- Implementasi CRUD
- Relasi + manajemen file
- Routing
- AI module (semacam AI agent)

2. Backend (@apps/backend):

- Menggunakan laravel/nodejs (Kita akan menggunakan honojs berbasis Bun)
- Mysql/postgresql (kita menggunakan neondb berbasis postfresql, yang dibantu dengan Prisma ORM pada @packages/database)
- Minimal 4 relasi table pada database
- Wajib Rest API & Authorization (RBAC/Multi role access)
- API wajib terdokumentasi lewat postman

Apa yang akan kita kerjakan.
Berdasarkan constraint diatas, kita akan membuat sebuah website penyewaan ruangan untuk kebutuhan meeting, coworking space, atau studio musik (3 kategori tempat).

Secara garis besar, kita tidak membuka tempat tempat tersebut, melainkan kita hanya menyediakan media dimana orang orang dapat melihat daftar coworking space, tempat meeting yang nyaman, atau mencari informasi mengenai studio musik yang memiliki fasilitas lengkap dan dapat disesuaikan dengan budget masing masing orang yang memesan.

(Semcam tokopedia, namun kita mengetalasekan sebuah tempat dimana sistem nya penyewaan tentunya)

Integrasi AI module dalam kasus ini dikhususkan dulu untuk sementara sebagai chatbot yang bisa diakses in-web atau lewat whatsapp dengan personalisasi yang dikustomisasi, memiliki avatar dan persona, dan memiliki knowledge mengenai apa yang ditanyakan serta guardrails agar Agent tidak merespon pada suatu hal yang tidak seharusnya dia kerjakan (user menanyakan kasus MTK random, atau menyuruh agent membuat kodingan).

User flow onboarding:

User masuk ke landing page -> disana sudah tertera informasi mengenai web bahkan sudah ada tombol untuk menghubungi AI agent lewat whatsapp -> ketika user mencoba menghubungi ai agent lewat whatsapp, maka user harus melakukan registrasi akun terlebih dahulu -> ketika user mendapatkan nomor hp ai agent sebelum user melakukan registrasi -> maka backend mengirim pesan untuk melakukan registrasi (no LLM) -> ketika user sudah berhasil melakukan registrasi, maka user akan masuk ke dashboard nya masing masing dan user yang melakukan registrasi lewat whatsapp yang tadi direspon dengan url regis, maka user akan bisa langsung di direct ke whatsapp nya kembali (semacam webhook?).

User flow business:

1. Discovery & Eksplorasi (Guest / Customer — Frontpage & Dynamic SEO):

- User membuka landing page dan melihat 3 kategori utama: Meeting Room, Coworking Space, dan Music Studio.
- User dapat memfilter ruangan berdasarkan kategori, lokasi, kapasitas, fasilitas (misal: sound system, proyektor, Wi-Fi), dan batas budget per jam.
- User membuka halaman detail ruangan (`/spaces/[slug]`) yang memuat Dynamic SEO metadata, galeri foto, spesifikasi alat/fasilitas, harga, dan kalender ketersediaan real-time.

2. Konsultasi AI Agent dengan Guardrails (In-Web Chatbot & WhatsApp):

- User berinteraksi dengan AI Agent (memiliki nama, avatar, dan persona khusus) untuk mencari rekomendasi ruangan sesuai kebutuhan dan budget (contoh: "Cari studio musik di bawah 100rb/jam yang ada drum akustik untuk besok sore").
- Backend menerapkan Guardrails berlapis (System Prompt + Intent/Topic Validation): jika user bertanya di luar konteks penyewaan ruangan (misal: soal matematika acak atau minta dibuatkan kode program), Agent menolak dengan sopan dan mengarahkan kembali ke layanan pencarian ruangan.
- Agent mengambil data riil dari database (NeonDB via Prisma) agar harga, fasilitas, dan ketersediaan tidak halusinasi.

3. Transaksi Booking & Slot Locking (Customer — Terautentikasi):

- Customer memilih ruangan, tanggal, dan slot waktu (`start_time` - `end_time`).
- Backend memvalidasi ketersediaan slot (anti-overlap) dan mengunci jadwal sementara selama 15 menit dengan status `PENDING_PAYMENT`.
- Customer melakukan pembayaran (via Payment Gateway Sandbox atau Upload Bukti Transfer) di Dashboard Customer.
- Jika pembayaran terverifikasi (otomatis via Webhook atau manual oleh Admin), status berubah menjadi `CONFIRMED` dan sistem mengirim konfirmasi/e-ticket ke Dashboard serta WhatsApp Customer.
- Jika lewat 15 menit belum dibayar, status otomatis menjadi `EXPIRED` dan slot dibuka kembali.

4. Manajemen Listing & Operasional (Partner / Pemilik Tempat):

- Partner login ke Backpage/Dashboard Partner untuk melakukan CRUD data Venue dan Ruangan.
- Partner mengunggah galeri foto ruangan dan melengkapi daftar fasilitas (relasi M:N) serta tarif sewa.
- Listing baru masuk dengan status `PENDING_REVIEW` menunggu persetujuan Admin.
- Partner dapat memantau daftar booking yang sudah `CONFIRMED` di ruangannya dan mengatur blokir jadwal saat ada maintenance.

5. Moderasi, Manajemen Sistem & AI Module (Admin):

- Admin login ke Backpage Admin untuk mengelola user & RBAC (`CUSTOMER`, `PARTNER`, `ADMIN`).
- Admin memverifikasi listing ruangan baru dari Partner (`APPROVE` / `REJECT`) dan mengelola verifikasi bukti pembayaran.
- Admin memiliki menu AI Module untuk mengatur konfigurasi persona/system prompt, memantau log percakapan Web & WhatsApp, melihat daftar pertanyaan yang diblokir Guardrails, serta mengecek status koneksi WhatsApp Gateway.

Tugas awal kita setelah kita mengetahui basic business logic nya adalah untuk memprototyping UI, dan standart desain system agar kita bisa mengetahui request/response api + bentuk tabel database nya.