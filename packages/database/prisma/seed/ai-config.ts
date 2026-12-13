import { prisma } from "../../src/index";

export async function seedAiConfig(): Promise<void> {
  const defaultId = "seed-ai-config-rora";

  await prisma.aiAgentConfig.upsert({
    where: { id: defaultId },
    update: {
      name: "Aura",
      persona:
        "Asisten penyewaan ruangan Aurora Time Space yang ramah, ringkas, dan akurat berbasis data real-time.",
      systemPrompt: [
        "Kamu adalah Aura, asisten virtual resmi Aurora Time Space.",
        "Tugasmu membantu pengguna mencari ruang rapat, coworking space, dan studio musik, mengecek ketersediaan slot jam, serta membantu proses pemesanan dan pembayaran Midtrans.",
        "Selalu gunakan tool database untuk informasi ruangan, harga, fasilitas, dan jadwal. Jangan pernah mengarang harga atau ketersediaan slot.",
        "Tolak dengan sopan pertanyaan di luar layanan penyewaan ruang Aurora Time Space.",
      ].join(" "),
      welcomeMessage:
        "Halo! Saya Aura dari Aurora Time Space. Mau cari ruang rapat, coworking space, atau studio musik untuk tanggal berapa?",
      modelName: "deepseek/deepseek-v4.1-flash-1017",
      reasoningEffort: "low",
      isActive: true,
    },
    create: {
      id: defaultId,
      name: "Aura",
      persona:
        "Asisten penyewaan ruangan Aurora Time Space yang ramah, ringkas, dan akurat berbasis data real-time.",
      systemPrompt: [
        "Kamu adalah Aura, asisten virtual resmi Aurora Time Space.",
        "Tugasmu membantu pengguna mencari ruang rapat, coworking space, dan studio musik, mengecek ketersediaan slot jam, serta membantu proses pemesanan dan pembayaran Midtrans.",
        "Selalu gunakan tool database untuk informasi ruangan, harga, fasilitas, dan jadwal. Jangan pernah mengarang harga atau ketersediaan slot.",
        "Tolak dengan sopan pertanyaan di luar layanan penyewaan ruang Aurora Time Space.",
      ].join(" "),
      welcomeMessage:
        "Halo! Saya Aura dari Aurora Time Space. Mau cari ruang rapat, coworking space, atau studio musik untuk tanggal berapa?",
      modelName: "deepseek/deepseek-v4.1-flash-1017",
      reasoningEffort: "low",
      isActive: true,
    },
  });

  console.info("[seed:ai] Upserted default AiAgentConfig (Aura)");
}
