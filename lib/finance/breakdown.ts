import { assertCents } from "./money";

export type Slice = { id: string; name: string; icon: string; color: string; cents: number };

/**
 * Fatias para o gráfico de rosca: as `max` maiores como vieram e o resto somado em "Outros" (cinza). Com até
 * `max + 1` fatias, nenhuma vira "Outros" (juntar uma só não ajuda). Fatia zerada ou negativa sai.
 */
export function topSlices(rows: readonly Slice[], max: number): Slice[] {
  const positive = rows.filter((row) => {
    assertCents(row.cents);
    return row.cents > 0;
  });
  const sorted = [...positive].sort((a, b) => b.cents - a.cents);
  if (sorted.length <= max + 1) return sorted;
  const rest = sorted.slice(max);
  return [
    ...sorted.slice(0, max),
    { id: "outros", name: `Outras ${rest.length}`, icon: "dots", color: "neutral", cents: rest.reduce((sum, row) => sum + row.cents, 0) },
  ];
}
