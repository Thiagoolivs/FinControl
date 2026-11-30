import "server-only";
import { groupKey } from "@/lib/categorization/queue";
import { addMonths, fromDbDate, monthRange, toDbDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { type CardCycle, cardCycle, type LimitUse, limitUse, openBillCents } from "@/lib/finance/credit";
import { type ActivePurchase, activePurchases, firstInstallmentMonth, futureInstallments, type InstallmentRow, installmentsByMonth } from "@/lib/finance/installments";
import { type ScopeQuery, scopeWhere } from "./scope";

/** Meses de transações lidos para achar as parcelas (uma compra de 12x aparece até 12 meses depois). */
const LOOKBACK_MONTHS = 13;
const UPCOMING_MONTHS = 6;

export type CardView = {
  id: string;
  name: string;
  number: string | null;
  brand: string | null;
  scope: "PF" | "PJ";
  limit: LimitUse | null;
  /** Ciclo da fatura aberta; `estimated` = sem fechamento informado, usa o mês do calendário. */
  cycle: CardCycle & { estimated: boolean };
  openBillCents: number;
  minimumPaymentCents: number | null;
  /** Fatura que já fechou e ainda vai vencer (a pagar), se houver. */
  closedBill: { dueDate: string; totalCents: number; minimumCents: number | null } | null;
  /** Última fatura que já venceu. */
  lastBill: { dueDate: string; totalCents: number } | null;
  purchases: (ActivePurchase & { description: string })[];
  upcoming: { month: string; cents: number }[];
};

/** Cartões do escopo, com fatura aberta, limite, faturas fechadas e parcelas. PF + PJ só com `consolidated: true`. */
export async function getCards(userId: string, query: ScopeQuery, today: string): Promise<CardView[]> {
  const month = today.slice(0, 7);
  const accounts = await db().account.findMany({
    where: { userId, ...scopeWhere(query), type: "CREDIT" },
    select: {
      id: true,
      name: true,
      number: true,
      cardBrand: true,
      scope: true,
      balanceCents: true,
      creditLimitCents: true,
      availableCreditCents: true,
      billCloseDate: true,
      billDueDate: true,
      minimumPaymentCents: true,
      bills: { select: { dueDate: true, totalAmountCents: true, minimumPaymentCents: true }, orderBy: { dueDate: "desc" }, take: 6 },
    },
    orderBy: [{ scope: "asc" }, { name: "asc" }],
  });
  if (accounts.length === 0) return [];
  const rows = await db().transaction.findMany({
    where: { userId, accountId: { in: accounts.map((account) => account.id) }, isIgnored: false, date: { gte: toDbDate(`${addMonths(month, -LOOKBACK_MONTHS)}-01`) } },
    select: {
      accountId: true,
      date: true,
      amountCents: true,
      descriptionClean: true,
      installmentCurrent: true,
      installmentTotal: true,
      transferPeerId: true,
      category: { select: { kind: true } },
    },
  });

  return accounts.map((account) => {
    const own = rows.filter((row) => row.accountId === account.id);
    const informed = cardCycle(account.billCloseDate ? fromDbDate(account.billCloseDate) : null, account.billDueDate ? fromDbDate(account.billDueDate) : null, today);
    const calendar = monthRange(month);
    const cycle = informed
      ? { ...informed, estimated: false }
      : { previousClose: calendar.from, nextClose: monthRange(addMonths(month, 1)).from, dueDate: null, estimated: true };
    const openBill = openBillCents(
      own.map((row) => ({ date: fromDbDate(row.date), amountCents: row.amountCents, internal: row.transferPeerId !== null || row.category?.kind === "TRANSFERENCIA" })),
      cycle,
    );

    const descriptions = new Map<string, string>();
    const installments: InstallmentRow[] = own
      .filter((row) => row.amountCents < 0 && (row.installmentTotal ?? 0) > 1 && row.installmentCurrent !== null)
      .map((row) => {
        const date = fromDbDate(row.date);
        const current = row.installmentCurrent ?? 1;
        const total = row.installmentTotal ?? 1;
        const purchaseKey = `${row.accountId}|${groupKey(row.descriptionClean)}|${total}|${row.amountCents}|${firstInstallmentMonth(date, current)}`;
        descriptions.set(purchaseKey, row.descriptionClean);
        return { purchaseKey, date, amountCents: row.amountCents, current, total };
      });

    const bills = account.bills.map((bill) => ({ dueDate: fromDbDate(bill.dueDate), totalCents: bill.totalAmountCents, minimumCents: bill.minimumPaymentCents }));
    const closed = bills.find((bill) => bill.dueDate >= today && (cycle.dueDate === null || bill.dueDate < cycle.dueDate)) ?? null;
    const last = bills.find((bill) => bill.dueDate < today) ?? null;

    return {
      id: account.id,
      name: account.name,
      number: account.number,
      brand: account.cardBrand,
      scope: account.scope,
      limit: limitUse(account.creditLimitCents, account.availableCreditCents, account.balanceCents),
      cycle,
      openBillCents: openBill,
      minimumPaymentCents: account.minimumPaymentCents,
      closedBill: closed,
      lastBill: last ? { dueDate: last.dueDate, totalCents: last.totalCents } : null,
      purchases: activePurchases(installments).map((purchase) => ({ ...purchase, description: descriptions.get(purchase.purchaseKey) ?? "Compra parcelada" })),
      upcoming: installmentsByMonth(futureInstallments(installments, addMonths(month, 1))).slice(0, UPCOMING_MONTHS),
    };
  });
}
