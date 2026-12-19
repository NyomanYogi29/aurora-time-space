import { describe, expect, it } from "bun:test";
import { Writable } from "node:stream";
import {
  createLogger,
  runWithLogContext,
  updateLogContext,
} from "../../packages/logger/src";

function captureJsonLogs() {
  const lines: Record<string, unknown>[] = [];
  const destination = new Writable({
    write(chunk, _encoding, callback) {
      const text = chunk.toString("utf8").trim();
      for (const line of text.split("\n")) {
        if (line) lines.push(JSON.parse(line) as Record<string, unknown>);
      }
      callback();
    },
  });
  return { destination, lines };
}

describe("@aurora/logger", () => {
  it("writes structured JSON logs with service, ISO timestamp, and AsyncLocalStorage context", () => {
    const { destination, lines } = captureJsonLogs();
    const log = createLogger({
      service: "@aurora/test",
      level: "info",
      pretty: false,
      destination,
    });

    runWithLogContext({ request_id: "req-123", method: "GET" }, () => {
      updateLogContext({ user_id: "user-456" });
      log.info({ action: "test_event" }, "hello logger");
    });

    expect(lines).toHaveLength(1);
    const entry = lines[0];
    expect(entry?.service).toBe("@aurora/test");
    expect(entry?.level).toBe("info");
    expect(entry?.request_id).toBe("req-123");
    expect(entry?.user_id).toBe("user-456");
    expect(entry?.method).toBe("GET");
    expect(entry?.action).toBe("test_event");
    expect(entry?.msg).toBe("hello logger");
    expect(typeof entry?.time).toBe("string");
  });

  it("redacts sensitive fields", () => {
    const { destination, lines } = captureJsonLogs();
    const log = createLogger({
      service: "@aurora/test",
      level: "info",
      pretty: false,
      destination,
    });

    log.info(
      { password: "secret-password", authorization: "Bearer abc" },
      "sensitive log",
    );

    expect(lines).toHaveLength(1);
    expect(lines[0]?.password).toBe("[REDACTED]");
    expect(lines[0]?.authorization).toBe("[REDACTED]");
  });
});
