/**
 * ROTA NEXT.JS APP ROUTER — referência para projetos Next.js
 *
 * Este repositório usa TanStack Start (Vite). A rota ativa em runtime é:
 *   src/routes/api/chat.ts  →  POST /api/chat
 *
 * Se você migrar para Next.js, copie este arquivo para app/api/chat/route.ts
 * e remova src/routes/api/chat.ts.
 */
import type { UIMessage } from "ai";
import { GeminiChatError } from "@/lib/gemini/chat";
import { GeminiConfigError } from "@/lib/gemini/config";
import { uiMessagesToGeminiContents } from "@/lib/gemini/messages";
import { createGeminiUIMessageStreamResponse } from "@/lib/gemini/stream-response";

export const runtime = "nodejs";

type ChatRequestBody = {
  messages?: UIMessage[];
  systemInstruction?: string;
};

export async function POST(request: Request) {
  try {
    let body: ChatRequestBody;

    try {
      body = (await request.json()) as ChatRequestBody;
    } catch {
      return Response.json(
        { error: "Corpo da requisição inválido. Envie JSON com { messages: [...] }." },
        { status: 400 },
      );
    }

    const messages = body.messages ?? [];

    if (!Array.isArray(messages) || messages.length === 0) {
      return Response.json(
        { error: "O campo messages é obrigatório e deve conter ao menos uma mensagem." },
        { status: 400 },
      );
    }

    const contents = uiMessagesToGeminiContents(messages);

    if (contents.length === 0) {
      return Response.json(
        { error: "Nenhuma mensagem com texto válido foi encontrada." },
        { status: 400 },
      );
    }

    return createGeminiUIMessageStreamResponse({
      contents,
      systemInstruction: body.systemInstruction,
      originalMessages: messages,
    });
  } catch (error) {
    if (error instanceof GeminiConfigError) {
      return Response.json({ error: error.message }, { status: 500 });
    }

    if (error instanceof GeminiChatError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    console.error("[app/api/chat]", error);

    return Response.json(
      {
        error: "Falha ao processar o chat com Gemini.",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
