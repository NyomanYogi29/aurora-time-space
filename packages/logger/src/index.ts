import { getEnvOrDefault, isProduction } from "@aurora/env";
import pino, {
  type DestinationStream,
  type Logger,
  type LoggerOptions,
} from "pino";
import {
  getLogContext,
  runWithLogContext,
  updateLogContext,
  type LogContext,
} from "./context";

export type { LogContext, Logger };
export { getLogContext, runWithLogContext, updateLogContext };

export const DEFAULT_REDACT_PATHS = [
  "req.headers.authorization",
  "req.headers.cookie",
  "headers.authorization",
  "headers.cookie",
  "authorization",
  "cookie",
  "password",
  "token",
  "secret",
  "apiKey",
  "serverKey",
  "*.password",
  "*.token",
  "*.secret",
  "*.apiKey",
  "*.serverKey",
];

export interface CreateLoggerOptions {
  service?: string;
  level?: string;
  redact?: string[];
  pretty?: boolean;
  destination?: DestinationStream;
  base?: Record<string, unknown>;
}

function createPrettyStream(): DestinationStream | undefined {
  try {
    const pinoPretty = require("pino-pretty") as (
      options: Record<string, unknown>,
    ) => DestinationStream;
    return pinoPretty({
      colorize: true,
      translateTime: "SYS:standard",
      ignore: "pid,hostname",
      singleLine: false,
    });
  } catch {
    return undefined;
  }
}

/**
 * Creates a Bun-focused structured JSON logger backed by Pino and AsyncLocalStorage.
 */
export function createLogger(options: CreateLoggerOptions = {}): Logger {
  const prod = isProduction();
  const level =
    options.level ?? getEnvOrDefault("LOG_LEVEL", prod ? "info" : "debug");
  const service =
    options.service ?? getEnvOrDefault("SERVICE_NAME", "@aurora/app");
  const usePretty = options.pretty ?? !prod;

  const pinoOptions: LoggerOptions = {
    level,
    base: {
      service,
      env: getEnvOrDefault("NODE_ENV", "development"),
      ...options.base,
    },
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: {
      paths: options.redact ?? DEFAULT_REDACT_PATHS,
      censor: "[REDACTED]",
    },
    formatters: {
      level(label) {
        return { level: label };
      },
    },
    mixin() {
      const ctx = getLogContext();
      return ctx ? { ...ctx } : {};
    },
  };

  if (options.destination) {
    return pino(pinoOptions, options.destination);
  }

  if (usePretty) {
    const prettyStream = createPrettyStream();
    if (prettyStream) {
      return pino(pinoOptions, prettyStream);
    }
  }

  return pino(pinoOptions);
}

export const logger: Logger = createLogger();
