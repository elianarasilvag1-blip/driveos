/** ID estável do useChat — não muda entre conversas (evita re-mount e requests extras). */
export const CONNECT_AI_CHAT_ID = "driveos-ia-main";

/** Máximo de passos do modelo por envio do usuário (1 POST = até N chamadas Gemini no servidor). */
export const CONNECT_AI_MAX_STEPS = 4;
