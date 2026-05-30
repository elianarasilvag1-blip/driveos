import { createFileRoute } from "@tanstack/react-router";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { convertToModelMessages, stepCountIs, streamText, type UIMessage } from "ai";
import { GeminiChatError } from "@/lib/gemini/chat";
import {
  GEMINI_DEFAULT_SYSTEM_INSTRUCTION,
  GEMINI_MODEL,
  GeminiConfigError,
  getGoogleApiKey,
} from "@/lib/gemini/config";
import { CONNECT_AI_MAX_STEPS } from "@/lib/connect-ai/chat-instance";
import { createConnectAiTools } from "@/lib/connect-ai/tools";
import { getAuthenticatedSupabaseUser } from "@/lib/supabase-server-auth";

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export const Route = createFileRoute("/api/connectai")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          // Uma requisição HTTP por envio do usuário; passos de ferramentas ficam no mesmo stream.
          const authResult = await getAuthenticatedSupabaseUser(request);

          if ("error" in authResult) {
            if (authResult.error === "missing_token") {
              return jsonError(
                "Sessão não enviada. Faça login novamente e tente outra vez.",
                401,
              );
            }

            return jsonError(
              "Sessão expirada ou inválida. Atualize a página e faça login novamente.",
              401,
            );
          }

          const { supabase, user } = authResult;

          const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("company_id, full_name")
            .eq("id", user.id)
            .single();

          if (profileError || !profile?.company_id) {
            return jsonError(
              "Perfil da empresa não encontrado. Complete o cadastro no DriveOS.",
              400,
            );
          }

          const body = (await request.json()) as { messages: UIMessage[] };
          const messages = body.messages ?? [];

          if (!Array.isArray(messages) || messages.length === 0) {
            return jsonError("O campo messages é obrigatório.", 400);
          }

          const systemInstruction = `${GEMINI_DEFAULT_SYSTEM_INSTRUCTION}

Contexto da sessão (DriveOS IA):
- Nome do usuário: ${profile.full_name ?? "Usuário"}
- company_id: ${profile.company_id}
- Modelo: ${GEMINI_MODEL}

Ferramentas disponíveis: getDriveOsOverview, countStudents, listStudents, createStudent, listInstructors, listVehicles, listLessons, scheduleLesson.

Multimodal: o usuário pode anexar imagens (fotos) e documentos PDF/TXT — analise os anexos da mensagem antes de responder.`;

          const google = createGoogleGenerativeAI({
            apiKey: getGoogleApiKey(),
          });

          const tools = createConnectAiTools({
            supabase,
            companyId: profile.company_id,
            userId: user.id,
          });

          const result = streamText({
            model: google(GEMINI_MODEL),
            system: systemInstruction,
            tools,
            stopWhen: stepCountIs(CONNECT_AI_MAX_STEPS),
            messages: await convertToModelMessages(messages),
          });

          return result.toUIMessageStreamResponse({
            originalMessages: messages,
          });
        } catch (error) {
          if (error instanceof GeminiConfigError) {
            return jsonError(error.message, 500);
          }

          if (error instanceof GeminiChatError) {
            return jsonError(error.message, error.status);
          }

          console.error("[/api/connectai]", error);

          return jsonError(
            error instanceof Error ? error.message : "Falha na DriveOS IA.",
            500,
          );
        }
      },
    },
  },
});
