export function getSafeRedirectPath(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  return trimmed;
}

export function getDashboardPath(role?: string | null): string {
  switch (role?.toUpperCase()) {
    case "ADMIN":
      return "/admin";
    case "VENDOR":
      return "/vendor";
    case "USER":
    default:
      return "/dashboard";
  }
}
