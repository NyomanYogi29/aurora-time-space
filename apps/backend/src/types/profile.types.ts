import type { Role } from "@aurora/database";

export interface ProfileUserRecord {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  role: Role;
  phoneNumber: string | null;
  whatsappVerified: boolean;
  createdAt: Date;
  accounts: Array<{ id: string; password: string | null }>;
}

export interface UpdatedUserPhoneRecord {
  id: string;
  phoneNumber: string | null;
  whatsappVerified: boolean;
}

export interface UpdatedUserEmailRecord {
  id: string;
  email: string;
  emailVerified: boolean;
}
