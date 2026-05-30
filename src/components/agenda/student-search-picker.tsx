import { UserCircle } from "lucide-react";
import { EntitySearchPicker } from "./entity-search-picker";
import type { RefStudent } from "./types";

type Props = {
  students: RefStudent[];
  value: string;
  onChange: (studentId: string) => void;
  variant?: "default" | "panel";
  panelFullWidth?: boolean;
};

export function StudentSearchPicker({
  students,
  value,
  onChange,
  variant = "default",
  panelFullWidth = false,
}: Props) {
  const options = students.map((s) => {
    const left = Math.max(0, s.credits_total - s.credits_used);
    return {
      id: s.id,
      primary: s.full_name,
      secondary:
        left > 0
          ? left === 1
            ? "1 aula disponível"
            : `${left} aulas disponíveis`
          : "Sem saldo",
      searchText: s.full_name,
      leading: (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--secondary)] text-xs font-semibold text-[var(--foreground)]">
          {s.full_name.charAt(0).toUpperCase()}
        </span>
      ),
    };
  });

  return (
    <EntitySearchPicker
      label="Aluno"
      icon={UserCircle}
      placeholder="Pesquisar aluno…"
      emptyOptionsMessage="Nenhum aluno cadastrado."
      options={options}
      value={value || null}
      onChange={(id) => onChange(id ?? "")}
      variant={variant}
      panelFullWidth={panelFullWidth}
      selectedFooter={
        variant === "default"
          ? (item) => {
              const s = students.find((x) => x.id === item.id);
              if (!s) return null;
              const left = Math.max(0, s.credits_total - s.credits_used);
              return `Aluno selecionado — ${left} de ${s.credits_total} aulas restantes`;
            }
          : undefined
      }
    />
  );
}
