export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      companies: {
        Row: {
          address: string | null
          cnpj: string | null
          created_at: string
          email: string | null
          id: string
          logo_url: string | null
          name: string
          onboarding_completed: boolean
          plan: Database["public"]["Enums"]["plan_type"]
          tour_completed: boolean
          trial_ends_at: string
          updated_at: string
          whatsapp: string | null
        }
        Insert: {
          address?: string | null
          cnpj?: string | null
          created_at?: string
          email?: string | null
          id?: string
          logo_url?: string | null
          name: string
          onboarding_completed?: boolean
          plan?: Database["public"]["Enums"]["plan_type"]
          tour_completed?: boolean
          trial_ends_at?: string
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          cnpj?: string | null
          created_at?: string
          email?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          onboarding_completed?: boolean
          plan?: Database["public"]["Enums"]["plan_type"]
          tour_completed?: boolean
          trial_ends_at?: string
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      contract_counters: {
        Row: {
          company_id: string
          next_number: number
        }
        Insert: {
          company_id: string
          next_number?: number
        }
        Update: {
          company_id?: string
          next_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "contract_counters_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_templates: {
        Row: {
          active: boolean
          base_body_md: string
          company_id: string
          created_at: string
          created_by: string | null
          fixed_rules_md: string
          footer_md: string
          header_logo_url: string | null
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          base_body_md?: string
          company_id: string
          created_at?: string
          created_by?: string | null
          fixed_rules_md?: string
          footer_md?: string
          header_logo_url?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          base_body_md?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          fixed_rules_md?: string
          footer_md?: string
          header_logo_url?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_templates_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      contracts: {
        Row: {
          company_id: string
          contract_number: number
          created_at: string
          created_by: string | null
          finalized_at: string | null
          generated_md: string
          id: string
          input_free_text: string
          pdf_path: string | null
          pdf_url: string | null
          status: Database["public"]["Enums"]["contract_status"]
          student_id: string
          template_id: string | null
          updated_at: string
        }
        Insert: {
          company_id: string
          contract_number: number
          created_at?: string
          created_by?: string | null
          finalized_at?: string | null
          generated_md?: string
          id?: string
          input_free_text?: string
          pdf_path?: string | null
          pdf_url?: string | null
          status?: Database["public"]["Enums"]["contract_status"]
          student_id: string
          template_id?: string | null
          updated_at?: string
        }
        Update: {
          company_id?: string
          contract_number?: number
          created_at?: string
          created_by?: string | null
          finalized_at?: string | null
          generated_md?: string
          id?: string
          input_free_text?: string
          pdf_path?: string | null
          pdf_url?: string | null
          status?: Database["public"]["Enums"]["contract_status"]
          student_id?: string
          template_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contracts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "contract_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_locations: {
        Row: {
          active: boolean
          address: string | null
          company_id: string
          created_at: string
          id: string
          name: string
          notes: string | null
          phone: string | null
          type: Database["public"]["Enums"]["exam_location_type"]
          updated_at: string
        }
        Insert: {
          active?: boolean
          address?: string | null
          company_id: string
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
          type: Database["public"]["Enums"]["exam_location_type"]
          updated_at?: string
        }
        Update: {
          active?: boolean
          address?: string | null
          company_id?: string
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
          type?: Database["public"]["Enums"]["exam_location_type"]
          updated_at?: string
        }
        Relationships: []
      }
      instructors: {
        Row: {
          active: boolean
          cnh_categories: Database["public"]["Enums"]["cnh_category"][]
          color: string
          company_id: string
          created_at: string
          email: string | null
          full_name: string
          id: string
          notes: string | null
          phone: string | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          cnh_categories?: Database["public"]["Enums"]["cnh_category"][]
          color?: string
          company_id: string
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          cnh_categories?: Database["public"]["Enums"]["cnh_category"][]
          color?: string
          company_id?: string
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "instructors_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          ends_at: string
          id: string
          instructor_id: string | null
          km_end: number | null
          km_start: number | null
          lesson_type: Database["public"]["Enums"]["lesson_type"]
          notes: string | null
          starts_at: string
          status: Database["public"]["Enums"]["lesson_status"]
          student_id: string
          updated_at: string
          vehicle_id: string | null
        }
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          ends_at: string
          id?: string
          instructor_id?: string | null
          km_end?: number | null
          km_start?: number | null
          lesson_type?: Database["public"]["Enums"]["lesson_type"]
          notes?: string | null
          starts_at: string
          status?: Database["public"]["Enums"]["lesson_status"]
          student_id: string
          updated_at?: string
          vehicle_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          ends_at?: string
          id?: string
          instructor_id?: string | null
          km_end?: number | null
          km_start?: number | null
          lesson_type?: Database["public"]["Enums"]["lesson_type"]
          notes?: string | null
          starts_at?: string
          status?: Database["public"]["Enums"]["lesson_status"]
          student_id?: string
          updated_at?: string
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lessons_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lessons_instructor_id_fkey"
            columns: ["instructor_id"]
            isOneToOne: false
            referencedRelation: "instructors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lessons_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lessons_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_categories: {
        Row: {
          color: string
          company_id: string
          created_at: string
          id: string
          name: string
          type: Database["public"]["Enums"]["transaction_type"]
        }
        Insert: {
          color?: string
          company_id: string
          created_at?: string
          id?: string
          name: string
          type: Database["public"]["Enums"]["transaction_type"]
        }
        Update: {
          color?: string
          company_id?: string
          created_at?: string
          id?: string
          name?: string
          type?: Database["public"]["Enums"]["transaction_type"]
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          company_id: string
          created_at: string
          full_name: string
          id: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          company_id: string
          created_at?: string
          full_name: string
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          company_id?: string
          created_at?: string
          full_name?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      student_exams: {
        Row: {
          attempt_number: number
          company_id: string
          completed_at: string | null
          cost: number | null
          created_at: string
          created_by: string | null
          exam_type: Database["public"]["Enums"]["exam_type"]
          examiner_name: string | null
          id: string
          instructor_id: string | null
          location_id: string | null
          location_name: string | null
          notes: string | null
          result: Database["public"]["Enums"]["exam_result"]
          scheduled_at: string
          score: number | null
          student_id: string
          updated_at: string
          vehicle_id: string | null
        }
        Insert: {
          attempt_number?: number
          company_id: string
          completed_at?: string | null
          cost?: number | null
          created_at?: string
          created_by?: string | null
          exam_type: Database["public"]["Enums"]["exam_type"]
          examiner_name?: string | null
          id?: string
          instructor_id?: string | null
          location_id?: string | null
          location_name?: string | null
          notes?: string | null
          result?: Database["public"]["Enums"]["exam_result"]
          scheduled_at: string
          score?: number | null
          student_id: string
          updated_at?: string
          vehicle_id?: string | null
        }
        Update: {
          attempt_number?: number
          company_id?: string
          completed_at?: string | null
          cost?: number | null
          created_at?: string
          created_by?: string | null
          exam_type?: Database["public"]["Enums"]["exam_type"]
          examiner_name?: string | null
          id?: string
          instructor_id?: string | null
          location_id?: string | null
          location_name?: string | null
          notes?: string | null
          result?: Database["public"]["Enums"]["exam_result"]
          scheduled_at?: string
          score?: number | null
          student_id?: string
          updated_at?: string
          vehicle_id?: string | null
        }
        Relationships: []
      }
      students: {
        Row: {
          address: string | null
          avatar_url: string | null
          birth_date: string | null
          city: string | null
          cnh_category: Database["public"]["Enums"]["cnh_category"]
          company_id: string
          contract_value: number | null
          cpf: string | null
          created_at: string
          created_by: string | null
          email: string | null
          enrollment_date: string | null
          full_name: string
          id: string
          notes: string | null
          phone: string | null
          rg: string | null
          state: string | null
          status: Database["public"]["Enums"]["student_status"]
          updated_at: string
          zip_code: string | null
        }
        Insert: {
          address?: string | null
          avatar_url?: string | null
          birth_date?: string | null
          city?: string | null
          cnh_category?: Database["public"]["Enums"]["cnh_category"]
          company_id: string
          contract_value?: number | null
          cpf?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          enrollment_date?: string | null
          full_name: string
          id?: string
          notes?: string | null
          phone?: string | null
          rg?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["student_status"]
          updated_at?: string
          zip_code?: string | null
        }
        Update: {
          address?: string | null
          avatar_url?: string | null
          birth_date?: string | null
          city?: string | null
          cnh_category?: Database["public"]["Enums"]["cnh_category"]
          company_id?: string
          contract_value?: number | null
          cpf?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          enrollment_date?: string | null
          full_name?: string
          id?: string
          notes?: string | null
          phone?: string | null
          rg?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["student_status"]
          updated_at?: string
          zip_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "students_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number
          attachment_url: string | null
          category_id: string | null
          company_id: string
          created_at: string
          created_by: string | null
          description: string
          due_date: string
          id: string
          notes: string | null
          paid_at: string | null
          payment_method: Database["public"]["Enums"]["payment_method"] | null
          status: Database["public"]["Enums"]["transaction_status"]
          student_id: string | null
          type: Database["public"]["Enums"]["transaction_type"]
          updated_at: string
        }
        Insert: {
          amount: number
          attachment_url?: string | null
          category_id?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          description: string
          due_date: string
          id?: string
          notes?: string | null
          paid_at?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
          status?: Database["public"]["Enums"]["transaction_status"]
          student_id?: string | null
          type: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
        }
        Update: {
          amount?: number
          attachment_url?: string | null
          category_id?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          description?: string
          due_date?: string
          id?: string
          notes?: string | null
          paid_at?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
          status?: Database["public"]["Enums"]["transaction_status"]
          student_id?: string | null
          type?: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "payment_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          company_id: string
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          brand: string | null
          cnh_category: Database["public"]["Enums"]["cnh_category"]
          color: string
          company_id: string
          created_at: string
          current_km: number
          fuel_type: string | null
          id: string
          model: string
          notes: string | null
          plate: string
          status: Database["public"]["Enums"]["vehicle_status"]
          updated_at: string
          year: number | null
        }
        Insert: {
          brand?: string | null
          cnh_category?: Database["public"]["Enums"]["cnh_category"]
          color?: string
          company_id: string
          created_at?: string
          current_km?: number
          fuel_type?: string | null
          id?: string
          model: string
          notes?: string | null
          plate: string
          status?: Database["public"]["Enums"]["vehicle_status"]
          updated_at?: string
          year?: number | null
        }
        Update: {
          brand?: string | null
          cnh_category?: Database["public"]["Enums"]["cnh_category"]
          color?: string
          company_id?: string
          created_at?: string
          current_km?: number
          fuel_type?: string | null
          id?: string
          model?: string
          notes?: string | null
          plate?: string
          status?: Database["public"]["Enums"]["vehicle_status"]
          updated_at?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      allocate_contract_number: { Args: { p_company_id: string }; Returns: number }
      current_company_id: { Args: never; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "secretaria" | "instrutor" | "financeiro" | "aluno"
      cnh_category: "A" | "B" | "AB" | "C" | "D" | "E" | "ACC"
      contract_status: "draft" | "final" | "void"
      exam_location_type: "medico" | "psicotecnico" | "teorica" | "pratica"
      exam_result:
        | "agendado"
        | "aprovado"
        | "reprovado"
        | "remarcado"
        | "faltou"
        | "cancelado"
      exam_type: "medico" | "psicotecnico" | "teorica" | "pratica"
      lesson_status: "agendada" | "realizada" | "cancelada" | "falta"
      lesson_type: "teorica" | "pratica"
      payment_method:
        | "dinheiro"
        | "pix"
        | "cartao_credito"
        | "cartao_debito"
        | "boleto"
        | "transferencia"
        | "outro"
      plan_type: "trial" | "starter" | "elite"
      student_status:
        | "lead"
        | "matriculado"
        | "aulas_teoricas"
        | "aulas_praticas"
        | "exame"
        | "aprovado"
        | "reprovado"
        | "cancelado"
      transaction_status: "pendente" | "pago" | "atrasado" | "cancelado"
      transaction_type: "receita" | "despesa"
      vehicle_status: "disponivel" | "manutencao" | "indisponivel"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "secretaria", "instrutor", "financeiro", "aluno"],
      cnh_category: ["A", "B", "AB", "C", "D", "E", "ACC"],
      exam_location_type: ["medico", "psicotecnico", "teorica", "pratica"],
      exam_result: [
        "agendado",
        "aprovado",
        "reprovado",
        "remarcado",
        "faltou",
        "cancelado",
      ],
      exam_type: ["medico", "psicotecnico", "teorica", "pratica"],
      lesson_status: ["agendada", "realizada", "cancelada", "falta"],
      lesson_type: ["teorica", "pratica"],
      payment_method: [
        "dinheiro",
        "pix",
        "cartao_credito",
        "cartao_debito",
        "boleto",
        "transferencia",
        "outro",
      ],
      plan_type: ["trial", "starter", "elite"],
      student_status: [
        "lead",
        "matriculado",
        "aulas_teoricas",
        "aulas_praticas",
        "exame",
        "aprovado",
        "reprovado",
        "cancelado",
      ],
      transaction_status: ["pendente", "pago", "atrasado", "cancelado"],
      transaction_type: ["receita", "despesa"],
      vehicle_status: ["disponivel", "manutencao", "indisponivel"],
    },
  },
} as const
