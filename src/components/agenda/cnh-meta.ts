export type CnhCategory = "A" | "B" | "AB" | "C" | "D" | "E" | "ACC";

export const CNH_OPTIONS: CnhCategory[] = ["A", "B", "AB", "C", "D", "E", "ACC"];

/** Rótulos amigáveis para a secretária */
export const CNH_CATEGORY_META: Record<
  CnhCategory,
  { label: string; tipo: string; searchTerms: string }
> = {
  A: { label: "CNH A — Moto", tipo: "Moto", searchTerms: "moto motocicleta a" },
  B: { label: "CNH B — Carro", tipo: "Carro", searchTerms: "carro automóvel b" },
  AB: { label: "CNH AB — Carro e Moto", tipo: "Carro + Moto", searchTerms: "carro moto ab" },
  C: { label: "CNH C — Caminhão", tipo: "Caminhão", searchTerms: "caminhão c" },
  D: { label: "CNH D — Ônibus", tipo: "Ônibus", searchTerms: "ônibus onibus micro d" },
  E: { label: "CNH E — Carreta", tipo: "Carreta", searchTerms: "carreta reboque e" },
  ACC: { label: "ACC — Ciclomotor", tipo: "Ciclomotor", searchTerms: "ciclomotor acc" },
};

export function instructorMatchesCategory(categories: CnhCategory[], filter: CnhCategory | null) {
  if (!filter) return true;
  if (categories.includes(filter)) return true;
  if (filter === "AB") {
    return categories.some((c) => c === "AB" || c === "A" || c === "B");
  }
  return false;
}

export function vehicleMatchesCategory(category: CnhCategory, filter: CnhCategory | null) {
  if (!filter) return true;
  if (category === filter) return true;
  if (filter === "AB" && (category === "A" || category === "B" || category === "AB")) return true;
  return false;
}
