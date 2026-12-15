import { afterEach, describe, expect, it, spyOn } from "bun:test";
import {
  cache,
  DEFAULT_CACHE_TTL_SECONDS,
  getRedisClient,
  invalidatePublicSpacesCache,
  invalidateVendorCache,
} from "../../apps/backend/src/lib/redis";

describe("Redis singleton & cache wrapper", () => {
  const prevUrl = process.env.UPSTASH_REDIS_REST_URL;
  const prevToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  afterEach(() => {
    if (prevUrl === undefined) delete process.env.UPSTASH_REDIS_REST_URL;
    else process.env.UPSTASH_REDIS_REST_URL = prevUrl;

    if (prevToken === undefined) delete process.env.UPSTASH_REDIS_REST_TOKEN;
    else process.env.UPSTASH_REDIS_REST_TOKEN = prevToken;
  });

  function mockRedisFetch(
    execCommand: (cmd: unknown[]) => unknown,
  ) {
    return spyOn(globalThis, "fetch").mockImplementation((async (
      input: string | URL | Request,
      init?: RequestInit,
    ) => {
      const url = typeof input === "string" ? input : input.toString();
      const body = init?.body ? JSON.parse(String(init.body)) : [];
      const isPipeline = url.endsWith("/pipeline");
      const exec = (rawCmd: unknown[]) =>
        execCommand([String(rawCmd[0]).toUpperCase(), ...rawCmd.slice(1)]);
      const payload = isPipeline
        ? (body as unknown[][]).map((cmd) => ({ result: exec(cmd) }))
        : { result: exec(body as unknown[]) };

      return new Response(JSON.stringify(payload), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as typeof fetch);
  }

  it("fails closed when Upstash credentials are missing", () => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    expect(() => getRedisClient()).toThrow(
      "Missing required environment variable: UPSTASH_REDIS_REST_URL",
    );
  });

  it("builds structured keys and handles get/set/del with aurora prefix", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://mock.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "mock-token";

    const sentCommands: unknown[][] = [];
    const fetchSpy = mockRedisFetch((cmd) => {
      sentCommands.push(cmd);
      if (cmd[0] === "GET") return JSON.stringify({ ok: true });
      if (cmd[0] === "SET") return "OK";
      if (cmd[0] === "DEL") return 1;
      return null;
    });

    const key = cache.key("spaces", "detail", "studio-a");
    expect(key).toBe("spaces:detail:studio-a");

    const val = await cache.get<{ ok: boolean }>(key);
    expect(val).toEqual({ ok: true });

    await cache.set(key, { ok: true });
    const deleted = await cache.del(key);
    expect(deleted).toBe(1);

    const flat = sentCommands.flat();
    expect(flat).toContain("aurora:spaces:detail:studio-a");
    expect(flat).toContain(DEFAULT_CACHE_TTL_SECONDS);

    fetchSpy.mockRestore();
  });

  it("cache.remember returns cached value on hit and fetches on miss", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://mock.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "mock-token";

    let getCount = 0;
    const fetchSpy = mockRedisFetch((cmd) => {
      if (cmd[0] === "GET") {
        getCount += 1;
        return getCount === 1 ? JSON.stringify({ name: "Cached Space" }) : null;
      }
      if (cmd[0] === "SET") return "OK";
      return null;
    });

    let fetcherCalled = 0;
    const hit = await cache.remember("spaces:detail:hit", 180, async () => {
      fetcherCalled += 1;
      return { name: "Fresh Space" };
    });
    expect(hit).toEqual({ name: "Cached Space" });
    expect(fetcherCalled).toBe(0);

    const miss = await cache.remember("spaces:detail:miss", 180, async () => {
      fetcherCalled += 1;
      return { name: "Fresh Space" };
    });
    expect(miss).toEqual({ name: "Fresh Space" });
    expect(fetcherCalled).toBe(1);

    fetchSpy.mockRestore();
  });

  it("delByPrefix scans cursor and deletes matching keys", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://mock.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "mock-token";

    let scanCall = 0;
    const fetchSpy = mockRedisFetch((cmd) => {
      if (cmd[0] === "SCAN") {
        scanCall += 1;
        return scanCall === 1
          ? ["12", ["aurora:spaces:list:a"]]
          : ["0", ["aurora:spaces:list:b"]];
      }
      if (cmd[0] === "DEL") return cmd.length - 1;
      return null;
    });

    const totalDeleted = await cache.delByPrefix("spaces:list:");
    expect(totalDeleted).toBe(2);
    expect(scanCall).toBe(2);

    fetchSpy.mockRestore();
  });

  it("invalidation helpers clear public spaces and vendor keys", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://mock.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "mock-token";

    const deletedKeys: string[] = [];
    const fetchSpy = mockRedisFetch((cmd) => {
      if (cmd[0] === "SCAN") return ["0", []];
      if (cmd[0] === "DEL") {
        deletedKeys.push(...(cmd.slice(1) as string[]));
        return cmd.length - 1;
      }
      return null;
    });

    await invalidatePublicSpacesCache("studio-a");
    expect(deletedKeys).toContain("aurora:spaces:slugs");
    expect(deletedKeys).toContain("aurora:spaces:detail:studio-a");

    await invalidateVendorCache("vendor_1");
    expect(deletedKeys).toContain("aurora:vendor:vendor_1:dashboard");
    expect(deletedKeys).toContain("aurora:vendor:vendor_1:venues");
    expect(deletedKeys).toContain("aurora:vendor:vendor_1:spaces");

    fetchSpy.mockRestore();
  });
});
