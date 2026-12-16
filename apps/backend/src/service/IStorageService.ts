import type {
  PresignSpaceImageRequest,
  PresignSpaceImageResponse,
  PresignVendorDocumentRequest,
} from "@aurora/types";
import type { AuthActor } from "../types";

/**
 * Contract for object storage presigned upload generation.
 */
export interface IStorageService {
  presignSpaceImageUpload(
    actor: AuthActor,
    input: PresignSpaceImageRequest,
  ): Promise<PresignSpaceImageResponse>;
  presignProfileAvatarUpload(
    userId: string,
    input: Omit<PresignSpaceImageRequest, "spaceId">,
  ): Promise<PresignSpaceImageResponse>;
  presignVendorDocumentUpload(
    userId: string,
    input: PresignVendorDocumentRequest,
  ): Promise<PresignSpaceImageResponse>;
}
