import { tool } from "ai";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

const studentStatusSchema = z.enum([
  "lead",
  "matriculado",
  "aulas_teoricas",
  "aulas_praticas",
  "exame",
  "aprovado",
  "reprovado",
  "cancelado",
]);

const cnhCategorySchema = z.enum(["A", "B", "AB", "C", "D", "E", "ACC"]);

export type ConnectAiToolsContext = {
  supabase: SupabaseClient<Database>;
  companyId: string;
  userId: string;
};

export function createConnectAiTools(ctx: ConnectAiToolsContext) {
  const { supabase, companyId, userId } = ctx;

  return {
    getDriveOsOverview: tool({
      description:
        "Retorna um resumo atualizado da autoescola: totais de alunos por status, instrutores ativos, veículos e aulas de hoje.",
      inputSchema: z.object({}),
      execute: async () => {
        const today = new Date();
        const startOfDay = new Date(today);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(today);
        endOfDay.setHours(23, 59, 59, 999);

        const [studentsRes, instructorsRes, vehiclesRes, lessonsRes] = await Promise.all([
          supabase
            .from("students")
            .select("id, status")
            .eq("company_id", companyId),
          supabase
            .from("instructors")
            .select("id, active, full_name")
            .eq("company_id", companyId),
          supabase
            .from("vehicles")
            .select("id, status, plate, model")
            .eq("company_id", companyId),
          supabase
            .from("lessons")
            .select("id, status, starts_at, lesson_type")
            .eq("company_id", companyId)
            .gte("starts_at", startOfDay.toISOString())
            .lte("starts_at", endOfDay.toISOString()),
        ]);

        if (studentsRes.error) return { error: studentsRes.error.message };
        if (instructorsRes.error) return { error: instructorsRes.error.message };
        if (vehiclesRes.error) return { error: vehiclesRes.error.message };
        if (lessonsRes.error) return { error: lessonsRes.error.message };

        const students = studentsRes.data ?? [];
        const byStatus: Record<string, number> = {};
        for (const s of students) {
          byStatus[s.status] = (byStatus[s.status] ?? 0) + 1;
        }

        const instructors = instructorsRes.data ?? [];
        const vehicles = vehiclesRes.data ?? [];
        const lessonsToday = lessonsRes.data ?? [];

        return {
          alunos: {
            total: students.length,
            por_status: byStatus,
          },
          instrutores: {
            total: instructors.length,
            ativos: instructors.filter((i) => i.active).length,
          },
          veiculos: {
            total: vehicles.length,
            disponiveis: vehicles.filter((v) => v.status === "disponivel").length,
          },
          aulas_hoje: {
            total: lessonsToday.length,
            agendadas: lessonsToday.filter((l) => l.status === "agendada").length,
          },
        };
      },
    }),

    listStudents: tool({
      description:
        "Lista alunos da autoescola com busca por nome/CPF e filtro opcional de status. Use para responder quantos alunos existem ou quem está matriculado.",
      inputSchema: z.object({
        search: z.string().optional().describe("Busca por nome ou CPF"),
        status: studentStatusSchema.optional(),
        limit: z.number().min(1).max(50).default(20),
      }),
      execute: async ({ search, status, limit }) => {
        let query = supabase
          .from("students")
          .select("id, full_name, cpf, phone, status, cnh_category, enrollment_date, contract_value")
          .eq("company_id", companyId)
          .order("full_name")
          .limit(limit);

        if (status) query = query.eq("status", status);
        if (search?.trim()) {
          const term = search.trim();
          query = query.or(`full_name.ilike.%${term}%,cpf.ilike.%${term}%`);
        }

        const { data, error } = await query;
        if (error) return { error: error.message };

        return {
          total_retornado: data?.length ?? 0,
          alunos: data ?? [],
        };
      },
    }),

    countStudents: tool({
      description:
        "Conta alunos da autoescola, com filtro opcional por status. Use quando o usuário perguntar quantos alunos tem (total ou por situação).",
      inputSchema: z.object({
        status: studentStatusSchema.optional(),
      }),
      execute: async ({ status }) => {
        let query = supabase
          .from("students")
          .select("id", { count: "exact", head: true })
          .eq("company_id", companyId);

        if (status) query = query.eq("status", status);

        const { count, error } = await query;
        if (error) return { error: error.message };

        return {
          total: count ?? 0,
          status: status ?? "todos",
        };
      },
    }),

    createStudent: tool({
      description:
        "Cadastra um novo aluno no DriveOS. Use quando o usuário pedir para cadastrar/criar aluno. full_name é obrigatório.",
      inputSchema: z.object({
        full_name: z.string().min(2),
        cpf: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        cnh_category: cnhCategorySchema.default("B"),
        status: studentStatusSchema.default("lead"),
        notes: z.string().optional(),
      }),
      execute: async ({ full_name, cpf, phone, email, cnh_category, status, notes }) => {
        const { data, error } = await supabase
          .from("students")
          .insert({
            company_id: companyId,
            created_by: userId,
            full_name: full_name.trim(),
            cpf: cpf?.trim() || null,
            phone: phone?.trim() || null,
            email: email?.trim() || null,
            cnh_category,
            status,
            notes: notes?.trim() || null,
          })
          .select("id, full_name, status, cnh_category")
          .single();

        if (error) return { error: error.message, sucesso: false };

        return {
          sucesso: true,
          mensagem: `Aluno "${data.full_name}" cadastrado com sucesso.`,
          aluno: data,
        };
      },
    }),

    listInstructors: tool({
      description: "Lista instrutores da autoescola.",
      inputSchema: z.object({
        apenas_ativos: z.boolean().default(true),
        limit: z.number().min(1).max(30).default(15),
      }),
      execute: async ({ apenas_ativos, limit }) => {
        let query = supabase
          .from("instructors")
          .select("id, full_name, phone, active, cnh_categories")
          .eq("company_id", companyId)
          .order("full_name")
          .limit(limit);

        if (apenas_ativos) query = query.eq("active", true);

        const { data, error } = await query;
        if (error) return { error: error.message };

        return { instrutores: data ?? [] };
      },
    }),

    listVehicles: tool({
      description: "Lista veículos da frota. Use para saber quais estão disponíveis.",
      inputSchema: z.object({
        apenas_disponiveis: z.boolean().default(false),
        limit: z.number().min(1).max(30).default(15),
      }),
      execute: async ({ apenas_disponiveis, limit }) => {
        let query = supabase
          .from("vehicles")
          .select("id, plate, model, brand, status, cnh_category")
          .eq("company_id", companyId)
          .order("plate")
          .limit(limit);

        if (apenas_disponiveis) query = query.eq("status", "disponivel");

        const { data, error } = await query;
        if (error) return { error: error.message };

        return { veiculos: data ?? [] };
      },
    }),

    listLessons: tool({
      description:
        "Lista aulas agendadas em um período (padrão: hoje). Use para agenda e disponibilidade.",
      inputSchema: z.object({
        from_date: z
          .string()
          .optional()
          .describe("Data inicial ISO (YYYY-MM-DD). Padrão: hoje"),
        to_date: z.string().optional().describe("Data final ISO (YYYY-MM-DD). Padrão: hoje"),
        limit: z.number().min(1).max(50).default(25),
      }),
      execute: async ({ from_date, to_date, limit }) => {
        const now = new Date();
        const from = from_date
          ? new Date(`${from_date}T00:00:00`)
          : new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
        const to = to_date
          ? new Date(`${to_date}T23:59:59`)
          : new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

        const { data, error } = await supabase
          .from("lessons")
          .select(
            "id, starts_at, ends_at, status, lesson_type, student_id, instructor_id, vehicle_id",
          )
          .eq("company_id", companyId)
          .gte("starts_at", from.toISOString())
          .lte("starts_at", to.toISOString())
          .order("starts_at")
          .limit(limit);

        if (error) return { error: error.message };

        return { aulas: data ?? [] };
      },
    }),

    scheduleLesson: tool({
      description:
        "Agenda uma nova aula no sistema. Requer aluno (student_id), horário início/fim ISO e tipo de aula.",
      inputSchema: z.object({
        student_id: z.string().uuid(),
        starts_at: z.string().describe("Início em ISO 8601"),
        ends_at: z.string().describe("Fim em ISO 8601"),
        lesson_type: z.enum(["teorica", "pratica"]).default("pratica"),
        instructor_id: z.string().uuid().optional(),
        vehicle_id: z.string().uuid().optional(),
        notes: z.string().optional(),
      }),
      execute: async ({
        student_id,
        starts_at,
        ends_at,
        lesson_type,
        instructor_id,
        vehicle_id,
        notes,
      }) => {
        if (new Date(ends_at) <= new Date(starts_at)) {
          return { error: "Horário de fim deve ser depois do início.", sucesso: false };
        }

        const { data, error } = await supabase
          .from("lessons")
          .insert({
            company_id: companyId,
            created_by: userId,
            student_id,
            instructor_id: instructor_id ?? null,
            vehicle_id: lesson_type === "pratica" ? (vehicle_id ?? null) : null,
            lesson_type,
            starts_at,
            ends_at,
            status: "agendada",
            notes: notes?.trim() || null,
          })
          .select("id, starts_at, ends_at, lesson_type, status")
          .single();

        if (error) return { error: error.message, sucesso: false };

        return {
          sucesso: true,
          mensagem: "Aula agendada com sucesso.",
          aula: data,
        };
      },
    }),
  };
}
