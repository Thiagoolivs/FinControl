import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { StatRow } from "@/components/ui/stat-row";
import type { ScopeFilter } from "@/components/ui/status";
import { TransactionList } from "@/components/ui/transaction-item";
import { requireUser } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { isMonth, todayLocal } from "@/lib/dates";
import { summarizeFlows } from "@/lib/finance/flows";
import { parseScopeParam } from "@/lib/queries/scope";
import { listTransactions, TRANSACTION_KINDS, type TransactionKindFilter } from "@/lib/queries/transactions";
import { categoryOptions, ensureDefaultCategories, getCategoryTree } from "@/lib/rules/categories";
import { PAGE_CLASS, PageHeader } from "../page-header";
import { groupByDay, isTransferRow, toTransactionItem } from "../transaction-groups";
import { TransactionFilters } from "./filters";
import { MonthNav, ViewTabs } from "./month-nav";

const first = (value: string | string[] | undefined): string => (Array.isArray(value) ? (value[0] ?? "") : (value ?? ""));

export default async function TransactionsPage({ searchParams }: PageProps<"/transacoes">) {
  const user = await requireUser();
  await ensureDefaultCategories(user.id);
  const params = await searchParams;
  const today = todayLocal();
  const currentMonth = today.slice(0, 7);
  const month = isMonth(first(params.mes)) && first(params.mes) <= currentMonth ? first(params.mes) : currentMonth;
  const scope = parseScopeParam(params.escopo);
  const kindParam = first(params.tipo);
  const kind = (TRANSACTION_KINDS as readonly string[]).includes(kindParam) ? (kindParam as TransactionKindFilter) : undefined;
  const search = first(params.q).slice(0, 80);
  const categoryId = first(params.categoria);
  const accountParam = first(params.conta);

  const [tree, list, account] = await Promise.all([
    getCategoryTree(user.id),
    listTransactions(user.id, { month, scope, search, categoryId: categoryId || undefined, kind, accountId: accountParam || undefined }),
    accountParam ? db().account.findFirst({ where: { id: accountParam, userId: user.id }, select: { name: true } }) : null,
  ]);
  const flows = summarizeFlows(
    list.rows.filter((row) => !row.isIgnored).map((row) => ({ amountCents: row.amountCents, isTransfer: isTransferRow(row) })),
  );
  const groups = groupByDay(list.rows, today, (row) => {
    const category = isTransferRow(row)
      ? "transferência entre contas"
      : row.revenueStream
        ? row.revenueStream.name
        : row.category
          ? row.category.parent
            ? `${row.category.parent.name} › ${row.category.name}`
            : row.category.name
          : "sem categoria";
    const meta = [row.account.name, category, row.isIgnored ? "ignorada" : null].filter(Boolean).join(" · ");
    return toTransactionItem(row, meta, `/transacoes/${row.id}`);
  });

  const monthHref = (target: string) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      const text = first(value);
      if (text && key !== "mes") query.set(key, text);
    }
    if (target !== currentMonth) query.set("mes", target);
    const search = query.toString();
    return search ? `/transacoes?${search}` : "/transacoes";
  };
  const scopeValue: ScopeFilter = scope.consolidated ? "TUDO" : scope.scope;

  return (
    <main className={PAGE_CLASS}>
      <PageHeader title="Gastos" />
      <ViewTabs active="extrato" month={month} currentMonth={currentMonth} scopeParam={first(params.escopo) || null} />

      <MonthNav month={month} currentMonth={currentMonth} hrefFor={monthHref} />

      <TransactionFilters categories={categoryOptions(tree)} search={search} categoryId={categoryId} kind={kind ?? ""} scope={scopeValue} />

      {account ? (
        <p className="m-0 flex items-center justify-between gap-3 rounded-button bg-surface px-4 py-2 text-[15px]">
          <span className="min-w-0 truncate">Só {account.name}</span>
          <Link href={month === currentMonth ? "/transacoes" : `/transacoes?mes=${month}`} className="flex min-h-11 shrink-0 items-center text-accent no-underline">
            Ver todas
          </Link>
        </p>
      ) : null}

      {list.rows.length > 0 && !list.truncated ? (
        <div className="flex flex-col">
          <StatRow label="Entradas" valueCents={flows.inCents} />
          <StatRow label="Saídas" valueCents={flows.outCents} hint={flows.transferCount > 0 ? "Sem transferências entre suas contas nem pagamento de fatura" : undefined} />
        </div>
      ) : null}

      {list.rows.length === 0 ? (
        <EmptyState compact title="Nada por aqui." description="Nenhuma transação com esses filtros neste mês." />
      ) : (
        <>
          <TransactionList groups={groups} />
          {list.truncated ? (
            <p className="m-0 text-[13px] text-text-secondary">
              Mostrando {list.rows.length} de {list.total}. Use a busca ou os filtros para achar o resto.
            </p>
          ) : null}
        </>
      )}
    </main>
  );
}
