import { assertCents } from "./money";

/** Tipo da categoria da transação (transferência já fica de fora antes). */
export type FlowCategoryKind = "ESSENCIAL" | "VARIAVEL" | "INVESTIMENTO" | "RECEITA";

export type MonthFlowRow = {
  amountCents: number;
  categoryKind: FlowCategoryKind | null;
  hasStream: boolean;
};

export type MonthFlow = {
  /** O que entrou: receita de stream, categoria de entrada e entrada sem classificação. */
  incomeCents: number;
  essentialCents: number;
  /** Gastos variáveis: o "estilo de vida". */
  lifestyleCents: number;
  /** Saídas ainda sem categoria (na fila de revisão). */
  uncategorizedCents: number;
  investedCents: number;
  /** essential + lifestyle + uncategorized. */
  spentCents: number;
  /** O que sobrou do que entrou (≥ 0). */
  leftoverCents: number;
  /** Quanto saiu além do que entrou (≥ 0): veio de saldo anterior, cartão ou resgate. */
  overflowCents: number;
};

/**
 * Para onde foi o dinheiro de um período. Saídas somam no tipo da categoria; entrada com categoria de
 * gasto é estorno e abate o tipo; resgate (entrada em Investimentos) abate o investido. O que volta além
 * do que saiu em um tipo conta como entrada: é dinheiro que entrou no período.
 */
export function summarizeMonthFlow(rows: readonly MonthFlowRow[]): MonthFlow {
  let incomeCents = 0;
  const net = { ESSENCIAL: 0, VARIAVEL: 0, INVESTIMENTO: 0, SEM: 0 };
  for (const row of rows) {
    assertCents(row.amountCents);
    if (row.amountCents === 0) continue;
    const kind = row.categoryKind;
    if (row.amountCents > 0) {
      if (row.hasStream || kind === null || kind === "RECEITA") incomeCents += row.amountCents;
      else net[kind] -= row.amountCents;
      continue;
    }
    // Saída com categoria de entrada não deveria existir (o servidor recusa); se vier, fica sem categoria.
    const bucket = kind === null || kind === "RECEITA" ? "SEM" : kind;
    net[bucket] -= row.amountCents;
  }
  const settle = (cents: number): number => {
    if (cents >= 0) return cents;
    incomeCents -= cents;
    return 0;
  };
  const essentialCents = settle(net.ESSENCIAL);
  const lifestyleCents = settle(net.VARIAVEL);
  const uncategorizedCents = settle(net.SEM);
  const investedCents = settle(net.INVESTIMENTO);
  const spentCents = essentialCents + lifestyleCents + uncategorizedCents;
  const balance = incomeCents - spentCents - investedCents;
  return {
    incomeCents,
    essentialCents,
    lifestyleCents,
    uncategorizedCents,
    investedCents,
    spentCents,
    leftoverCents: Math.max(0, balance),
    overflowCents: Math.max(0, -balance),
  };
}

/** Quanto sobrou do que entrou, em bps; negativo quando saiu mais do que entrou. Sem entrada → null. */
export function savingsRateBps(flow: MonthFlow): number | null {
  if (flow.incomeCents <= 0) return null;
  const balance = flow.leftoverCents - flow.overflowCents;
  return Math.round((balance * 10_000) / flow.incomeCents);
}
