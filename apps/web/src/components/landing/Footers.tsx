import Link from "next/link";
import { getTranslations } from "next-intl/server";

export async function Footers() {
  const t = await getTranslations("nav");

  return (
    <footer className="border-t border-(--border-subtle) bg-transparent py-8 px-6 text-xs text-(--text-muted)">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <span>{t("footerCopyright")}</span>
        <div className="flex items-center gap-5">
          <Link href="/spaces" className="hover:text-(--text-primary)">
            {t("catalog")}
          </Link>
          <Link href="/login" className="hover:text-(--text-primary)">
            {t("signIn")}
          </Link>
          <Link href="/register" className="hover:text-(--text-primary)">
            {t("createAccount")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
