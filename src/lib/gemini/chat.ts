import type { Content } from "@google/genai";
import {
  GEMINI_DEFAULT_SYSTEM_INSTRUCTION,
  GEMINI_MODEL,
  GeminiConfigError,
} from "@/lib/gemini/config";
import { getGeminiClient } from "@/lib/gemini/client";

export type StreamGeminiOptions = {
  contents: Content[];
  systemInstruction?: string;
};

export class GeminiChatError extends Error {
  readonly status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "GeminiChatError";
    this.status = status;
  }
}

function mapGeminiError(error: unknown): GeminiChatError {
  if (error instanceof GeminiConfigError) {
    return new GeminiChatError(error.message, 500);
  }

  if (error instanceof Error) {
    const lower = error.message.toLowerCase();

    if (lower.includes("api key") || lower.includes("unauthorized") || lower.includes("401")) {
      return new GeminiChatError("Chave da API Google inválida ou ausente.", 401);
    }

    if (lower.includes("quota") || lower.includes("rate") || lower.includes("429")) {
      return new GeminiChatError("Limite de uso da API Gemini atingido. Tente novamente em instantes.", 429);
    }

    if (lower.includes("safety") || lower.includes("blocked")) {
      return new GeminiChatError("A resposta foi bloqueada pelas políticas de segurança do modelo.", 400);
    }

    return new GeminiChatError(error.message, 500);
  }

  return new GeminiChatError("Erro desconhecido ao comunicar com o Gemini.", 500);
}

/**
 * Envia mensagens ao Gemini e retorna o stream oficial (`generateContentStream`).
 */
export async function streamGeminiReply(options: StreamGeminiOptions) {
  const { contents, systemInstruction = GEMINI_DEFAULT_SYSTEM_INSTRUCTION } = options;

  if (contents.length === 0) {
    throw new GeminiChatError("Nenhuma mensagem válida para enviar ao Gemini.", 400);
  }

  try {
    const ai = getGeminiClient();

    return await ai.models.generateContentStream({
      model: GEMINI_MODEL,
      contents,
      config: {
        systemInstruction,
      },
    });
  } catch (error) {
    throw mapGeminiError(error);
  }
}

/**
 * Resposta completa (sem streaming) — útil para testes.
 */
export async function generateGeminiReply(options: StreamGeminiOptions): Promise<string> {
  const stream = await streamGeminiReply(options);
  let fullText = "";

  for await (const chunk of stream) {
    if (chunk.text) {
      fullText += chunk.text;
    }
  }

  return fullText.trim();
}
