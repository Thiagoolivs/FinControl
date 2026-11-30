import "server-only";
import { addDays, addMonths, fromDbDate, localDateOf } from "@/lib/dates";
import { db } from "@/lib/db";
import { type FixedCostSummary, fixedCostSummary, monthlyEquivalentCents } from "@/lib/finance/fixed-costs";
import { getMonthFlows } from "./month-flow";
import { type ScopeQuery, scopeWhere } from "./scope";

/** Detectada há menos que isso = "nova". */
const NEW_DAYS = 35;

export type FixedCost = {
  id: string;
  name: string;
  scope: "PF" | "PJ";
  icon: string;
  color: string;
  category: string | null;
  /** Valor de cada cobrança (positivo) e de quanto em quanto tempo. */
  amountCents: number;
  intervalDays: number;
  monthlyCents: number;
  nextDate: string;
  isNew: boolean;
};

/**
 * Contas fixas = despesas recorrentes ativas (a decisão do usuário vale mais que a detecção), com o peso por
 * mês e o total contra a entrada média dos 3 últimos meses fechados. PF + PJ só com `consolidated: true`.
 */
export async function getFixedCosts(userId: string, query: ScopeQuery, today: string): Promise<{ items: FixedCost[]; summary: FixedCostSummary }> {
  const month = today.slice(0, 7);
  const [series, history] = await Promise.all([
    db().recurringSeries.findMany({
      where: {
        userId,
        ...scopeWhere(query),
        avgAmountCents: { lt: 0 },
        AND: [
          { OR: [{ userStatus: "ATIVA" }, { userStatus: null, status: "ATIVA" }] },
          // Conta fixa é gasto: aplicação recorrente (investimento) não entra.
          { OR: [{ categoryId: null }, { category: { kind: { in: ["ESSENCIAL", "VARIAVEL"] } } }] },
        ],
      },
      select: {
        id: true,
        scope: true,
        avgAmountCents: true,
        intervalDays: true,
        nextExpectedDate: true,
        firstDetectedAt: true,
        category: { select: { name: true, icon: true, color: true, parent: { select: { name: true, icon: true, color: true } } } },
        transactions: { select: { descriptionClean: true }, orderBy: { date: "desc" }, take: 1 },
      },
    }),
    getMonthFlows(userId, query, [1, 2, 3].map((back) => addMonths(month, -back)), today),
  ]);
  const newSince = addDays(today, -NEW_DAYS);
  // Na primeira detecção tudo é "novo" para o app, não para o usuário: nova é só o que apareceu depois dela.
  const firstRun = series.reduce<string | null>((min, item) => {
    const day = localDateOf(item.firstDetectedAt);
    return min === null || day < min ? day : min;
  }, null);
  const items = series
    .map((item) => {
      const top = item.category?.parent ?? item.category;
      return {
        id: item.id,
        name: item.transactions[0]?.descriptionClean ?? "Conta recorrente",
        scope: item.scope,
        icon: top?.icon ?? "repeat",
        color: top?.color ?? "neutral",
        category: item.category ? (item.category.parent ? `${item.category.parent.name} › ${item.category.name}` : item.category.name) : null,
        amountCents: Math.abs(item.avgAmountCents),
        intervalDays: item.intervalDays,
        monthlyCents: monthlyEquivalentCents(item.avgAmountCents, item.intervalDays),
        nextDate: fromDbDate(item.nextExpectedDate),
        isNew: localDateOf(item.firstDetectedAt) >= newSince && firstRun !== null && localDateOf(item.firstDetectedAt) > firstRun,
      };
    })
    .sort((a, b) => b.monthlyCents - a.monthlyCents || a.name.localeCompare(b.name, "pt-BR"));
  const closed = history.filter((point) => !point.partial).map((point) => point.flow);
  return { items, summary: fixedCostSummary(items.map((item) => item.monthlyCents), closed) };
}
