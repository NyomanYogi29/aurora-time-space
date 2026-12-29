"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@aurora/ui/components/ui/button";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";

export function Header() {
  const t = useTranslations("nav");
  const [visible, setVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 10);

      if (currentY < 64) {
        setVisible(true);
        lastScrollY.current = currentY;
        return;
      }

      const delta = currentY - lastScrollY.current;
      if (Math.abs(delta) < 8) return;

      setVisible(delta < 0);
      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 border-b transition-all duration-200 ease-out ${
        visible ? "translate-y-0" : "-translate-y-full"
      } ${
        scrolled
          ? "border-(--border-subtle) bg-[#d5dcdc]/75 backdrop-blur-md"
          : "border-transparent bg-[#d5dcdc]/65 backdrop-blur-sm md:bg-transparent md:backdrop-blur-none"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-3.5 h-3.5 rounded-xs bg-(--accent-primary)" />
            <span className="text-[15px] font-extrabold tracking-tight text-(--text-primary)">
              AURORA TIME SPACE
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <LanguageSwitcher size="sm" />
          <Link
            href="/login"
            className="hidden md:inline-flex items-center px-3 py-1.5 text-[15px] font-semibold text-(--text-primary) hover:text-(--text-secondary) transition"
          >
            {t("login")}
          </Link>
          <Button
            nativeButton={false}
            render={<Link href="/register" />}
            className="bg-(--text-primary) hover:bg-(--text-secondary) text-white text-[15px] font-semibold"
          >
            {t("register")}
          </Button>
        </div>
      </div>
    </header>
  );
}
