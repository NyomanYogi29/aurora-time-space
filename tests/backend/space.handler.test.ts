import { describe, expect, it } from "bun:test";
import type {
  ApiSuccessResponse,
  SpaceAvailabilityDto,
  SpaceDetailDto,
  SpaceSummaryDto,
} from "../../packages/types/src";
import { SpaceHandler } from "../../apps/backend/src/handler/space.handler";
import type { ISpaceService } from "../../apps/backend/src/service/ISpaceService";
import type {
  SpaceListResult,
  SpaceSlugSummary,
} from "../../apps/backend/src/types";

type SpaceHandlerContext = Parameters<SpaceHandler["getSpaces"]>[0];

function createFakeService(
  overrides: Partial<ISpaceService> = {},
): ISpaceService {
  return {
    listSpaces: async (): Promise<SpaceListResult> => ({
      items: [],
      pagination: {
        total: 0,
        per_page: 12,
        current_page: 1,
        total_pages: 1,
      },
    }),
    listApprovedSlugs: async (): Promise<SpaceSlugSummary[]> => [],
    getSpaceDetailBySlug: async (): Promise<SpaceDetailDto> => {
      throw new Error("Not implemented");
    },
    getSpaceAvailability: async (): Promise<SpaceAvailabilityDto> => {
      throw new Error("Not implemented");
    },
    ...overrides,
  };
}

function createMockContext(options: {
  query?: Record<string, string>;
  param?: Record<string, string>;
} = {}): SpaceHandlerContext {
  return {
    get: () => undefined,
    req: {
      header: () => undefined,
      query: () => options.query ?? {},
      param: () => options.param ?? {},
      valid: (target: "query" | "param") =>
        target === "param" ? (options.param ?? {}) : (options.query ?? {}),
    },
    json: (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
      }),
  } as unknown as SpaceHandlerContext;
}

describe("SpaceHandler", () => {
  it("returns paginated spaces from getSpaces", async () => {
    const fakeService = createFakeService({
      listSpaces: async () => ({
        items: [
          {
            id: "space-1",
            slug: "aurora-room",
            name: "Aurora Room",
            description: "Meeting room",
            category: "MEETING_ROOM",
            pricePerHour: 100000,
            capacity: 6,
            primaryImage: "https://example.com/img.jpg",
            openTime: "09:00",
            closeTime: "17:00",
            status: "APPROVED",
            avgRating: 5,
            reviewCount: 3,
            venue: {
              id: "venue-1",
              name: "Aurora Hub",
              city: "Jakarta",
              address: "Jl. Sudirman",
              isVerified: true,
            },
          },
        ],
        pagination: {
          total: 1,
          per_page: 12,
          current_page: 1,
          total_pages: 1,
        },
      }),
    });

    const handler = new SpaceHandler(fakeService);
    const res = await handler.getSpaces(
      createMockContext({ query: { page: "1" } }),
    );
    const body = (await res.json()) as ApiSuccessResponse<SpaceSummaryDto[]>;

    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data).toHaveLength(1);
    expect(body.data[0]?.slug).toBe("aurora-room");
    expect(body.meta.pagination?.total).toBe(1);
    expect(typeof body.meta.request_id).toBe("string");
    expect(body.meta.request_id.length).toBeGreaterThan(0);
    expect(typeof body.meta.timestamp).toBe("string");
  });

  it("returns availability from getSpaceAvailability", async () => {
    const fakeService = createFakeService({
      getSpaceAvailability: async (slug, date) => ({
        spaceId: "space-1",
        slug,
        date,
        openTime: "09:00",
        closeTime: "10:00",
        slots: [{ startTime: "09:00", endTime: "10:00", status: "AVAILABLE" }],
      }),
    });

    const handler = new SpaceHandler(fakeService);
    const res = await handler.getSpaceAvailability(
      createMockContext({
        param: { slug: "aurora-room" },
        query: { date: "2026-12-20" },
      }),
    );
    const body = (await res.json()) as ApiSuccessResponse<SpaceAvailabilityDto>;

    expect(res.status).toBe(200);
    expect(body.data.slug).toBe("aurora-room");
    expect(body.data.slots[0]?.status).toBe("AVAILABLE");
  });
});
