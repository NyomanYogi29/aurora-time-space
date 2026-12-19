import { AsyncLocalStorage } from "node:async_hooks";

export interface LogContext {
  request_id?: string;
  user_id?: string;
  method?: string;
  path?: string;
  [key: string]: unknown;
}

const logContextStorage = new AsyncLocalStorage<LogContext>();

export function getLogContext(): LogContext | undefined {
  return logContextStorage.getStore();
}

export function runWithLogContext<T>(context: LogContext, fn: () => T): T {
  const current = logContextStorage.getStore();
  const merged: LogContext = current ? { ...current, ...context } : { ...context };
  return logContextStorage.run(merged, fn);
}

export function updateLogContext(patch: Partial<LogContext>): void {
  const current = logContextStorage.getStore();
  if (current) {
    Object.assign(current, patch);
  }
}
