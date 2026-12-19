import {
  createLogger,
  getLogContext,
  runWithLogContext,
  updateLogContext,
  type LogContext,
  type Logger,
} from "@aurora/logger";

export const logger: Logger = createLogger({
  service: "@aurora/backend",
});

export type { LogContext, Logger };
export { getLogContext, runWithLogContext, updateLogContext };
