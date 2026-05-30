import type { UIMessage } from "ai";

const STORAGE_PREFIX = "driveos-ai-history";
const MAX_CONVERSATIONS = 40;

export type StoredConversation = {
  id: string;
  title: string;
  updatedAt: string;
  messages: UIMessage[];
};

function storageKey(userId: string) {
  return `${STORAGE_PREFIX}:${userId}`;
}

function messagePreviewText(message: UIMessage): string {
  return message.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join(" ")
    .trim();
}

/** Reduz tamanho no localStorage — anexos viram linha de texto descritiva. */
export function sanitizeMessagesForStorage(messages: UIMessage[]): UIMessage[] {
  return messages.map((message) => ({
    ...message,
    parts: message.parts.flatMap((part) => {
      if (part.type === "text") {
        return [part];
      }
      if (part.type === "file") {
        const label = part.filename ?? part.mediaType ?? "arquivo";
        return [{ type: "text" as const, text: `[Anexo: ${label}]` }];
      }
      return [];
    }),
  }));
}

export function getConversationTitle(messages: UIMessage[]): string {
  const firstUser = messages.find((m) => m.role === "user");
  const text = firstUser ? messagePreviewText(firstUser) : "";
  if (!text) return "Nova conversa";
  return text.length > 56 ? `${text.slice(0, 56)}…` : text;
}

export function loadConversations(userId: string): StoredConversation[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return [];

    const parsed = JSON.parse(raw) as StoredConversation[];
    if (!Array.isArray(parsed)) return [];

    return parsed.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  } catch {
    return [];
  }
}

export function saveConversation(
  userId: string,
  conversationId: string,
  messages: UIMessage[],
): StoredConversation | null {
  if (typeof window === "undefined" || messages.length === 0) return null;

  const sanitized = sanitizeMessagesForStorage(messages);
  const title = getConversationTitle(sanitized);
  const updatedAt = new Date().toISOString();

  const entry: StoredConversation = {
    id: conversationId,
    title,
    updatedAt,
    messages: sanitized,
  };

  const list = loadConversations(userId).filter((c) => c.id !== conversationId);
  list.unshift(entry);

  const trimmed = list.slice(0, MAX_CONVERSATIONS);

  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(trimmed));
  } catch {
    // quota — remove oldest until fits
    while (trimmed.length > 1) {
      trimmed.pop();
      try {
        localStorage.setItem(storageKey(userId), JSON.stringify(trimmed));
        break;
      } catch {
        continue;
      }
    }
  }

  return entry;
}

export function deleteConversation(userId: string, conversationId: string) {
  if (typeof window === "undefined") return;

  const list = loadConversations(userId).filter((c) => c.id !== conversationId);
  localStorage.setItem(storageKey(userId), JSON.stringify(list));
}

export function formatConversationDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const sameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (sameDay) {
    return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }

  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
