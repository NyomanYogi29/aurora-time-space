import { env } from "@aurora/env";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateText, stepCountIs, streamText } from "ai";
import { ApiError } from "../../lib/errors";
import type {
  ExecutedToolRecord,
  RunAgentTextInput,
  RunAgentTextResult,
} from "../../types";

const DEFAULT_MAX_STEPS = 4;

let cachedProvider: ReturnType<typeof createOpenRouter> | null = null;

export function getOpenRouterProvider() {
  if (!env.OPENROUTER_API_KEY) {
    throw new ApiError(
      503,
      "OPENROUTER_API_KEY belum dikonfigurasi",
      "AI_NOT_CONFIGURED",
    );
  }

  if (!cachedProvider) {
    cachedProvider = createOpenRouter({
      apiKey: env.OPENROUTER_API_KEY,
      headers: {
        "HTTP-Referer": env.OPENROUTER_SITE_URL,
        "X-Title": env.OPENROUTER_APP_NAME,
      },
    });
  }

  return cachedProvider;
}

export const openRouterClient = {
  async runAgentText(input: RunAgentTextInput): Promise<RunAgentTextResult> {
    const openrouter = getOpenRouterProvider();
    const modelId = input.model?.trim() || env.OPENROUTER_MODEL;
    const reasoningEffort = input.reasoningEffort ?? "low";
    const maxSteps = input.maxSteps ?? DEFAULT_MAX_STEPS;
    const hasTools = Boolean(input.tools && Object.keys(input.tools).length > 0);

    const result = await generateText({
      model: openrouter(modelId, {
        reasoning: {
          effort: reasoningEffort,
          exclude: true,
        },
      }),
      system: input.system,
      messages: input.messages,
      ...(hasTools ? { tools: input.tools, toolChoice: "auto" as const } : {}),
      stopWhen: stepCountIs(maxSteps),
      temperature: input.temperature ?? 0.2,
    });

    const executedTools: ExecutedToolRecord[] = [];
    for (const step of result.steps) {
      for (const toolResult of step.toolResults) {
        executedTools.push({
          toolName: toolResult.toolName,
          input: toolResult.input,
          output: toolResult.output,
        });
      }
    }

    return {
      text: result.text,
      stepsCount: result.steps.length,
      executedTools,
    };
  },

  streamAgentText(input: RunAgentTextInput) {
    const openrouter = getOpenRouterProvider();
    const modelId = input.model?.trim() || env.OPENROUTER_MODEL;
    const reasoningEffort = input.reasoningEffort ?? "low";
    const maxSteps = input.maxSteps ?? DEFAULT_MAX_STEPS;
    const hasTools = Boolean(input.tools && Object.keys(input.tools).length > 0);

    return streamText({
      model: openrouter(modelId, {
        reasoning: {
          effort: reasoningEffort,
          exclude: true,
        },
      }),
      system: input.system,
      messages: input.messages,
      ...(hasTools ? { tools: input.tools, toolChoice: "auto" as const } : {}),
      stopWhen: stepCountIs(maxSteps),
      temperature: input.temperature ?? 0.2,
    });
  },
};
