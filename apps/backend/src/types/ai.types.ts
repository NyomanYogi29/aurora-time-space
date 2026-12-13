import type { AiReasoningEffort } from "@aurora/types";
import type { ModelMessage, ToolSet } from "ai";

export interface RunAgentTextInput {
  model?: string;
  reasoningEffort?: AiReasoningEffort;
  system: string;
  messages: ModelMessage[];
  tools?: ToolSet;
  maxSteps?: number;
  temperature?: number;
}

export interface ExecutedToolRecord {
  toolName: string;
  input: unknown;
  output: unknown;
}

export interface RunAgentTextResult {
  text: string;
  stepsCount: number;
  executedTools: ExecutedToolRecord[];
}

export type GuardrailCategory =
  | "PROMPT_INJECTION"
  | "OFF_TOPIC"
  | "UNAUTHENTICATED_BOOKING";

export type GuardrailCheckResult =
  | { blocked: false }
  | {
      blocked: true;
      category: GuardrailCategory;
      reason: string;
      replyText: string;
    };
