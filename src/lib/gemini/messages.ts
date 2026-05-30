import type { Content, Part } from "@google/genai";
import type { UIMessage } from "ai";

function textFromUiMessage(message: UIMessage): string {
  return message.parts
    .filter((part): part is { type: "text"; text: string } => part.type === "text")
    .map((part) => part.text)
    .join("")
    .trim();
}

/**
 * Converte mensagens do useChat (AI SDK UI) para o formato `contents` do Gemini.
 */
export function uiMessagesToGeminiContents(messages: UIMessage[]): Content[] {
  const contents: Content[] = [];

  for (const message of messages) {
    const text = textFromUiMessage(message);
    if (!text) continue;

    if (message.role === "user") {
      contents.push({
        role: "user",
        parts: [{ text } satisfies Part],
      });
      continue;
    }

    if (message.role === "assistant") {
      contents.push({
        role: "model",
        parts: [{ text } satisfies Part],
      });
      continue;
    }

    // system: Gemini usa systemInstruction separado; incluímos como contexto do usuário se vier no histórico
    if (message.role === "system") {
      contents.push({
        role: "user",
        parts: [{ text: `[Instrução do sistema]\n${text}` } satisfies Part],
      });
    }
  }

  return contents;
}

export type ChatMessageInput = {
  role: "user" | "assistant" | "system";
  content: string;
};

/**
 * Formato simples usado pelo componente GeminiChat (sem AI SDK).
 */
export function simpleMessagesToGeminiContents(messages: ChatMessageInput[]): Content[] {
  const contents: Content[] = [];

  for (const message of messages) {
    const text = message.content.trim();
    if (!text) continue;

    if (message.role === "user") {
      contents.push({ role: "user", parts: [{ text }] });
      continue;
    }

    if (message.role === "assistant") {
      contents.push({ role: "model", parts: [{ text }] });
      continue;
    }

    contents.push({
      role: "user",
      parts: [{ text: `[Instrução do sistema]\n${text}` }],
    });
  }

  return contents;
}
