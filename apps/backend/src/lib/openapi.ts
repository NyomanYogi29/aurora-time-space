import {
  adminPaginationQuerySchema,
  adminSpacesQuerySchema,
  adminTransactionsQuerySchema,
  adminUsersQuerySchema,
  adminVendorApplicationsQuerySchema,
  adminVenuesQuerySchema,
  aiChatSchema,
  availabilityQuerySchema,
  bookingCodeParamSchema,
  bookingIdParamSchema,
  changeEmailWithOtpSchema,
  createAddOnSchema,
  createBookingSchema,
  createMaintenanceSchema,
  createReviewSchema,
  createSpaceSchema,
  createVenueSchema,
  idParamSchema,
  linkWhatsAppAccountSchema,
  listSpacesQuerySchema,
  maintenanceQuerySchema,
  midtransWebhookSchema,
  moderateSpaceSchema,
  myBookingsQuerySchema,
  presignAvatarSchema,
  presignSpaceImageSchema,
  presignVendorDocumentSchema,
  reviewVendorApplicationSchema,
  setInitialPasswordSchema,
  spaceIdParamSchema,
  spaceSlugParamSchema,
  submitVendorApplicationSchema,
  updateAddOnSchema,
  updateAdminVenueSchema,
  updateAiConfigSchema,
  updateProfilePhoneSchema,
  updateSpaceSchema,
  updateUserRoleSchema,
  updateVenueSchema,
  vendorBookingsQuerySchema,
  verifyTicketSchema,
  whatsappTokenParamSchema,
} from "@aurora/types";
import { z, type ZodType } from "zod";

type JsonSchemaObject = Record<string, unknown>;

type EndpointSpec = {
  tags: string[];
  summary: string;
  description?: string;
  auth?: boolean;
  params?: ZodType;
  query?: ZodType;
  body?: ZodType;
  successStatus?: number;
  successDescription?: string;
};

function zodToOpenApiSchema(schema: ZodType): JsonSchemaObject {
  const jsonSchema = z.toJSONSchema(schema, {
    target: "openapi-3.0",
    unrepresentable: "any",
  }) as JsonSchemaObject;
  const { $schema: _, ...rest } = jsonSchema;
  return rest;
}

function zodToParameters(
  schema: ZodType,
  location: "query" | "path",
): JsonSchemaObject[] {
  const jsonSchema = zodToOpenApiSchema(schema);
  const properties = (jsonSchema.properties ?? {}) as Record<
    string,
    JsonSchemaObject
  >;
  const requiredSet = new Set(
    Array.isArray(jsonSchema.required) ? (jsonSchema.required as string[]) : [],
  );

  return Object.entries(properties).map(([name, propSchema]) => ({
    name,
    in: location,
    required: location === "path" ? true : requiredSet.has(name),
    schema: propSchema,
  }));
}

function buildOperation(spec: EndpointSpec): JsonSchemaObject {
  const parameters: JsonSchemaObject[] = [
    ...(spec.params ? zodToParameters(spec.params, "path") : []),
    ...(spec.query ? zodToParameters(spec.query, "query") : []),
  ];

  const status = String(spec.successStatus ?? 200);

  return {
    tags: spec.tags,
    summary: spec.summary,
    ...(spec.description ? { description: spec.description } : {}),
    ...(spec.auth ? { security: [{ cookieAuth: [] }] } : {}),
    ...(parameters.length > 0 ? { parameters } : {}),
    ...(spec.body
      ? {
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: zodToOpenApiSchema(spec.body),
              },
            },
          },
        }
      : {}),
    responses: {
      [status]: {
        description: spec.successDescription ?? "Success",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ApiSuccessResponse" },
          },
        },
      },
      "400": {
        description: "Validation or request error",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ApiErrorResponse" },
          },
        },
      },
      ...(spec.auth
        ? {
            "401": {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ApiErrorResponse" },
                },
              },
            },
          }
        : {}),
    },
  };
}

let cachedDocument: JsonSchemaObject | null = null;

export function getOpenApiDocument(): JsonSchemaObject {
  if (cachedDocument) {
    return cachedDocument;
  }

  cachedDocument = {
    openapi: "3.0.3",
    info: {
      title: "Aurora Time Space API",
      version: "1.0.0",
      description:
        "REST API documentation for Aurora Time Space backend (`@aurora/backend`). Protected endpoints require an active Better Auth session cookie.",
    },
    servers: [
      {
        url: "/",
        description: "Current server",
      },
    ],
    tags: [
      { name: "Health", description: "Service health check endpoints" },
      { name: "Auth", description: "Better Auth authentication endpoints" },
      { name: "Spaces", description: "Public space discovery and availability" },
      { name: "Bookings", description: "User booking management" },
      { name: "Reviews", description: "Space reviews" },
      { name: "Payments", description: "Payment status and synchronization" },
      { name: "Profile", description: "Authenticated user profile" },
      {
        name: "Vendor Applications",
        description: "Apply to become a space vendor",
      },
      { name: "AI", description: "AI assistant chat and conversations" },
      { name: "Vendor", description: "Vendor portal (VENDOR / ADMIN)" },
      { name: "Admin", description: "Admin portal (ADMIN)" },
      { name: "Webhooks", description: "Third-party webhook receivers" },
      { name: "WhatsApp", description: "WhatsApp account linking" },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "better-auth.session_token",
          description: "Better Auth session cookie",
        },
      },
      schemas: {
        Pagination: {
          type: "object",
          properties: {
            current_page: { type: "integer" },
            per_page: { type: "integer" },
            total: { type: "integer" },
            total_pages: { type: "integer" },
          },
          required: ["current_page", "per_page", "total", "total_pages"],
        },
        Meta: {
          type: "object",
          properties: {
            request_id: {
              type: "string",
              example: "550e8400-e29b-41d4-a716-446655440000",
            },
            timestamp: {
              type: "string",
              format: "date-time",
              example: "2026-12-19T06:19:25.566Z",
            },
            pagination: { $ref: "#/components/schemas/Pagination" },
          },
          required: ["request_id", "timestamp"],
        },
        ApiSuccessResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", example: "OK" },
            data: {},
            meta: { $ref: "#/components/schemas/Meta" },
          },
          required: ["success", "message", "data", "meta"],
        },
        ApiErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Validation error" },
            code: { type: "string", example: "VALIDATION_ERROR" },
            errors: {
              type: "object",
              additionalProperties: {
                type: "array",
                items: { type: "string" },
              },
            },
            meta: { $ref: "#/components/schemas/Meta" },
          },
          required: ["success", "message", "meta"],
        },
      },
    },
    paths: {
      "/": {
        get: buildOperation({
          tags: ["Health"],
          summary: "Service root",
        }),
      },
      "/health": {
        get: buildOperation({
          tags: ["Health"],
          summary: "Readiness health check (NeonDB & Upstash Redis)",
          successDescription: "Service is ready (200) or degraded (503)",
        }),
      },
      "/health/live": {
        get: buildOperation({
          tags: ["Health"],
          summary: "Liveness probe",
          successDescription: "Service process is alive",
        }),
      },
      "/health/ready": {
        get: buildOperation({
          tags: ["Health"],
          summary: "Readiness probe (NeonDB & Upstash Redis)",
          successDescription: "Service is ready (200) or degraded (503)",
        }),
      },
      "/api/auth/{path}": {
        get: {
          tags: ["Auth"],
          summary: "Better Auth GET handler",
          description:
            "Handled by Better Auth (e.g. `/api/auth/get-session`, `/api/auth/callback/google`).",
          parameters: [
            {
              name: "path",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            "200": { description: "Better Auth response" },
          },
        },
        post: {
          tags: ["Auth"],
          summary: "Better Auth POST handler",
          description:
            "Handled by Better Auth (e.g. `/api/auth/sign-in/email`, `/api/auth/sign-up/email`, `/api/auth/sign-out`, `/api/auth/email-otp/send-verification-otp`).",
          parameters: [
            {
              name: "path",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            "200": { description: "Better Auth response" },
          },
        },
      },
      "/api/spaces": {
        get: buildOperation({
          tags: ["Spaces"],
          summary: "List spaces",
          query: listSpacesQuerySchema,
        }),
      },
      "/api/spaces/slugs": {
        get: buildOperation({
          tags: ["Spaces"],
          summary: "List all space slugs",
        }),
      },
      "/api/spaces/{slug}": {
        get: buildOperation({
          tags: ["Spaces"],
          summary: "Get space detail by slug",
          params: spaceSlugParamSchema,
        }),
      },
      "/api/spaces/{slug}/availability": {
        get: buildOperation({
          tags: ["Spaces"],
          summary: "Get space time-slot availability",
          params: spaceSlugParamSchema,
          query: availabilityQuerySchema,
        }),
      },
      "/api/bookings": {
        post: buildOperation({
          tags: ["Bookings"],
          summary: "Create a booking",
          auth: true,
          body: createBookingSchema,
          successStatus: 201,
        }),
      },
      "/api/bookings/me": {
        get: buildOperation({
          tags: ["Bookings"],
          summary: "List current user's bookings",
          auth: true,
          query: myBookingsQuerySchema,
        }),
      },
      "/api/bookings/{id}": {
        get: buildOperation({
          tags: ["Bookings"],
          summary: "Get booking detail",
          auth: true,
          params: bookingIdParamSchema,
        }),
      },
      "/api/bookings/{id}/cancel": {
        patch: buildOperation({
          tags: ["Bookings"],
          summary: "Cancel a booking",
          auth: true,
          params: bookingIdParamSchema,
        }),
      },
      "/api/reviews": {
        post: buildOperation({
          tags: ["Reviews"],
          summary: "Create a space review",
          auth: true,
          body: createReviewSchema,
          successStatus: 201,
        }),
      },
      "/api/payments/{bookingCode}/status": {
        get: buildOperation({
          tags: ["Payments"],
          summary: "Get payment status",
          auth: true,
          params: bookingCodeParamSchema,
        }),
      },
      "/api/payments/{bookingCode}/sync": {
        post: buildOperation({
          tags: ["Payments"],
          summary: "Sync payment status with Midtrans",
          auth: true,
          params: bookingCodeParamSchema,
        }),
      },
      "/api/profile": {
        get: buildOperation({
          tags: ["Profile"],
          summary: "Get current user profile",
          auth: true,
        }),
      },
      "/api/profile/phone": {
        patch: buildOperation({
          tags: ["Profile"],
          summary: "Update profile phone number",
          auth: true,
          body: updateProfilePhoneSchema,
        }),
      },
      "/api/profile/email/send-otp": {
        post: buildOperation({
          tags: ["Profile"],
          summary: "Send OTP for email change",
          auth: true,
        }),
      },
      "/api/profile/email/change": {
        post: buildOperation({
          tags: ["Profile"],
          summary: "Change email with OTP",
          auth: true,
          body: changeEmailWithOtpSchema,
        }),
      },
      "/api/profile/password/set": {
        post: buildOperation({
          tags: ["Profile"],
          summary: "Set initial password",
          auth: true,
          body: setInitialPasswordSchema,
        }),
      },
      "/api/profile/avatar/presign": {
        post: buildOperation({
          tags: ["Profile"],
          summary: "Presign avatar upload URL",
          auth: true,
          body: presignAvatarSchema,
        }),
      },
      "/api/vendor-applications/me": {
        get: buildOperation({
          tags: ["Vendor Applications"],
          summary: "Get current user's vendor application",
          auth: true,
        }),
      },
      "/api/vendor-applications": {
        post: buildOperation({
          tags: ["Vendor Applications"],
          summary: "Submit vendor application",
          auth: true,
          body: submitVendorApplicationSchema,
          successStatus: 201,
        }),
      },
      "/api/vendor-applications/presign-document": {
        post: buildOperation({
          tags: ["Vendor Applications"],
          summary: "Presign vendor document upload URL",
          auth: true,
          body: presignVendorDocumentSchema,
        }),
      },
      "/api/ai/chat": {
        post: buildOperation({
          tags: ["AI"],
          summary: "Send AI chat message",
          auth: true,
          body: aiChatSchema,
        }),
      },
      "/api/ai/chat/stream": {
        post: buildOperation({
          tags: ["AI"],
          summary: "Stream AI chat response",
          auth: true,
          body: aiChatSchema,
        }),
      },
      "/api/ai/conversations": {
        get: buildOperation({
          tags: ["AI"],
          summary: "List AI conversations",
          auth: true,
        }),
      },
      "/api/ai/conversations/{id}": {
        get: buildOperation({
          tags: ["AI"],
          summary: "Get AI conversation detail",
          auth: true,
          params: idParamSchema,
        }),
        delete: buildOperation({
          tags: ["AI"],
          summary: "Delete AI conversation",
          auth: true,
          params: idParamSchema,
        }),
      },
      "/api/vendor/dashboard": {
        get: buildOperation({
          tags: ["Vendor"],
          summary: "Get vendor dashboard metrics",
          auth: true,
        }),
      },
      "/api/vendor/venues": {
        get: buildOperation({
          tags: ["Vendor"],
          summary: "List vendor venues",
          auth: true,
        }),
        post: buildOperation({
          tags: ["Vendor"],
          summary: "Create venue",
          auth: true,
          body: createVenueSchema,
          successStatus: 201,
        }),
      },
      "/api/vendor/venues/{id}": {
        patch: buildOperation({
          tags: ["Vendor"],
          summary: "Update venue",
          auth: true,
          params: idParamSchema,
          body: updateVenueSchema,
        }),
        delete: buildOperation({
          tags: ["Vendor"],
          summary: "Delete venue",
          auth: true,
          params: idParamSchema,
        }),
      },
      "/api/vendor/spaces": {
        get: buildOperation({
          tags: ["Vendor"],
          summary: "List vendor spaces",
          auth: true,
        }),
        post: buildOperation({
          tags: ["Vendor"],
          summary: "Create space",
          auth: true,
          body: createSpaceSchema,
          successStatus: 201,
        }),
      },
      "/api/vendor/spaces/{id}": {
        patch: buildOperation({
          tags: ["Vendor"],
          summary: "Update space",
          auth: true,
          params: idParamSchema,
          body: updateSpaceSchema,
        }),
        delete: buildOperation({
          tags: ["Vendor"],
          summary: "Delete space",
          auth: true,
          params: idParamSchema,
        }),
      },
      "/api/vendor/spaces/{spaceId}/add-ons": {
        post: buildOperation({
          tags: ["Vendor"],
          summary: "Create space add-on",
          auth: true,
          params: spaceIdParamSchema,
          body: createAddOnSchema,
          successStatus: 201,
        }),
      },
      "/api/vendor/add-ons/{id}": {
        patch: buildOperation({
          tags: ["Vendor"],
          summary: "Update add-on",
          auth: true,
          params: idParamSchema,
          body: updateAddOnSchema,
        }),
        delete: buildOperation({
          tags: ["Vendor"],
          summary: "Delete add-on",
          auth: true,
          params: idParamSchema,
        }),
      },
      "/api/vendor/maintenance": {
        get: buildOperation({
          tags: ["Vendor"],
          summary: "List maintenance blocks",
          auth: true,
          query: maintenanceQuerySchema,
        }),
        post: buildOperation({
          tags: ["Vendor"],
          summary: "Create maintenance block",
          auth: true,
          body: createMaintenanceSchema,
          successStatus: 201,
        }),
      },
      "/api/vendor/maintenance/{id}": {
        delete: buildOperation({
          tags: ["Vendor"],
          summary: "Delete maintenance block",
          auth: true,
          params: idParamSchema,
        }),
      },
      "/api/vendor/bookings": {
        get: buildOperation({
          tags: ["Vendor"],
          summary: "List vendor bookings",
          auth: true,
          query: vendorBookingsQuerySchema,
        }),
      },
      "/api/vendor/bookings/verify-ticket": {
        post: buildOperation({
          tags: ["Vendor"],
          summary: "Verify booking ticket",
          auth: true,
          body: verifyTicketSchema,
        }),
      },
      "/api/vendor/uploads/presign": {
        post: buildOperation({
          tags: ["Vendor"],
          summary: "Presign space image upload URL",
          auth: true,
          body: presignSpaceImageSchema,
        }),
      },
      "/api/admin/dashboard": {
        get: buildOperation({
          tags: ["Admin"],
          summary: "Get admin dashboard metrics",
          auth: true,
        }),
      },
      "/api/admin/spaces": {
        get: buildOperation({
          tags: ["Admin"],
          summary: "List spaces for moderation",
          auth: true,
          query: adminSpacesQuerySchema,
        }),
      },
      "/api/admin/spaces/{id}/moderate": {
        patch: buildOperation({
          tags: ["Admin"],
          summary: "Moderate space",
          auth: true,
          params: idParamSchema,
          body: moderateSpaceSchema,
        }),
      },
      "/api/admin/users": {
        get: buildOperation({
          tags: ["Admin"],
          summary: "List users",
          auth: true,
          query: adminUsersQuerySchema,
        }),
      },
      "/api/admin/users/{id}/role": {
        patch: buildOperation({
          tags: ["Admin"],
          summary: "Update user role",
          auth: true,
          params: idParamSchema,
          body: updateUserRoleSchema,
        }),
      },
      "/api/admin/transactions": {
        get: buildOperation({
          tags: ["Admin"],
          summary: "List transactions",
          auth: true,
          query: adminTransactionsQuerySchema,
        }),
      },
      "/api/admin/ai/config": {
        get: buildOperation({
          tags: ["Admin"],
          summary: "Get AI configuration",
          auth: true,
        }),
        put: buildOperation({
          tags: ["Admin"],
          summary: "Update AI configuration",
          auth: true,
          body: updateAiConfigSchema,
        }),
      },
      "/api/admin/ai/conversations": {
        get: buildOperation({
          tags: ["Admin"],
          summary: "List AI conversations",
          auth: true,
          query: adminPaginationQuerySchema,
        }),
      },
      "/api/admin/ai/guardrail-logs": {
        get: buildOperation({
          tags: ["Admin"],
          summary: "List AI guardrail logs",
          auth: true,
          query: adminPaginationQuerySchema,
        }),
      },
      "/api/admin/venues": {
        get: buildOperation({
          tags: ["Admin"],
          summary: "List venues",
          auth: true,
          query: adminVenuesQuerySchema,
        }),
      },
      "/api/admin/venues/{id}": {
        patch: buildOperation({
          tags: ["Admin"],
          summary: "Update venue",
          auth: true,
          params: idParamSchema,
          body: updateAdminVenueSchema,
        }),
        delete: buildOperation({
          tags: ["Admin"],
          summary: "Delete venue",
          auth: true,
          params: idParamSchema,
        }),
      },
      "/api/admin/vendor-applications": {
        get: buildOperation({
          tags: ["Admin"],
          summary: "List vendor applications",
          auth: true,
          query: adminVendorApplicationsQuerySchema,
        }),
      },
      "/api/admin/vendor-applications/{id}/review": {
        patch: buildOperation({
          tags: ["Admin"],
          summary: "Review vendor application",
          auth: true,
          params: idParamSchema,
          body: reviewVendorApplicationSchema,
        }),
      },
      "/api/webhooks/midtrans": {
        post: buildOperation({
          tags: ["Webhooks"],
          summary: "Midtrans payment notification webhook",
          body: midtransWebhookSchema,
        }),
      },
      "/api/webhooks/whatsapp": {
        get: buildOperation({
          tags: ["Webhooks"],
          summary: "WhatsApp webhook challenge verification",
        }),
        post: buildOperation({
          tags: ["Webhooks"],
          summary: "WhatsApp incoming message webhook",
        }),
      },
      "/api/whatsapp/token/{token}": {
        get: buildOperation({
          tags: ["WhatsApp"],
          summary: "Get WhatsApp linking token info",
          params: whatsappTokenParamSchema,
        }),
      },
      "/api/whatsapp/link-account": {
        post: buildOperation({
          tags: ["WhatsApp"],
          summary: "Link WhatsApp account",
          auth: true,
          body: linkWhatsAppAccountSchema,
        }),
      },
    },
  };

  return cachedDocument;
}
