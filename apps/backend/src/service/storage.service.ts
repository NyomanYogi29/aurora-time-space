import { randomBytes } from "node:crypto";
import { prisma } from "@aurora/database";
import { env } from "@aurora/env";
import type {
  AllowedSpaceImageMime,
  AllowedVendorDocumentMime,
  PresignSpaceImageRequest,
  PresignSpaceImageResponse,
  PresignVendorDocumentRequest,
} from "@aurora/types";
import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";
import { ApiError } from "../lib/errors";
import type { AuthActor } from "../types";
import { assertOwnership } from "../utils/auth";
import type { IStorageService } from "./IStorageService";

const MAX_SPACE_IMAGES = 3;
const MAX_VENDOR_DOCUMENT_BYTES = 10 * 1024 * 1024;
const PRESIGN_EXPIRES_IN_SECONDS = 600;

const MIME_TO_EXT: Record<AllowedSpaceImageMime, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const DOC_MIME_TO_EXT: Record<AllowedVendorDocumentMime, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

let storageFilesClient: Files | null = null;

function getStorageClient(): Files {
  if (
    !env.AWS_ACCESS_KEY_ID ||
    !env.AWS_SECRET_ACCESS_KEY ||
    !env.AWS_ENDPOINT_URL_S3
  ) {
    throw new ApiError(
      503,
      "Konfigurasi Neon Object Storage belum lengkap",
      "STORAGE_NOT_CONFIGURED",
    );
  }

  if (!storageFilesClient) {
    storageFilesClient = new Files({
      adapter: neon({ bucket: env.STORAGE_BUCKET }),
    });
  }

  return storageFilesClient;
}

function buildPublicObjectUrl(key: string): string {
  const customBase = env.STORAGE_PUBLIC_URL.replace(/\/+$/, "");
  if (customBase) {
    return `${customBase}/${key}`;
  }

  const endpoint = env.AWS_ENDPOINT_URL_S3.replace(/\/+$/, "");
  return `${endpoint}/${env.STORAGE_BUCKET}/${key}`;
}

/**
 * Object storage service generating presigned upload URLs.
 */
export class StorageService implements IStorageService {
  constructor(private readonly db: typeof prisma = prisma) {}

  async presignSpaceImageUpload(
    actor: AuthActor,
    input: PresignSpaceImageRequest,
  ): Promise<PresignSpaceImageResponse> {
    const maxFileSizeBytes = env.MAX_SPACE_IMAGE_SIZE_MB * 1024 * 1024;

    if (input.fileSize > maxFileSizeBytes) {
      throw new ApiError(
        400,
        `Ukuran file maksimal ${env.MAX_SPACE_IMAGE_SIZE_MB} MB`,
        "FILE_TOO_LARGE",
      );
    }

    if (input.spaceId) {
      const space = await this.db.space.findUnique({
        where: { id: input.spaceId },
        include: {
          venue: { select: { vendorId: true } },
          _count: { select: { images: true } },
        },
      });

      if (!space) {
        throw new ApiError(404, "Space not found", "SPACE_NOT_FOUND");
      }

      assertOwnership(space.venue.vendorId, actor);

      if (space._count.images >= MAX_SPACE_IMAGES) {
        throw new ApiError(
          400,
          `Maksimal ${MAX_SPACE_IMAGES} gambar per ruangan sudah tercapai`,
          "MAX_IMAGES_EXCEEDED",
        );
      }
    }

    const ext = MIME_TO_EXT[input.contentType];
    const key = `spaces/${actor.id}/${Date.now()}-${randomBytes(4).toString("hex")}.${ext}`;

    const files = getStorageClient();
    const signed = await files.signedUploadUrl(key, {
      contentType: input.contentType,
      expiresIn: PRESIGN_EXPIRES_IN_SECONDS,
    });

    return {
      uploadUrl: signed.url,
      publicUrl: buildPublicObjectUrl(key),
      key,
      method: signed.method,
      headers: signed.method === "PUT" ? (signed.headers ?? {}) : {},
      expiresIn: PRESIGN_EXPIRES_IN_SECONDS,
      maxFileSizeBytes,
    };
  }

  async presignProfileAvatarUpload(
    userId: string,
    input: Omit<PresignSpaceImageRequest, "spaceId">,
  ): Promise<PresignSpaceImageResponse> {
    const maxFileSizeBytes = env.MAX_SPACE_IMAGE_SIZE_MB * 1024 * 1024;

    if (input.fileSize > maxFileSizeBytes) {
      throw new ApiError(
        400,
        `Ukuran file maksimal ${env.MAX_SPACE_IMAGE_SIZE_MB} MB`,
        "FILE_TOO_LARGE",
      );
    }

    const ext = MIME_TO_EXT[input.contentType];
    const key = `avatars/${userId}/${Date.now()}-${randomBytes(4).toString("hex")}.${ext}`;

    const files = getStorageClient();
    const signed = await files.signedUploadUrl(key, {
      contentType: input.contentType,
      expiresIn: PRESIGN_EXPIRES_IN_SECONDS,
    });

    return {
      uploadUrl: signed.url,
      publicUrl: buildPublicObjectUrl(key),
      key,
      method: signed.method,
      headers: signed.method === "PUT" ? (signed.headers ?? {}) : {},
      expiresIn: PRESIGN_EXPIRES_IN_SECONDS,
      maxFileSizeBytes,
    };
  }

  async presignVendorDocumentUpload(
    userId: string,
    input: PresignVendorDocumentRequest,
  ): Promise<PresignSpaceImageResponse> {
    if (input.fileSize > MAX_VENDOR_DOCUMENT_BYTES) {
      throw new ApiError(
        400,
        "Ukuran dokumen maksimal 10 MB",
        "FILE_TOO_LARGE",
      );
    }

    if (
      input.documentType === "PROPOSAL_PDF" &&
      input.contentType !== "application/pdf"
    ) {
      throw new ApiError(
        400,
        "Proposal venue wajib berformat PDF",
        "INVALID_DOCUMENT_TYPE",
      );
    }

    const ext = DOC_MIME_TO_EXT[input.contentType];
    const folder =
      input.documentType === "PROPOSAL_PDF" ? "proposals" : "ownership-proofs";
    const key = `vendor-applications/${userId}/${folder}/${Date.now()}-${randomBytes(4).toString("hex")}.${ext}`;

    const files = getStorageClient();
    const signed = await files.signedUploadUrl(key, {
      contentType: input.contentType,
      expiresIn: PRESIGN_EXPIRES_IN_SECONDS,
    });

    return {
      uploadUrl: signed.url,
      publicUrl: buildPublicObjectUrl(key),
      key,
      method: signed.method,
      headers: signed.method === "PUT" ? (signed.headers ?? {}) : {},
      expiresIn: PRESIGN_EXPIRES_IN_SECONDS,
      maxFileSizeBytes: MAX_VENDOR_DOCUMENT_BYTES,
    };
  }
}

export const storageService: IStorageService = new StorageService();
