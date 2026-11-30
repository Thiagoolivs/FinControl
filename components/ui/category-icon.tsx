import { type CategoryColor, categoryColor } from "@/lib/categorization/colors";
import { cn } from "./cn";
import { Icon, type IconName, isIconName } from "./icon";

/** Classes estáticas (o Tailwind só gera o que aparece escrito no código). */
const CHIP: Record<CategoryColor, string> = {
  blue: "bg-cat-blue/15 text-cat-blue",
  orange: "bg-cat-orange/15 text-cat-orange",
  aqua: "bg-cat-aqua/15 text-cat-aqua",
  yellow: "bg-cat-yellow/15 text-cat-yellow",
  magenta: "bg-cat-magenta/15 text-cat-magenta",
  green: "bg-cat-green/15 text-cat-green",
  violet: "bg-cat-violet/15 text-cat-violet",
  red: "bg-cat-red/15 text-cat-red",
  neutral: "bg-text-primary/8 text-text-secondary",
};

const FILL: Record<CategoryColor, string> = {
  blue: "bg-cat-blue",
  orange: "bg-cat-orange",
  aqua: "bg-cat-aqua",
  yellow: "bg-cat-yellow",
  magenta: "bg-cat-magenta",
  green: "bg-cat-green",
  violet: "bg-cat-violet",
  red: "bg-cat-red",
  neutral: "bg-cat-neutral",
};

/** Fundo sólido na cor da categoria (barras, fatias, bolinha de legenda). */
export function categoryFill(color: string | null | undefined): string {
  return FILL[categoryColor(color)];
}

/** Valor CSS da cor (para SVG: `fill`/`stroke`). */
export function categoryColorVar(color: string | null | undefined): string {
  return `var(--cat-${categoryColor(color)})`;
}

/**
 * Ícone da categoria num círculo tingido com a cor dela. Decorativo: o nome da categoria sempre aparece ao
 * lado, então a cor nunca é a única pista.
 */
export function CategoryIcon({ icon, color, size = 36, className }: { icon: string | IconName; color?: string | null; size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("flex shrink-0 items-center justify-center rounded-full", CHIP[categoryColor(color)], className)}
      style={{ width: size, height: size }}
    >
      <Icon name={isIconName(icon) ? icon : "dots"} size={Math.round(size * 0.5)} strokeWidth={1.8} />
    </span>
  );
}
