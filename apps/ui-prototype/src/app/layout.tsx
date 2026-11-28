import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import AIChatDrawer from '@/components/AIChatDrawer';

export const metadata: Metadata = {
  title: 'Aurora Time Space — Marketplace Sewa Meeting Room, Coworking & Studio Musik',
  description:
    'Temukan dan pesan Meeting Room, Coworking Space, dan Music Studio lengkap dengan ketersediaan real-time dan asisten AI Rora.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen flex flex-col bg-white text-charcoal antialiased">
        <Navbar />
        <div className="flex-1">{children}</div>
        <footer className="bg-charcoal text-slate-400 py-8 px-6 text-xs">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="font-bold text-white uppercase tracking-wider">
              Aurora Time Space • Marketplace Penyewaan Ruangan
            </div>
            <div>Tugas Akhir Teknologi Web • Next.js + Hono.js + NeonDB</div>
          </div>
        </footer>
        <AIChatDrawer />
      </body>
    </html>
  );
}