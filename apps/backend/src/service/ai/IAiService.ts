import type { AiService } from "./ai.service";

/**
 * Contract for AI chat, streaming, and conversation management.
 */
export type IAiService = {
  [K in keyof AiService]: AiService[K];
};
