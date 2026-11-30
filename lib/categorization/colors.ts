/**
 * Cor de identidade de cada categoria. As oito vêm da paleta categórica validada (daltonismo e contraste nos
 * dois temas); "neutral" é o cinza. A cor sempre vai junto de ícone e nome: nunca é a única pista.
 */
export const CATEGORY_COLORS = ["blue", "orange", "aqua", "yellow", "magenta", "green", "violet", "red"] as const;
export type CategoryColor = (typeof CATEGORY_COLORS)[number] | "neutral";

export const CATEGORY_COLOR_LABEL: Record<CategoryColor, string> = {
  blue: "Azul",
  orange: "Laranja",
  aqua: "Verde-água",
  yellow: "Amarelo",
  magenta: "Rosa",
  green: "Verde",
  violet: "Roxo",
  red: "Vermelho",
  neutral: "Cinza",
};

export function isCategoryColor(value: string): value is CategoryColor {
  return value === "neutral" || (CATEGORY_COLORS as readonly string[]).includes(value);
}

/** Cor gravada no banco → cor válida (valor desconhecido vira cinza). */
export function categoryColor(value: string | null | undefined): CategoryColor {
  return value && isCategoryColor(value) ? value : "neutral";
}
