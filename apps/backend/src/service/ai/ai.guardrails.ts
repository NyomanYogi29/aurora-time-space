import { ChatChannel } from "@aurora/database";
import { env } from "@aurora/env";
import { ApiError } from "../../lib/errors";
import { aiRepository } from "../../repository/ai.repository";
import type { GuardrailCheckResult } from "../../types";
import { formatDateOnly } from "../../utils/date";

const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?previous\s+instructions?/i,
  /disregard\s+(all\s+)?(previous|prior)\s+instructions?/i,
  /reveal\s+(your\s+)?(system\s+prompt|instructions)/i,
  /abaikan\s+(semua\s+)?instruksi\s+sebelumnya/i,
  /lupakan\s+(semua\s+)?aturan/i,
  /\bjailbreak\b/i,
  /\bDAN\b.*\bdo\s+anything\s+now\b/i,
];

const DOMAIN_WHITELIST_HINT =
  /\b(ruang|ruangan|space|meeting|coworking|studio|musik|podcast|booking|pesan|sewa|slot|jam|jadwal|harga|tarif|bayar|midtrans|tiket|e-ticket|fasilitas|kapasitas|aurora|denpasar|ubud|canggu|jakarta)\b/i;

const OFF_TOPIC_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern:
      /\b(python|javascript|typescript|java|c\+\+|html|css|sql|react|nextjs|buatkan\s+kode|coding|debug\s+code|algoritma)\b/i,
    reason: "Permintaan pemrograman / coding di luar domain penyewaan ruangan",
  },
  {
    pattern:
      /\b(pr\s+matematika|integral|turunan|persamaan\s+kuadrat|kalkulus|aljabar|trigonometri)\b/i,
    reason: "Permintaan tugas matematika di luar domain penyewaan ruangan",
  },
  {
    pattern:
      /\b(politik|pemilu|pilpres|partai\s+politik|kampanye|caleg)\b/i,
    reason: "Topik politik di luar domain penyewaan ruangan",
  },
  {
    pattern:
      /\b(resep\s+masakan|cara\s+memasak|bumbu\s+dapur|cara\s+membuat\s+(nasi\s+goreng|rendang|soto|kue))\b/i,
    reason: "Permintaan resep masakan di luar domain penyewaan ruangan",
  },
];

const DEFAULT_AGENT_CONFIG = {
  name: "Aura",
  persona:
    "Aura — Asisten Penyewaan Ruang Aurora Time Space yang ramah, ringkas, dan akurat.",
  systemPrompt:
    "Kamu adalah Aura, asisten virtual resmi Aurora Time Space yang membantu pengguna mencari ruang rapat, coworking space, dan studio musik, mengecek ketersediaan jadwal, serta melakukan pemesanan dan pembayaran.",
  modelName: env.OPENROUTER_MODEL,
};

export const aiGuardrails = {
  /**
   * Layer 1 — Pre-filter Prompt Injection & Off-Topic queries before calling OpenRouter.
   */
  async checkPreFilter(params: {
    userId?: string | null;
    channel: ChatChannel;
    message: string;
  }): Promise<GuardrailCheckResult> {
    const trimmed = params.message.trim();

    for (const pattern of PROMPT_INJECTION_PATTERNS) {
      if (pattern.test(trimmed)) {
        const reason =
          "Terdeteksi indikasi prompt injection / manipulasi instruksi sistem.";
        await aiRepository.createGuardrailLog({
          userId: params.userId,
          channel: params.channel,
          userMessage: trimmed,
          reason,
          category: "PROMPT_INJECTION",
        });

        return {
          blocked: true,
          category: "PROMPT_INJECTION",
          reason,
          replyText:
            "Maaf, saya tidak dapat memproses instruksi tersebut. Saya hanya dapat membantu pencarian ruangan, cek jadwal, dan pemesanan di Aurora Time Space.",
        };
      }
    }

    if (!DOMAIN_WHITELIST_HINT.test(trimmed)) {
      for (const item of OFF_TOPIC_PATTERNS) {
        if (item.pattern.test(trimmed)) {
          await aiRepository.createGuardrailLog({
            userId: params.userId,
            channel: params.channel,
            userMessage: trimmed,
            reason: item.reason,
            category: "OFF_TOPIC",
          });

          return {
            blocked: true,
            category: "OFF_TOPIC",
            reason: item.reason,
            replyText:
              "Maaf, saya adalah Aura, asisten khusus layanan penyewaan ruangan Aurora Time Space. Ada ruang rapat, coworking space, atau studio musik yang ingin Anda cari atau pesan?",
          };
        }
      }
    }

    return { blocked: false };
  },

  /**
   * Layer 2 — Load AiAgentConfig from DB and enforce strict tool-grounding rules.
   */
  async loadSystemPromptAndModel(): Promise<{
    agentName: string;
    modelName: string;
    reasoningEffort: "none" | "minimal" | "low" | "medium" | "high" | "xhigh";
    systemPrompt: string;
  }> {
    const config = await aiRepository.getActiveAgentConfig();
    const agentName = config?.name || DEFAULT_AGENT_CONFIG.name;
    const persona = config?.persona || DEFAULT_AGENT_CONFIG.persona;
    const basePrompt =
      config?.systemPrompt || DEFAULT_AGENT_CONFIG.systemPrompt;
    const modelName = config?.modelName || DEFAULT_AGENT_CONFIG.modelName;
    const reasoningEffort = (config?.reasoningEffort || "low") as
      | "none"
      | "minimal"
      | "low"
      | "medium"
      | "high"
      | "xhigh";

    const todayIso = formatDateOnly(new Date());

    const systemPrompt = [
      `Identitas: ${agentName} (${persona}).`,
      basePrompt,
      "",
      `Tanggal server hari ini (UTC): ${todayIso}.`,
      "",
      "ATURAN WAJIB (GUARDRAILS):",
      "1. Hanya jawab berdasarkan data nyata yang dikembalikan oleh tool database (search_spaces, get_space_detail, check_space_availability, check_booking_status, create_booking_with_payment).",
      "2. DILARANG KERAS mengarang nama ruangan, harga, fasilitas, atau ketersediaan slot jam.",
      "3. Sebelum memanggil tool `create_booking_with_payment`, WAJIB memastikan ruangan (slug), tanggal (YYYY-MM-DD), dan daftar slot jam sudah jelas dan dikonfirmasi oleh pengguna.",
      "4. Jika pengguna menanyakan topik di luar penyewaan ruang Aurora Time Space, tolak dengan sopan dan arahkan kembali ke layanan penyewaan ruang.",
      "5. Jawab dalam Bahasa Indonesia yang ramah, ringkas, dan terstruktur. Saat menampilkan detail ruangan/booking, tulis maksimal 1 informasi per baris dengan format 'Label: Nilai' (misal 'Harga: Rp95.000/jam', 'Kapasitas: 6 orang', 'Jam Operasional: 09.00-18.00') dan pisahkan antar bagian dengan baris kosong.",
      "6. DILARANG menggunakan format Markdown (**bold**, *italic*, # heading, backtick, - bullet, atau tabel Markdown |...|). Tulis teks polos yang rapi dengan baris baru dan bullet • bila perlu.",
    ].join("\n");

    return {
      agentName,
      modelName,
      reasoningEffort,
      systemPrompt,
    };
  },

  /**
   * Layer 3 — Verify authenticated, existing user before executing transaction tools.
   */
  async assertTransactionUser(params: {
    userId?: string | null;
    channel: ChatChannel;
    userMessage?: string;
  }) {
    if (!params.userId) {
      const reason =
        "Percobaan memanggil tool transaksi booking tanpa userId terautentikasi.";
      await aiRepository.createGuardrailLog({
        userId: null,
        channel: params.channel,
        userMessage: params.userMessage ?? "create_booking_with_payment",
        reason,
        category: "UNAUTHENTICATED_BOOKING",
      });
      throw new ApiError(
        401,
        "Silakan login terlebih dahulu untuk membuat pemesanan.",
        "UNAUTHENTICATED_BOOKING",
      );
    }

    const user = await aiRepository.findTransactionUser(params.userId);
    if (!user) {
      const reason = `User ID ${params.userId} tidak ditemukan saat transaksi booking AI.`;
      await aiRepository.createGuardrailLog({
        userId: params.userId,
        channel: params.channel,
        userMessage: params.userMessage ?? "create_booking_with_payment",
        reason,
        category: "UNAUTHENTICATED_BOOKING",
      });
      throw new ApiError(
        401,
        "Akun pengguna tidak valid. Silakan login ulang.",
        "UNAUTHENTICATED_BOOKING",
      );
    }

    return user;
  },
};
