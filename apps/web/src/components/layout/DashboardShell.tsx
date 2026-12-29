"use client";

import { Suspense, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@aurora/ui/components/ui/avatar";
import { Button, buttonVariants } from "@aurora/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@aurora/ui/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@aurora/ui/components/ui/dropdown-menu";
import { Separator } from "@aurora/ui/components/ui/separator";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@aurora/ui/components/ui/tooltip";
import { cn } from "@aurora/ui/lib/utils";
import { LogOut, Menu, Settings, X, type LucideIcon } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  isActive: (pathname: string) => boolean;
}

export interface DashboardHeaderAction {
  href: string;
  icon: LucideIcon;
  tooltip: string;
  className?: string;
}

interface DashboardShellProps {
  title: string;
  navItems: DashboardNavItem[];
  headerActions?: DashboardHeaderAction[];
  profileHref?: string;
  navAriaLabel?: string;
  children: ReactNode;
}

function BrandMark() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="size-2.5 shrink-0 rounded-xs bg-primary" />
      <span className="text-sm font-bold tracking-tight text-white">
        Aurora Time Space
      </span>
    </Link>
  );
}

function SidebarNav({
  navItems,
  navAriaLabel,
  logoutLabel,
  onNavigate,
  onLogoutClick,
  showLogout,
}: {
  navItems: DashboardNavItem[];
  navAriaLabel: string;
  logoutLabel: string;
  onNavigate?: () => void;
  onLogoutClick: () => void;
  showLogout: boolean;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col justify-between px-3 py-4">
      <nav aria-label={navAriaLabel} className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.isActive(pathname);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/15 text-primary font-semibold"
                  : "text-zinc-300 hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {showLogout ? (
        <div className="space-y-3 pt-4">
          <Separator className="bg-white/15" />
          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              onLogoutClick();
            }}
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            <span>{logoutLabel}</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

function getInitials(name?: string | null): string {
  const trimmed = name?.trim();
  if (!trimmed) return "U";
  const parts = trimmed.split(/\s+/);
  const first = parts[0] ?? "";
  const second = parts[1] ?? "";
  if (!second) return first.slice(0, 2).toUpperCase() || "U";
  return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase() || "U";
}

export function DashboardShell({
  title,
  navItems,
  headerActions = [],
  profileHref = "/profile",
  navAriaLabel,
  children,
}: DashboardShellProps) {
  const t = useTranslations("dashboardShell");
  const tCommon = useTranslations("common");
  const resolvedNavAriaLabel = navAriaLabel ?? t("navAriaLabel");
  const router = useRouter();
  const { user, isLoading, isAuthenticated, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleConfirmLogout() {
    setIsSigningOut(true);
    try {
      await signOut();
      setLogoutDialogOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <TooltipProvider delay={150}>
      <div className="dashboard-text-boost min-h-screen bg-background">
        <header className="sticky top-0 z-40 flex h-16 w-full items-stretch border-b border-border bg-card">
          <div className="hidden md:flex md:w-64 md:shrink-0 items-center bg-[#18181B] px-5 border-r border-white/10">
            <BrandMark />
          </div>

          <div className="flex flex-1 items-center justify-between gap-4 px-4 md:px-6">
            <div className="flex items-center gap-3 md:hidden">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t("openMenu")}
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu className="size-5" aria-hidden="true" />
              </Button>
              <Link href="/" className="flex items-center gap-2">
                <span className="size-2.5 shrink-0 rounded-xs bg-primary" />
                <span className="text-sm font-bold tracking-tight text-foreground">
                  Aurora Time Space
                </span>
              </Link>
            </div>

            <div className="hidden md:block">
              <span className="text-lg font-bold tracking-tight text-foreground">
                {title}
              </span>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <LanguageSwitcher size="sm" />
              {headerActions.map((action) => {
                const ActionIcon = action.icon;
                return (
                  <Tooltip key={action.href}>
                    <TooltipTrigger
                      render={
                        <Link
                          href={action.href}
                          aria-label={action.tooltip}
                          className={cn(
                            "inline-flex size-9 items-center justify-center rounded-lg transition-colors",
                            action.className ??
                              "text-muted-foreground hover:bg-muted hover:text-foreground",
                          )}
                        />
                      }
                    >
                      <ActionIcon className="size-5" aria-hidden="true" />
                    </TooltipTrigger>
                    <TooltipContent side="bottom" align="end">
                      {action.tooltip}
                    </TooltipContent>
                  </Tooltip>
                );
              })}

              {isLoading ? (
                <Skeleton className="size-9 rounded-none" />
              ) : user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <button
                        type="button"
                        aria-label={t("userMenu")}
                        className="cursor-pointer rounded-none outline-none transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      />
                    }
                  >
                    <Avatar className="size-9 rounded-none">
                      {user.image ? (
                        <AvatarImage
                          src={user.image}
                          alt={user.name || t("profilePhoto")}
                          referrerPolicy="no-referrer"
                        />
                      ) : null}
                      <AvatarFallback className="rounded-none bg-zinc-900 text-xs font-semibold text-white">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" sideOffset={8}>
                    <DropdownMenuItem
                      onClick={() => router.push(profileHref)}
                    >
                      <Settings className="size-4" aria-hidden="true" />
                      <span>{t("profileSettings")}</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => setLogoutDialogOpen(true)}
                    >
                      <LogOut className="size-4" aria-hidden="true" />
                      <span>{tCommon("logout")}</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/login"
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    {tCommon("login")}
                  </Link>
                  <Link
                    href="/register"
                    className={buttonVariants({ variant: "default", size: "sm" })}
                  >
                    {tCommon("register")}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="flex min-h-[calc(100vh-4rem)]">
          <aside className="hidden md:sticky md:top-16 md:flex md:h-[calc(100vh-4rem)] md:w-64 md:shrink-0 md:flex-col bg-[#18181B] border-r border-white/10">
            <Suspense
              fallback={
                <div className="p-4 text-xs text-zinc-400">{t("loadingMenu")}</div>
              }
            >
              <SidebarNav
                navItems={navItems}
                navAriaLabel={resolvedNavAriaLabel}
                logoutLabel={tCommon("logout")}
                showLogout={isAuthenticated}
                onLogoutClick={() => setLogoutDialogOpen(true)}
              />
            </Suspense>
          </aside>

          <div className="min-w-0 flex-1">{children}</div>
        </div>

        {mobileMenuOpen ? (
          <div className="fixed inset-0 z-50 md:hidden">
            <div
              className="fixed inset-0 bg-black/50"
              aria-hidden="true"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="fixed inset-y-0 left-0 flex w-64 flex-col bg-[#18181B] shadow-xl">
              <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
                <BrandMark />
                <button
                  type="button"
                  aria-label={t("closeMenu")}
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-zinc-300 hover:bg-white/10 hover:text-white"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <Suspense fallback={null}>
                  <SidebarNav
                    navItems={navItems}
                    navAriaLabel={resolvedNavAriaLabel}
                    logoutLabel={tCommon("logout")}
                    showLogout={isAuthenticated}
                    onNavigate={() => setMobileMenuOpen(false)}
                    onLogoutClick={() => setLogoutDialogOpen(true)}
                  />
                </Suspense>
              </div>
            </aside>
          </div>
        ) : null}

        <Dialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>{t("logoutConfirmTitle")}</DialogTitle>
              <DialogDescription>
                {t("logoutConfirmDesc")}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isSigningOut}
                onClick={() => setLogoutDialogOpen(false)}
              >
                {tCommon("cancel")}
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={isSigningOut}
                onClick={() => void handleConfirmLogout()}
              >
                {isSigningOut ? t("loggingOut") : t("confirmLogout")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}
