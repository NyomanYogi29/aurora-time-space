import { clientEnv } from "@aurora/env/client";
import type {
  AiChatRequest,
  AiChatResponse,
  AiConversationDto,
} from "@aurora/types";
import { api } from "@/lib/axios";
import { ApiClientError } from "@/lib/errors";

type AiStreamEvent =
  | { type: "delta"; text: string }
  | { type: "done"; data: AiChatResponse }
  | { type: "error"; message: string };

export const aiService = {
  async sendChat(payload: AiChatRequest): Promise<AiChatResponse> {
    const res = await api.post<AiChatResponse>("/api/ai/chat", payload);
    return res.data;
  },

  async sendChatStream(
    payload: AiChatRequest,
    callbacks: {
      onDelta: (text: string) => void;
      onDone: (data: AiChatResponse) => void;
    },
  ): Promise<AiChatResponse | null> {
    const response = await fetch(
      `${clientEnv.NEXT_PUBLIC_API_URL}/api/ai/chat/stream`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify(payload),
      },
    );

    if (!response.ok || !response.body) {
      let errMsg = "Gagal terhubung ke Aura AI.";
      try {
        const json = (await response.json()) as { message?: string };
        if (json?.message) errMsg = json.message;
      } catch {
        // ignore JSON parse error
      }
      throw new ApiClientError(errMsg, response.status);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let finalData: AiChatResponse | null = null;

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const frames = buffer.split("\n\n");
      buffer = frames.pop() ?? "";

      for (const frame of frames) {
        const dataLines = frame
          .split("\n")
          .filter((line) => line.startsWith("data:"))
          .map((line) => line.slice(5).trim());

        if (dataLines.length === 0) continue;

        const rawJson = dataLines.join("\n");
        try {
          const parsed = JSON.parse(rawJson) as AiStreamEvent;
          if (parsed.type === "delta") {
            callbacks.onDelta(parsed.text);
          } else if (parsed.type === "done") {
            finalData = parsed.data;
            callbacks.onDone(parsed.data);
          } else if (parsed.type === "error") {
            throw new ApiClientError(parsed.message);
          }
        } catch (err) {
          if (err instanceof ApiClientError) throw err;
        }
      }
    }

    return finalData;
  },

  async getConversations(): Promise<AiConversationDto[]> {
    const res = await api.get<AiConversationDto[]>("/api/ai/conversations");
    return res.data;
  },

  async getConversationDetail(id: string): Promise<AiConversationDto> {
    const res = await api.get<AiConversationDto>(
      `/api/ai/conversations/${encodeURIComponent(id)}`,
    );
    return res.data;
  },

  async deleteConversation(id: string): Promise<{ deleted: boolean }> {
    const res = await api.delete<{ deleted: boolean }>(
      `/api/ai/conversations/${encodeURIComponent(id)}`,
    );
    return res.data;
  },
};
