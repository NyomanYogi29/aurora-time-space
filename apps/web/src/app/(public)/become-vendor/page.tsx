"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  MAX_VENDOR_DOCUMENT_BYTES,
  submitVendorApplicationSchema,
  type AllowedVendorDocumentMime,
  type VendorDocumentType,
  type VendorOwnershipType,
} from "@aurora/types";
import { DataState } from "@aurora/ui/components/data-state";
import { Badge } from "@aurora/ui/components/ui/badge";
import { Button } from "@aurora/ui/components/ui/button";
import { Card } from "@aurora/ui/components/ui/card";
import { Input } from "@aurora/ui/components/ui/input";
import { Select } from "@aurora/ui/components/ui/select";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import { toast } from "@aurora/ui/components/ui/toast";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  RefreshCw,
  ShieldCheck,
  Store,
  Upload,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import {
  useMyVendorApplication,
  useSubmitVendorApplication,
} from "@/hooks/useVendorApplication";
import { ApiClientError } from "@/lib/errors";
import { formatLocalizedDate } from "@/lib/format";
import { vendorApplicationService } from "@/service/vendorApplication.service";

const ALLOWED_PROOF_MIMES = new Set<AllowedVendorDocumentMime>([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export default function BecomeVendorPage() {
  const locale = useLocale();
  const t = useTranslations("becomeVendor");
  const tCommon = useTranslations("common");
  const tValidation = useTranslations("validation");
  const tOwnership = useTranslations("enums.vendorOwnershipType");
  const router = useRouter();
  const {
    user,
    isLoading: authLoading,
    isAuthenticated,
    isVendor,
    isAdmin,
    refreshSession,
  } = useAuth();

  const canAccessVendor = isAuthenticated && (isVendor || isAdmin);
  const syncedApprovedRef = useRef(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login?redirect=/become-vendor");
    }
  }, [authLoading, isAuthenticated, router]);

  const applicationQuery = useMyVendorApplication(
    isAuthenticated && !canAccessVendor,
  );
  const submitMutation = useSubmitVendorApplication();

  // If application is approved while user is watching, refresh auth session so role updates to VENDOR
  useEffect(() => {
    if (
      applicationQuery.data?.status === "APPROVED" &&
      !canAccessVendor &&
      !syncedApprovedRef.current
    ) {
      syncedApprovedRef.current = true;
      void refreshSession();
    }
  }, [applicationQuery.data?.status, canAccessVendor, refreshSession]);

  const [businessName, setBusinessName] = useState("");
  const [venueName, setVenueName] = useState("");
  const [ownershipType, setOwnershipType] =
    useState<VendorOwnershipType>("OWNER");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [description, setDescription] = useState("");
  const [proposalPdfUrl, setProposalPdfUrl] = useState("");
  const [proposalFileName, setProposalFileName] = useState("");
  const [ownershipProofUrl, setOwnershipProofUrl] = useState("");
  const [proofFileName, setProofFileName] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [uploadingDoc, setUploadingDoc] = useState<VendorDocumentType | null>(
    null,
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  const handleDocumentUpload = async (
    documentType: VendorDocumentType,
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (documentType === "PROPOSAL_PDF" && file.type !== "application/pdf") {
      toast.error(t("toasts.proposalTypeError"));
      return;
    }

    if (
      documentType === "OWNERSHIP_PROOF" &&
      !ALLOWED_PROOF_MIMES.has(file.type as AllowedVendorDocumentMime)
    ) {
      toast.error(t("toasts.proofTypeError"));
      return;
    }

    if (file.size > MAX_VENDOR_DOCUMENT_BYTES) {
      toast.error(t("toasts.fileSizeError"));
      return;
    }

    setUploadingDoc(documentType);
    setFormError(null);
    try {
      const presigned = await vendorApplicationService.presignDocument({
        documentType,
        fileName: file.name,
        contentType: file.type as AllowedVendorDocumentMime,
        fileSize: file.size,
      });

      const uploadRes = await fetch(presigned.uploadUrl, {
        method: presigned.method || "PUT",
        headers: presigned.headers,
        body: file,
      });

      if (!uploadRes.ok) {
        throw new Error(t("toasts.uploadHttpError", { status: uploadRes.status }));
      }

      if (documentType === "PROPOSAL_PDF") {
        setProposalPdfUrl(presigned.publicUrl);
        setProposalFileName(file.name);
        toast.success(t("toasts.proposalSuccess"));
      } else {
        setOwnershipProofUrl(presigned.publicUrl);
        setProofFileName(file.name);
        toast.success(t("toasts.proofSuccess"));
      }
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : err instanceof Error
            ? err.message
            : t("toasts.uploadError");
      toast.error(msg);
    } finally {
      setUploadingDoc(null);
    }
  };

  const handleRefreshStatus = async () => {
    setIsCheckingStatus(true);
    try {
      const result = await applicationQuery.refetch();
      await refreshSession();
      if (result.data?.status === "APPROVED") {
        toast.success(t("pending.approvedToast"));
      } else {
        toast.info(t("pending.stillPending"));
      }
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsed = submitVendorApplicationSchema.safeParse({
      businessName,
      venueName,
      ownershipType,
      city,
      address,
      googleMapsUrl,
      phoneNumber: phoneNumber || user?.phoneNumber || "",
      description: description.trim() ? description : undefined,
      proposalPdfUrl,
      ownershipProofUrl,
      agreedToTerms,
    });

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      setFormError(firstIssue?.message ?? tValidation("checkForm"));
      return;
    }

    try {
      await submitMutation.mutateAsync(parsed.data);
      toast.success(t("toasts.submitSuccess"));
    } catch (err) {
      const message =
        err instanceof ApiClientError ? err.message : t("toasts.submitError");
      setFormError(message);
      toast.error(message);
    }
  };

  if (authLoading || !isAuthenticated) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-10 space-y-6">
        <Skeleton className="h-10 w-64 rounded" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </main>
    );
  }

  if (canAccessVendor) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-14">
        <Card className="p-8 text-center space-y-4">
          <div className="mx-auto size-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-(--text-primary)">
            {t("alreadyVendor.title")}
          </h1>
          <p className="text-sm text-(--text-muted)">
            {t("alreadyVendor.desc")}
          </p>
          <div className="pt-2">
            <Link
              href="/vendor"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-(--accent-primary) px-5 py-2.5 text-sm font-semibold text-(--accent-contrast) hover:bg-(--accent-hover) transition"
            >
              <span>{t("alreadyVendor.cta")}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-6 py-10 space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-(--accent-primary)/10 px-3 py-1 text-xs font-semibold text-(--accent-primary)">
          <Store className="size-3.5" aria-hidden="true" />
          <span>{t("badge")}</span>
        </div>
        <h1 className="text-2xl font-bold text-(--text-primary)">
          {t("title")}
        </h1>
        <p className="text-sm text-(--text-muted)">{t("subtitle")}</p>
      </div>

      <DataState
        isLoading={applicationQuery.isLoading}
        isError={applicationQuery.isError}
        error={applicationQuery.error}
        onRetry={() => void applicationQuery.refetch()}
        data={
          applicationQuery.data !== undefined
            ? { application: applicationQuery.data }
            : undefined
        }
        isEmpty={() => false}
        loadingFallback={
          <Card className="p-6 space-y-4">
            <Skeleton className="h-6 w-48 rounded" />
            <Skeleton className="h-32 w-full rounded" />
          </Card>
        }
      >
        {({ application: app }) => {
          if (app?.status === "PENDING") {
            return (
              <Card className="p-6 md:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="size-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <Clock className="size-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-lg font-bold text-(--text-primary)">
                        {t("pending.title")}
                      </h2>
                      <p className="text-sm text-(--text-muted)">
                        {t("pending.desc")}
                      </p>
                    </div>
                  </div>
                  <Badge variant="warning">{t("pending.badge")}</Badge>
                </div>

                <div className="rounded-lg border border-(--border-subtle) bg-(--bg-subtle)/40 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-(--text-muted)">
                      {t("fields.businessName")}
                    </p>
                    <p className="font-semibold text-(--text-primary)">
                      {app.businessName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-(--text-muted)">
                      {t("fields.venueName")}
                    </p>
                    <p className="font-semibold text-(--text-primary)">
                      {app.venueName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-(--text-muted)">
                      {t("fields.ownershipType")}
                    </p>
                    <p className="font-medium text-(--text-primary)">
                      {tOwnership(app.ownershipType)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-(--text-muted)">
                      {t("fields.phoneNumber")}
                    </p>
                    <p className="font-medium text-(--text-primary)">
                      {app.phoneNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-(--text-muted)">
                      {t("fields.city")}
                    </p>
                    <p className="font-medium text-(--text-primary)">
                      {app.city}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-(--text-muted)">
                      {t("fields.googleMaps")}
                    </p>
                    {app.googleMapsUrl ? (
                      <a
                        href={app.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-(--accent-primary) hover:underline"
                      >
                        <span>{t("pending.viewLocation")}</span>
                        <ExternalLink className="size-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="text-xs text-(--text-muted)">-</span>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs text-(--text-muted)">
                      {t("fields.address")}
                    </p>
                    <p className="font-medium text-(--text-primary)">
                      {app.address}
                    </p>
                  </div>
                  {app.description && (
                    <div className="sm:col-span-2">
                      <p className="text-xs text-(--text-muted)">
                        {t("fields.description")}
                      </p>
                      <p className="text-(--text-secondary)">
                        {app.description}
                      </p>
                    </div>
                  )}
                  <div className="sm:col-span-2 flex flex-wrap gap-3 pt-1">
                    {app.proposalPdfUrl && (
                      <a
                        href={app.proposalPdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md border border-(--border-subtle) bg-(--bg-surface) px-3 py-1.5 text-xs font-medium text-(--text-primary) hover:bg-(--bg-subtle)"
                      >
                        <FileText className="size-3.5 text-(--accent-primary)" />
                        <span>{t("pending.proposalDoc")}</span>
                        <ExternalLink className="size-3 text-(--text-muted)" />
                      </a>
                    )}
                    {app.ownershipProofUrl && (
                      <a
                        href={app.ownershipProofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md border border-(--border-subtle) bg-(--bg-surface) px-3 py-1.5 text-xs font-medium text-(--text-primary) hover:bg-(--bg-subtle)"
                      >
                        <ShieldCheck className="size-3.5 text-emerald-600" />
                        <span>{t("pending.proofDoc")}</span>
                        <ExternalLink className="size-3 text-(--text-muted)" />
                      </a>
                    )}
                  </div>
                  <div className="sm:col-span-2 pt-2 border-t border-(--border-subtle) text-xs text-(--text-muted)">
                    {t("pending.submittedAt", {
                      date: formatLocalizedDate(app.createdAt, locale),
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href="/spaces"
                    className="text-xs font-medium text-(--text-muted) hover:text-(--text-primary) underline underline-offset-4"
                  >
                    {t("pending.backToSpaces")}
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void handleRefreshStatus()}
                    disabled={isCheckingStatus}
                  >
                    <RefreshCw
                      className={`size-4 ${isCheckingStatus ? "animate-spin" : ""}`}
                      aria-hidden="true"
                    />
                    <span>{t("pending.checkStatus")}</span>
                  </Button>
                </div>
              </Card>
            );
          }

          if (app?.status === "APPROVED") {
            return (
              <Card className="p-8 text-center space-y-4">
                <div className="mx-auto size-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="size-6" aria-hidden="true" />
                </div>
                <h2 className="text-xl font-bold text-(--text-primary)">
                  {t("approved.title")}
                </h2>
                <p className="text-sm text-(--text-muted)">
                  {t("approved.descBefore")}{" "}
                  <strong className="text-(--text-primary)">
                    {app.venueName}
                  </strong>{" "}
                  {t("approved.descAfter")}
                </p>
                <div className="pt-2">
                  <Button
                    type="button"
                    onClick={async () => {
                      await refreshSession();
                      router.push("/vendor");
                    }}
                  >
                    <span>{t("approved.cta")}</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            );
          }

          return (
            <div className="space-y-4">
              {app?.status === "REJECTED" && (
                <Card className="p-4 border-rose-200 bg-rose-50/70 flex items-start gap-3">
                  <XCircle
                    className="size-5 text-rose-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-1 text-sm">
                    <p className="font-semibold text-rose-800">
                      {t("rejected.title")}
                    </p>
                    <p className="text-rose-700">
                      {app.rejectionReason || t("rejected.defaultReason")}
                    </p>
                  </div>
                </Card>
              )}

              <Card className="p-6 md:p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="flex items-center gap-2 pb-2 border-b border-(--border-subtle)">
                    <Building2
                      className="size-4 text-(--accent-primary)"
                      aria-hidden="true"
                    />
                    <h2 className="text-base font-bold text-(--text-primary)">
                      {t("form.title")}
                    </h2>
                  </div>

                  {formError && (
                    <div className="rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                      {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="businessName"
                        className="text-xs font-semibold text-(--text-primary)"
                      >
                        {t("form.businessNameLabel")}
                      </label>
                      <Input
                        id="businessName"
                        placeholder={t("form.businessNamePlaceholder")}
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="venueName"
                        className="text-xs font-semibold text-(--text-primary)"
                      >
                        {t("form.venueNameLabel")}
                      </label>
                      <Input
                        id="venueName"
                        placeholder={t("form.venueNamePlaceholder")}
                        value={venueName}
                        onChange={(e) => setVenueName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="ownershipType"
                        className="text-xs font-semibold text-(--text-primary)"
                      >
                        {t("form.ownershipTypeLabel")}
                      </label>
                      <Select
                        id="ownershipType"
                        value={ownershipType}
                        onChange={(e) =>
                          setOwnershipType(
                            e.target.value as VendorOwnershipType,
                          )
                        }
                      >
                        <option value="OWNER">
                          {t("form.ownershipOwner")}
                        </option>
                        <option value="MANAGER">
                          {t("form.ownershipManager")}
                        </option>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="phoneNumber"
                        className="text-xs font-semibold text-(--text-primary)"
                      >
                        {t("form.phoneLabel")}
                      </label>
                      <Input
                        id="phoneNumber"
                        placeholder={
                          user?.phoneNumber || t("form.phonePlaceholder")
                        }
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="city"
                        className="text-xs font-semibold text-(--text-primary)"
                      >
                        {t("form.cityLabel")}
                      </label>
                      <Input
                        id="city"
                        placeholder={t("form.cityPlaceholder")}
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="googleMapsUrl"
                        className="text-xs font-semibold text-(--text-primary)"
                      >
                        {t("form.googleMapsLabel")}
                      </label>
                      <Input
                        id="googleMapsUrl"
                        type="url"
                        placeholder="https://maps.google.com/?q=..."
                        value={googleMapsUrl}
                        onChange={(e) => setGoogleMapsUrl(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="address"
                      className="text-xs font-semibold text-(--text-primary)"
                    >
                      {t("form.addressLabel")}
                    </label>
                    <Input
                      id="address"
                      placeholder={t("form.addressPlaceholder")}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="description"
                      className="text-xs font-semibold text-(--text-primary)"
                    >
                      {t("form.descriptionLabel")}
                    </label>
                    <textarea
                      id="description"
                      rows={3}
                      placeholder={t("form.descriptionPlaceholder")}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full rounded-md border border-(--border-subtle) bg-(--bg-surface) px-3 py-2 text-sm text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none focus:ring-2 focus:ring-(--accent-primary)/30"
                    />
                  </div>

                  <div className="space-y-4 pt-2 border-t border-(--border-subtle)">
                    <div>
                      <h3 className="text-sm font-bold text-(--text-primary)">
                        {t("form.documentsTitle")}
                      </h3>
                      <p className="text-xs text-(--text-muted)">
                        {t("form.documentsSubtitle")}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="rounded-lg border border-dashed border-(--border-subtle) p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-(--text-primary)">
                            {t("form.proposalTitle")}
                          </span>
                          {proposalPdfUrl && (
                            <Badge variant="success">
                              {t("form.uploadedBadge")}
                            </Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-(--text-muted)">
                          {t("form.proposalHint")}
                        </p>
                        <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-(--border-subtle) bg-(--bg-surface) px-3 py-2 text-xs font-semibold text-(--text-primary) hover:bg-(--bg-subtle) transition">
                          <Upload className="size-3.5" aria-hidden="true" />
                          <span>
                            {uploadingDoc === "PROPOSAL_PDF"
                              ? t("form.uploading")
                              : proposalPdfUrl
                                ? t("form.proposalReplace")
                                : t("form.proposalChoose")}
                          </span>
                          <input
                            type="file"
                            accept="application/pdf"
                            className="sr-only"
                            disabled={uploadingDoc !== null}
                            onChange={(e) =>
                              void handleDocumentUpload("PROPOSAL_PDF", e)
                            }
                          />
                        </label>
                        {proposalPdfUrl && (
                          <a
                            href={proposalPdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-(--accent-primary) hover:underline truncate max-w-full"
                          >
                            <FileText className="size-3 shrink-0" />
                            <span className="truncate">
                              {proposalFileName || t("form.proposalView")}
                            </span>
                            <ExternalLink className="size-3 shrink-0" />
                          </a>
                        )}
                      </div>

                      <div className="rounded-lg border border-dashed border-(--border-subtle) p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-(--text-primary)">
                            {t("form.proofTitle")}
                          </span>
                          {ownershipProofUrl && (
                            <Badge variant="success">
                              {t("form.uploadedBadge")}
                            </Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-(--text-muted)">
                          {t("form.proofHint")}
                        </p>
                        <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-(--border-subtle) bg-(--bg-surface) px-3 py-2 text-xs font-semibold text-(--text-primary) hover:bg-(--bg-subtle) transition">
                          <Upload className="size-3.5" aria-hidden="true" />
                          <span>
                            {uploadingDoc === "OWNERSHIP_PROOF"
                              ? t("form.uploading")
                              : ownershipProofUrl
                                ? t("form.proofReplace")
                                : t("form.proofChoose")}
                          </span>
                          <input
                            type="file"
                            accept="application/pdf,image/jpeg,image/png,image/webp"
                            className="sr-only"
                            disabled={uploadingDoc !== null}
                            onChange={(e) =>
                              void handleDocumentUpload("OWNERSHIP_PROOF", e)
                            }
                          />
                        </label>
                        {ownershipProofUrl && (
                          <a
                            href={ownershipProofUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-(--accent-primary) hover:underline truncate max-w-full"
                          >
                            <ShieldCheck className="size-3 shrink-0" />
                            <span className="truncate">
                              {proofFileName || t("form.proofView")}
                            </span>
                            <ExternalLink className="size-3 shrink-0" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 rounded-lg border border-(--border-subtle) bg-(--bg-subtle)/40 p-3.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreedToTerms}
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                      className="mt-0.5 size-4 rounded border-(--border-subtle) accent-(--accent-primary)"
                    />
                    <span className="text-xs text-(--text-secondary) leading-relaxed">
                      {t("form.termsLabel")}
                    </span>
                  </label>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <Link
                      href="/spaces"
                      className="inline-flex min-h-10 items-center justify-center rounded-md px-4 text-xs font-medium text-(--text-muted) hover:text-(--text-primary)"
                    >
                      {tCommon("cancel")}
                    </Link>
                    <Button
                      type="submit"
                      disabled={
                        submitMutation.isPending || uploadingDoc !== null
                      }
                    >
                      {submitMutation.isPending
                        ? t("form.submitting")
                        : t("form.submit")}
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          );
        }}
      </DataState>
    </main>
  );
}
