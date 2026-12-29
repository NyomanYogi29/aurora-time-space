import { Features } from "@/components/landing/Features";
import { Footers } from "@/components/landing/Footers";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { SpaceCatalogs } from "@/components/landing/SpaceCatalogs";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#d5dcdc]">
      <Header />
      <Hero />
      <main className="max-w-7xl mx-auto px-6 py-12 space-y-16">
        <SpaceCatalogs />
        <Features />
      </main>
      <Footers />
    </div>
  );
}
