"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { AllowedSpaceImageMime } from "@aurora/types";
import { DataState, EmptyState } from "@aurora/ui/components/data-state";
import { Badge } from "@aurora/ui/components/ui/badge";
import { Button } from "@aurora/ui/components/ui/button";
import { Card } from "@aurora/ui/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@aurora/ui/components/ui/dialog";
import { Input } from "@aurora/ui/components/ui/input";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import { toast } from "@aurora/ui/components/ui/toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, KeyRound, Trash2, Upload } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { authClient } from "@/lib/auth-client";
import { profileService } from "@/service/profile.service";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set<AllowedSpaceImageMime>([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function DefaultProfileAvatar() {
  return (
    <svg viewBox="0 0 100 100" className="size-full" aria-hidden="true">
      <rect width="100" height="100" fill="#E4E4E7" />
      <circle cx="50" cy="37" r="18" fill="#FFFFFF" />
      <path
        d="M17 88 C20 67, 33 58, 50 58 C67 58, 80 67, 83 88 Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export default function UserProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isLoading: authLoading, isAuthenticated, refreshSession } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login?redirect=/profile");
    }
  }, [authLoading, isAuthenticated, router]);

  const profileQuery = useQuery({
    queryKey: ["profile", "me"],
    queryFn: () => profileService.getMyProfile(),
    enabled: isAuthenticated,
  });

  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  // Edit Name modal
  const [nameModalOpen, setNameModalOpen] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [isSavingName, setIsSavingName] = useState(false);

  // Edit Email modal (2-step: send OTP to old email -> verify OTP + new email)
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailStep, setEmailStep] = useState<"send_otp" | "verify_otp">(
    "send_otp",
  );
  const [emailOtp, setEmailOtp] = useState("");
  const [newEmailInput, setNewEmailInput] = useState("");
  const [isEmailSubmitting, setIsEmailSubmitting] = useState(false);

  // Edit Phone modal
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [phoneInput, setPhoneInput] = useState("");
  const [isSavingPhone, setIsSavingPhone] = useState(false);

  // Password modal (Buat Sandi vs Ubah Password)
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  // Delete Account Red Zone (2-step verification)
  const [deleteStep, setDeleteStep] = useState<0 | 1 | 2>(0);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const syncProfile = async () => {
    await queryClient.invalidateQueries({ queryKey: ["profile", "me"] });
    await refreshSession();
  };

  const handleAvatarFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_MIME.has(file.type as AllowedSpaceImageMime)) {
      toast.error("Format foto harus .JPG, .JPEG, .PNG, atau .WEBP.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error("Ukuran foto maksimal 5 MB.");
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const presigned = await profileService.presignAvatar({
        fileName: file.name,
        contentType: file.type as AllowedSpaceImageMime,
        fileSize: file.size,
      });

      const uploadRes = await fetch(presigned.uploadUrl, {
        method: presigned.method || "PUT",
        headers: presigned.headers,
        body: file,
      });

      if (!uploadRes.ok) {
        throw new Error(`Upload foto gagal (HTTP ${uploadRes.status})`);
      }

      const { error } = await authClient.updateUser({
        image: presigned.publicUrl,
      });
      if (error) {
        throw new Error(error.message || "Gagal memperbarui foto profil.");
      }

      await syncProfile();
      toast.success("Foto profil berhasil diperbarui.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal mengunggah foto profil.",
      );
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleResetAvatar = async () => {
    setIsUploadingAvatar(true);
    try {
      const { error } = await authClient.updateUser({ image: null });
      if (error) {
        throw new Error(error.message || "Gagal menghapus foto profil.");
      }
      await syncProfile();
      toast.success("Foto profil dikembalikan ke default.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menghapus foto profil.",
      );
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSaveName = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed || isSavingName) return;

    setIsSavingName(true);
    try {
      const { error } = await authClient.updateUser({ name: trimmed });
      if (error) {
        throw new Error(error.message || "Gagal memperbarui nama.");
      }
      await syncProfile();
      setNameModalOpen(false);
      toast.success("Nama berhasil diperbarui.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal memperbarui nama.",
      );
    } finally {
      setIsSavingName(false);
    }
  };

  const handleSendChangeEmailOtp = async () => {
    setIsEmailSubmitting(true);
    try {
      const res = await profileService.sendChangeEmailOtp();
      setEmailStep("verify_otp");
      toast.success(
        `Kode verifikasi 6 digit dikirim ke ${res.sentTo} (cek console/inbox).`,
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal mengirim kode verifikasi.",
      );
    } finally {
      setIsEmailSubmitting(false);
    }
  };

  const handleConfirmChangeEmail = async (e: FormEvent) => {
    e.preventDefault();
    if (isEmailSubmitting) return;

    setIsEmailSubmitting(true);
    try {
      await profileService.changeEmailWithOtp({
        otp: emailOtp.trim(),
        newEmail: newEmailInput.trim(),
      });
      await syncProfile();
      setEmailModalOpen(false);
      setEmailStep("send_otp");
      setEmailOtp("");
      setNewEmailInput("");
      toast.success("Email berhasil diperbarui.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal mengubah email.",
      );
    } finally {
      setIsEmailSubmitting(false);
    }
  };

  const handleSavePhone = async (e: FormEvent) => {
    e.preventDefault();
    if (!phoneInput.trim() || isSavingPhone) return;

    setIsSavingPhone(true);
    try {
      await profileService.updatePhone({ phoneNumber: phoneInput.trim() });
      await syncProfile();
      setPhoneModalOpen(false);
      toast.success("Nomor HP berhasil diperbarui.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal memperbarui nomor HP.",
      );
    } finally {
      setIsSavingPhone(false);
    }
  };

  const handleSavePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (isSavingPassword) return;

    if (newPassword.length < 8) {
      toast.error("Password baru minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Konfirmasi password tidak cocok.");
      return;
    }

    setIsSavingPassword(true);
    try {
      if (profileQuery.data?.hasPassword) {
        const { error } = await authClient.changePassword({
          currentPassword,
          newPassword,
          revokeOtherSessions: false,
        });
        if (error) {
          throw new Error(error.message || "Gagal mengubah password.");
        }
        toast.success("Password berhasil diubah.");
      } else {
        await profileService.setInitialPassword({ newPassword });
        toast.success("Kata sandi berhasil dibuat.");
      }

      await syncProfile();
      setPasswordModalOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menyimpan password.",
      );
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleFinalDeleteAccount = async (e: FormEvent) => {
    e.preventDefault();
    if (deleteConfirmText.trim().toUpperCase() !== "HAPUS") {
      toast.error('Ketik "HAPUS" untuk mengonfirmasi penghapusan akun.');
      return;
    }

    setIsDeletingAccount(true);
    try {
      const { error } = await authClient.deleteUser({
        ...(profileQuery.data?.hasPassword && deletePassword
          ? { password: deletePassword }
          : {}),
      });
      if (error) {
        throw new Error(error.message || "Gagal menghapus akun.");
      }

      setDeleteStep(0);
      await refreshSession();
      toast.success("Akun Anda telah dihapus secara permanen.");
      router.push("/");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menghapus akun.",
      );
    } finally {
      setIsDeletingAccount(false);
    }
  };

  if (authLoading || !isAuthenticated) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-10 space-y-6">
        <Skeleton className="h-8 w-48 rounded" />
        <Skeleton className="h-96 w-full rounded-lg" />
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      <div className="pb-5 border-b border-(--border-subtle)">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
          Profil Pengguna
        </h1>
        <p className="text-[13px] text-(--text-muted) mt-1">
          Kelola biodata diri, kontak, keamanan kata sandi, dan pengaturan akun.
        </p>
      </div>

      <DataState
        isLoading={profileQuery.isLoading}
        isError={profileQuery.isError}
        error={profileQuery.error}
        data={profileQuery.data}
        onRetry={() => void profileQuery.refetch()}
        loadingFallback={
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <Skeleton className="md:col-span-4 h-96 rounded-lg" />
            <Skeleton className="md:col-span-8 h-96 rounded-lg" />
          </div>
        }
        emptyFallback={
          <EmptyState
            title="Profil tidak ditemukan"
            description="Silakan login ulang untuk memuat data profil Anda."
          />
        }
      >
        {(profile) => (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* KIRI: Foto Profil & Tombol Kata Sandi */}
            <div className="md:col-span-4 space-y-3">
              <Card className="p-5 space-y-4">
                <div className="aspect-square w-full overflow-hidden rounded-lg border border-(--border-subtle) bg-(--bg-subtle)">
                  {profile.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.image}
                      alt={profile.name}
                      className="size-full object-cover"
                    />
                  ) : (
                    <DefaultProfileAvatar />
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarFileChange}
                  className="hidden"
                />

                <div className="space-y-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isUploadingAvatar}
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full min-h-10 text-xs font-semibold"
                  >
                    <Upload className="size-3.5" aria-hidden="true" />
                    {isUploadingAvatar ? "Memproses..." : "Pilih Foto"}
                  </Button>

                  {profile.image ? (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isUploadingAvatar}
                      onClick={() => void handleResetAvatar()}
                      className="w-full min-h-9 text-xs font-medium text-(--text-secondary)"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Hapus Foto ke Default
                    </Button>
                  ) : null}
                </div>

                <p className="text-[11px] leading-relaxed text-(--text-muted)">
                  Besar file: maksimum 5 Megabytes. Ekstensi file yang
                  diperbolehkan: .JPG .JPEG .PNG .WEBP
                </p>
              </Card>

              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setCurrentPassword("");
                  setNewPassword("");
                  setConfirmPassword("");
                  setPasswordModalOpen(true);
                }}
                className="w-full min-h-10 text-xs font-semibold"
              >
                <KeyRound className="size-3.5" aria-hidden="true" />
                {profile.hasPassword ? "Ubah Password" : "Buat Sandi"}
              </Button>
            </div>

            {/* KANAN: Biodata, Kontak, dan Red Zone */}
            <div className="md:col-span-8 space-y-6">
              <Card className="p-6 space-y-7">
                {/* Ubah Biodata Diri */}
                <section className="space-y-4">
                  <h2 className="text-sm font-bold text-(--text-primary)">
                    Ubah Biodata Diri
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 text-sm">
                    <span className="sm:col-span-4 text-(--text-muted)">
                      Nama
                    </span>
                    <div className="sm:col-span-8 flex flex-wrap items-center gap-3">
                      <span className="font-medium text-(--text-primary)">
                        {profile.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setNameInput(profile.name);
                          setNameModalOpen(true);
                        }}
                        className="text-xs font-semibold text-(--accent-primary) hover:text-(--accent-hover) hover:underline underline-offset-4 cursor-pointer"
                      >
                        Ubah
                      </button>
                    </div>
                  </div>
                </section>

                {/* Ubah Kontak */}
                <section className="pt-5 border-t border-(--border-subtle) space-y-4">
                  <h2 className="text-sm font-bold text-(--text-primary)">
                    Ubah Kontak
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 text-sm">
                    <span className="sm:col-span-4 text-(--text-muted)">
                      Email
                    </span>
                    <div className="sm:col-span-8 flex flex-wrap items-center gap-2.5">
                      <span className="font-medium text-(--text-primary)">
                        {profile.email}
                      </span>
                      {profile.emailVerified ? (
                        <Badge variant="success" className="text-[11px]">
                          Terverifikasi
                        </Badge>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => {
                          setEmailStep("send_otp");
                          setEmailOtp("");
                          setNewEmailInput("");
                          setEmailModalOpen(true);
                        }}
                        className="text-xs font-semibold text-(--accent-primary) hover:text-(--accent-hover) hover:underline underline-offset-4 cursor-pointer"
                      >
                        Ubah
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 text-sm">
                    <span className="sm:col-span-4 text-(--text-muted)">
                      Nomor HP
                    </span>
                    <div className="sm:col-span-8 flex flex-wrap items-center gap-2.5">
                      <span className="font-mono-tabular font-medium text-(--text-primary)">
                        {profile.phoneNumber ?? "Belum ditambahkan"}
                      </span>
                      {profile.whatsappVerified ? (
                        <Badge variant="success" className="text-[11px]">
                          Terverifikasi
                        </Badge>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => {
                          setPhoneInput(profile.phoneNumber ?? "");
                          setPhoneModalOpen(true);
                        }}
                        className="text-xs font-semibold text-(--accent-primary) hover:text-(--accent-hover) hover:underline underline-offset-4 cursor-pointer"
                      >
                        Ubah
                      </button>
                    </div>
                  </div>
                </section>
              </Card>

              {/* RED ZONE: Hapus Akun */}
              <section className="rounded-lg border border-destructive/40 bg-destructive/5 p-6 space-y-3">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                  <h2 className="text-sm font-bold">Red Zone — Hapus Akun</h2>
                </div>
                <p className="text-xs leading-relaxed text-(--text-secondary)">
                  Menghapus akun akan menghapus seluruh data profil, riwayat
                  percakapan Aura AI, dan akses booking Anda secara permanen.
                  Tindakan ini tidak dapat dibatalkan.
                </p>
                <div className="pt-1">
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => {
                      setDeleteConfirmText("");
                      setDeletePassword("");
                      setDeleteStep(1);
                    }}
                    className="min-h-10 px-4 text-xs font-semibold"
                  >
                    Hapus Akun
                  </Button>
                </div>
              </section>
            </div>
          </div>
        )}
      </DataState>

      {/* Modal Ubah Nama */}
      <Dialog open={nameModalOpen} onOpenChange={setNameModalOpen}>
        <DialogContent className="max-w-md">
          <form onSubmit={handleSaveName} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Ubah Nama</DialogTitle>
              <DialogDescription>
                Pastikan nama sesuai agar memudahkan proses check-in di lokasi.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-1.5">
              <label
                htmlFor="profile-name-input"
                className="block text-xs font-medium text-(--text-primary)"
              >
                Nama Lengkap
              </label>
              <Input
                id="profile-name-input"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                required
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setNameModalOpen(false)}
                className="text-xs"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isSavingName}
                className="text-xs font-semibold"
              >
                {isSavingName ? "Menyimpan..." : "Simpan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Ubah Email (Verifikasi ke Email Lama -> Input Email Baru) */}
      <Dialog open={emailModalOpen} onOpenChange={setEmailModalOpen}>
        <DialogContent className="max-w-md">
          {emailStep === "send_otp" ? (
            <div className="space-y-4">
              <DialogHeader>
                <DialogTitle>Verifikasi Email Lama</DialogTitle>
                <DialogDescription>
                  Untuk keamanan, kami akan mengirim kode verifikasi 6 digit ke
                  email Anda saat ini ({profileQuery.data?.email}).
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEmailModalOpen(false)}
                  className="text-xs"
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  disabled={isEmailSubmitting}
                  onClick={() => void handleSendChangeEmailOtp()}
                  className="text-xs font-semibold"
                >
                  {isEmailSubmitting
                    ? "Mengirim Kode..."
                    : "Kirim Kode Verifikasi"}
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <form onSubmit={handleConfirmChangeEmail} className="space-y-4">
              <DialogHeader>
                <DialogTitle>Masukkan Kode &amp; Email Baru</DialogTitle>
                <DialogDescription>
                  Masukkan kode 6 digit yang dikirim ke{" "}
                  {profileQuery.data?.email}, lalu masukkan alamat email baru
                  Anda.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="change-email-otp"
                    className="block text-xs font-medium text-(--text-primary)"
                  >
                    Kode Verifikasi (6 Digit)
                  </label>
                  <Input
                    id="change-email-otp"
                    inputMode="numeric"
                    maxLength={6}
                    value={emailOtp}
                    onChange={(e) => setEmailOtp(e.target.value)}
                    placeholder="123456"
                    required
                    className="font-mono-tabular tracking-widest"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="change-email-new"
                    className="block text-xs font-medium text-(--text-primary)"
                  >
                    Email Baru
                  </label>
                  <Input
                    id="change-email-new"
                    type="email"
                    value={newEmailInput}
                    onChange={(e) => setNewEmailInput(e.target.value)}
                    placeholder="emailbaru@example.com"
                    required
                  />
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEmailStep("send_otp")}
                  className="text-xs"
                >
                  Kirim Ulang Kode
                </Button>
                <Button
                  type="submit"
                  disabled={isEmailSubmitting}
                  className="text-xs font-semibold"
                >
                  {isEmailSubmitting ? "Memproses..." : "Simpan Email Baru"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Ubah Nomor HP */}
      <Dialog open={phoneModalOpen} onOpenChange={setPhoneModalOpen}>
        <DialogContent className="max-w-md">
          <form onSubmit={handleSavePhone} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Ubah Nomor HP</DialogTitle>
              <DialogDescription>
                Masukkan nomor WhatsApp aktif Anda (contoh: 081234567890).
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-1.5">
              <label
                htmlFor="profile-phone-input"
                className="block text-xs font-medium text-(--text-primary)"
              >
                Nomor HP / WhatsApp
              </label>
              <Input
                id="profile-phone-input"
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="081234567890"
                required
                className="font-mono-tabular"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPhoneModalOpen(false)}
                className="text-xs"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isSavingPhone}
                className="text-xs font-semibold"
              >
                {isSavingPhone ? "Menyimpan..." : "Simpan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Buat Sandi / Ubah Password */}
      <Dialog open={passwordModalOpen} onOpenChange={setPasswordModalOpen}>
        <DialogContent className="max-w-md">
          <form onSubmit={handleSavePassword} className="space-y-4">
            <DialogHeader>
              <DialogTitle>
                {profileQuery.data?.hasPassword
                  ? "Ubah Password"
                  : "Buat Sandi Baru"}
              </DialogTitle>
              <DialogDescription>
                {profileQuery.data?.hasPassword
                  ? "Masukkan password saat ini dan password baru minimal 8 karakter."
                  : "Anda login menggunakan Google. Buat kata sandi agar juga dapat masuk menggunakan email."}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3">
              {profileQuery.data?.hasPassword ? (
                <div className="space-y-1.5">
                  <label
                    htmlFor="current-password"
                    className="block text-xs font-medium text-(--text-primary)"
                  >
                    Password Saat Ini
                  </label>
                  <Input
                    id="current-password"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                </div>
              ) : null}

              <div className="space-y-1.5">
                <label
                  htmlFor="new-password"
                  className="block text-xs font-medium text-(--text-primary)"
                >
                  Password Baru
                </label>
                <Input
                  id="new-password"
                  type="password"
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="confirm-password"
                  className="block text-xs font-medium text-(--text-primary)"
                >
                  Konfirmasi Password Baru
                </label>
                <Input
                  id="confirm-password"
                  type="password"
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPasswordModalOpen(false)}
                className="text-xs"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isSavingPassword}
                className="text-xs font-semibold"
              >
                {isSavingPassword ? "Menyimpan..." : "Simpan Password"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Hapus Akun — Verifikasi Tahap 1 */}
      <Dialog
        open={deleteStep === 1}
        onOpenChange={(open) => {
          if (!open) setDeleteStep(0);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive">
              Hapus Akun Secara Permanen?
            </DialogTitle>
            <DialogDescription>
              Semua data akun, riwayat booking, dan percakapan Aura AI Anda akan
              dihapus permanen dan tidak bisa dikembalikan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteStep(0)}
              className="text-xs"
            >
              Batalkan
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => setDeleteStep(2)}
              className="text-xs font-semibold"
            >
              Lanjutkan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Hapus Akun — Verifikasi Tahap 2 (Peringatan Terakhir) */}
      <Dialog
        open={deleteStep === 2}
        onOpenChange={(open) => {
          if (!open) setDeleteStep(0);
        }}
      >
        <DialogContent className="max-w-md">
          <form onSubmit={handleFinalDeleteAccount} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="text-destructive">
                Peringatan terakhir! Apakah anda yakin ingin menghapus akun anda?
              </DialogTitle>
              <DialogDescription>
                Ketik <strong>HAPUS</strong> di bawah ini untuk mengonfirmasi
                penghapusan akun permanen.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="delete-confirm-text"
                  className="block text-xs font-medium text-(--text-primary)"
                >
                  Ketik HAPUS
                </label>
                <Input
                  id="delete-confirm-text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="HAPUS"
                  required
                />
              </div>

              {profileQuery.data?.hasPassword ? (
                <div className="space-y-1.5">
                  <label
                    htmlFor="delete-account-password"
                    className="block text-xs font-medium text-(--text-primary)"
                  >
                    Password Akun
                  </label>
                  <Input
                    id="delete-account-password"
                    type="password"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    required
                  />
                </div>
              ) : null}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteStep(0)}
                className="text-xs"
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={
                  isDeletingAccount ||
                  deleteConfirmText.trim().toUpperCase() !== "HAPUS"
                }
                className="text-xs font-semibold"
              >
                {isDeletingAccount ? "Menghapus..." : "Ya, Hapus Akun Permanen"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
