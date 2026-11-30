import { assertCents, formatCents } from "./money";
import { compareSpend } from "./insights";
import type { MonthFlow } from "./month-flow";

/** Quanto uma despesa recorrente pesa por mês (positivo): semanal × 52 / 12, anual / 12, arredondado. */
export function monthlyEquivalentCents(amountCents: number, intervalDays: number): number {
  assertCents(amountCents);
  const value = Math.abs(amountCents);
  if (intervalDays <= 8) return Math.floor((value * 52 + 6) / 12);
  if (intervalDays >= 300) return Math.floor((value + 6) / 12);
  return value;
}

export type FixedCostSummary = {
  monthlyCents: number;
  /** Média do que entrou por mês (meses fechados); null sem histórico. */
  averageIncomeCents: number | null;
  /** O que sobra da entrada média depois das contas fixas; negativo = as fixas passam da entrada. */
  freeCents: number | null;
};

/** Soma das contas fixas por mês contra a entrada média dos meses fechados. */
export function fixedCostSummary(monthlyItems: readonly number[], closedMonths: readonly MonthFlow[]): FixedCostSummary {
  for (const cents of monthlyItems) assertCents(cents);
  const monthlyCents = monthlyItems.reduce((sum, cents) => sum + cents, 0);
  if (closedMonths.length === 0) return { monthlyCents, averageIncomeCents: null, freeCents: null };
  const averageIncomeCents = Math.floor(closedMonths.reduce((sum, month) => sum + month.incomeCents, 0) / closedMonths.length);
  return { monthlyCents, averageIncomeCents, freeCents: averageIncomeCents - monthlyCents };
}

export type MonthClosingInput = {
  /** "outubro". */
  monthName: string;
  /** "setembro". */
  previousName: string;
  flow: MonthFlow;
  /** Gasto do mês anterior inteiro; null sem dados dele. */
  previousSpentCents: number | null;
  top: { name: string; cents: number } | null;
};

/** Texto pronto do alerta de fechamento do mês (gravado como está; valores formatados aqui). */
export function monthClosingText(input: MonthClosingInput): { title: string; body: string } {
  const { flow } = input;
  const out = flow.spentCents + flow.investedCents;
  const title =
    flow.overflowCents > 0
      ? `${capitalize(input.monthName)} fechado: saiu ${formatCents(flow.overflowCents)} a mais do que entrou`
      : `${capitalize(input.monthName)} fechado: sobraram ${formatCents(flow.leftoverCents)}`;
  const parts = [`Entrou ${formatCents(flow.incomeCents)} e saiu ${formatCents(out)}.`];
  if (input.top && input.top.cents > 0) parts.push(`Maior gasto: ${input.top.name} (${formatCents(input.top.cents)}).`);
  if (input.previousSpentCents !== null) {
    const comparison = compareSpend(flow.spentCents, input.previousSpentCents);
    if (comparison.direction !== "igual") parts.push(`Gastou ${formatCents(comparison.cents)} a ${comparison.direction} que em ${input.previousName}.`);
  }
  return { title, body: parts.join(" ") };
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
