import { addMonths } from "@/lib/dates";
import { assertCents } from "./money";
import { dueDateIn } from "./obligations";
import { shareBps } from "./share";

export type CardCycle = {
  /** Fechamento anterior: compras a partir deste dia estão na fatura aberta. */
  previousClose: string;
  /** Próximo fechamento: compras a partir deste dia já caem na fatura seguinte. */
  nextClose: string;
  /** Vencimento da fatura aberta; null se a Pluggy não informou. */
  dueDate: string | null;
};

/** Mesmo dia `months` meses depois (ou antes), limitado ao fim do mês. */
function shiftDate(date: string, months: number): string {
  return dueDateIn(addMonths(date.slice(0, 7), months), Number(date.slice(8, 10)));
}

/**
 * Ciclo da fatura aberta a partir do fechamento que a Pluggy informou. Se essa data já passou (fatura fechada
 * e ainda não lida de novo), avança mês a mês; o vencimento anda junto. Compra no dia do fechamento já é da
 * fatura seguinte.
 */
export function cardCycle(closeDate: string | null, dueDate: string | null, today: string): CardCycle | null {
  if (!closeDate) return null;
  let months = 0;
  while (shiftDate(closeDate, months) <= today) months += 1;
  while (months > 0 && shiftDate(closeDate, months - 1) > today) months -= 1;
  const nextClose = shiftDate(closeDate, months);
  return {
    previousClose: shiftDate(closeDate, months - 1),
    nextClose,
    dueDate: dueDate ? shiftDate(dueDate, months) : null,
  };
}

export type CardRow = { date: string; amountCents: number; /** Pagamento da fatura (par de transferência) ou estorno de sistema. */ internal: boolean };

/** Fatura aberta: compras do ciclo menos estornos, sem o pagamento da fatura. Negativa = crédito no cartão. */
export function openBillCents(rows: readonly CardRow[], cycle: CardCycle): number {
  let total = 0;
  for (const row of rows) {
    assertCents(row.amountCents);
    if (row.internal || row.date < cycle.previousClose || row.date >= cycle.nextClose) continue;
    total -= row.amountCents;
  }
  return total;
}

export type LimitUse = { limitCents: number; usedCents: number; availableCents: number; usageBps: number };

/** Quanto do limite está em uso. Prefere o disponível que o banco informa; sem ele, usa o saldo devedor. */
export function limitUse(limitCents: number | null, availableCents: number | null, balanceCents: number): LimitUse | null {
  if (limitCents === null || limitCents <= 0) return null;
  assertCents(limitCents);
  assertCents(balanceCents);
  const usedCents = availableCents !== null ? Math.max(0, limitCents - availableCents) : Math.max(0, balanceCents);
  return { limitCents, usedCents, availableCents: Math.max(0, limitCents - usedCents), usageBps: shareBps(usedCents, limitCents) };
}
