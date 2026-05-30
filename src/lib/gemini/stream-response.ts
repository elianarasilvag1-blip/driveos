import { generateId } from "@ai-sdk/provider-utils";
import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  type UIMessage,
} from "ai";
import type { Content } from "@google/genai";
import { streamGeminiReply } from "@/lib/gemini/chat";

export type GeminiStreamResponseOptions = {
  contents: Content[];
  systemInstruction?: string;
  originalMessages?: UIMessage[];
};

/**
 * Converte o stream do SDK `@google/genai` para o protocolo SSE do AI SDK (`useChat` / `DefaultChatTransport`).
 */
export function createGeminiUIMessageStreamResponse(options: GeminiStreamResponseOptions): Response {
  const { contents, systemInstruction, originalMessages } = options;

  const stream = createUIMessageStream({
    originalMessages,
    execute: async ({ writer }) => {
      const textPartId = generateId();
      const messageId = generateId();

      writer.write({ type: "start", messageId });

      writer.write({
        type: "start-step",
      });

      writer.write({
        type: "text-start",
        id: textPartId,
      });

      const geminiStream = await streamGeminiReply({ contents, systemInstruction });

      for await (const chunk of geminiStream) {
        const delta = chunk.text ?? "";
        if (!delta) continue;

        writer.write({
          type: "text-delta",
          id: textPartId,
          delta,
        });
      }

      writer.write({
        type: "text-end",
        id: textPartId,
      });

      writer.write({
        type: "finish-step",
      });

      writer.write({
        type: "finish",
        finishReason: "stop",
      });
    },
    onError: (error) => {
      if (error instanceof Error) return error.message;
      return "Erro ao gerar resposta com Gemini.";
    },
  });

  return createUIMessageStreamResponse({ stream });
}
