import { Suspense } from "react";
import { Footers } from "@/components/landing/Footers";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { SpaceCatalogs } from "@/components/landing/SpaceCatalogs";
import {
  SpaceFeatured,
  SpaceFeaturedSkeleton,
} from "@/components/landing/SpaceFeatured";

export default function LandingPage() {
  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-6 py-12 space-y-16">
        <Hero />
        <SpaceCatalogs />
        <Suspense fallback={<SpaceFeaturedSkeleton />}>
          <SpaceFeatured />
        </Suspense>
      </main>
      <Footers />
    </>
  );
}
