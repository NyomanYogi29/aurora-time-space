export type DemoRoleKey = "USER" | "VENDOR" | "ADMIN";

export interface DemoAccount {
  role: DemoRoleKey;
  label: string;
  subtitle: string;
  email: string;
  password: string;
  defaultRedirect: string;
}

export const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  {
    role: "USER",
    label: "Customer",
    subtitle: "Browse, book & AI chat",
    email: "user@auroratimespace.com",
    password: "Password123!",
    defaultRedirect: "/dashboard",
  },
  {
    role: "VENDOR",
    label: "Vendor",
    subtitle: "Manage venues & slots",
    email: "vendor@auroratimespace.com",
    password: "Password123!",
    defaultRedirect: "/vendor",
  },
  {
    role: "ADMIN",
    label: "Admin",
    subtitle: "Moderation & AI config",
    email: "admin@auroratimespace.com",
    password: "Password123!",
    defaultRedirect: "/admin",
  },
] as const;
