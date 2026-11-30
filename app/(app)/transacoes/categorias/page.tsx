import Link from "next/link";
import { CategoryDonut, type DonutSlice } from "@/components/ui/category-donut";
import { EmptyState } from "@/components/ui/empty-state";
import { FixedCostList, withNextLabel } from "@/components/ui/fixed-cost-list";
import { Icon } from "@/components/ui/icon";
import { HeroAmount, Money } from "@/components/ui/money";
import { MoneyDestinations } from "@/components/ui/money-destinations";
import { type MonthBar, MonthBars } from "@/components/ui/month-bars";
import { Section } from "@/components/ui/section";
import { SpendCurve } from "@/components/ui/spend-card";
import type { ScopeFilter as ScopeValue } from "@/components/ui/status";
import { Eyebrow } from "@/components/ui/text";
import { requireUser } from "@/lib/auth/dal";
import { addMonths, formatMonthLabel, isMonth, todayLocal } from "@/lib/dates";
import { topSlices } from "@/lib/finance/breakdown";
import { compareSpend } from "@/lib/finance/insights";
import { getAreaSpend } from "@/lib/queries/area-spend";
import { getFixedCosts } from "@/lib/queries/fixed";
import { getMonthFlow, getMonthFlows } from "@/lib/queries/month-flow";
import { parseScopeParam } from "@/lib/queries/scope";
import { getMonthCategoryBreakdown } from "@/lib/queries/transactions";
import { ensureDefaultCategories } from "@/lib/rules/categories";
import { categoryOverThresholdBps } from "@/lib/sync/alerts";
import { PAGE_CLASS, PageHeader } from "../../page-header";
import { ScopeFilter } from "../../scope-filter";
import { MonthNav, ViewTabs } from "../month-nav";

const first = (value: string | string[] | undefined): string => (Array.isArray(value) ? (value[0] ?? "") : (value ?? ""));
/** Fatias com nome na rosca; o resto vira "Outras N". */
const DONUT_SLICES = 6;
const HISTORY_MONTHS = 6;
const FIXED_PREVIEW = 5;
const shortMonth = new Intl.DateTimeFormat("pt-BR", { month: "short", timeZone: "UTC" });
const monthWord = (month: string) => formatMonthLabel(month).split(" ")[0] ?? "";

/** "nov", e "jan/27" na virada do ano. */
function axisLabel(month: string, index: number): string {
  const name = shortMonth.format(new Date(`${month}-01T00:00:00Z`)).replace(".", "");
  return month.endsWith("-01") && index > 0 ? `${name}/${month.slice(2, 4)}` : name;
}

/** Gastos → Resumo: quanto saiu, onde, o que foi feito com o que entrou e a evolução mês a mês. */
export default async function SpendSummaryPage({ searchParams }: PageProps<"/transacoes/categorias">) {
  const user = await requireUser();
  await ensureDefaultCategories(user.id);
  const params = await searchParams;
  const today = todayLocal();
  const currentMonth = today.slice(0, 7);
  const month = isMonth(first(params.mes)) && first(params.mes) <= currentMonth ? first(params.mes) : currentMonth;
  const scope = parseScopeParam(params.escopo);
  const scopeParam = first(params.escopo) || null;
  const historyMonths = Array.from({ length: HISTORY_MONTHS }, (_, index) => addMonths(month, index - HISTORY_MONTHS + 1));
  const [breakdown, overBps, flow, spend, history, fixed] = await Promise.all([
    getMonthCategoryBreakdown(user.id, scope, month),
    categoryOverThresholdBps(user.id),
    getMonthFlow(user.id, scope, month),
    getAreaSpend(user.id, scope, "total", month, today),
    getMonthFlows(user.id, scope, historyMonths, today),
    getFixedCosts(user.id, scope, today),
  ]);

  const withParams = (path: string, target = month) => {
    const query = new URLSearchParams();
    if (target !== currentMonth) query.set("mes", target);
    if (scopeParam) query.set("escopo", scopeParam);
    const search = query.toString();
    return search ? `${path}?${search}` : path;
  };
  const scopeValue: ScopeValue = scope.consolidated ? "TUDO" : scope.scope;
  const isCurrent = month === currentMonth;
  const total = breakdown.reduce((sum, row) => sum + row.cents, 0);
  const comparison = spend && spend.previousToDateCents !== null ? compareSpend(spend.totalCents, spend.previousToDateCents) : null;
  // "Sem categoria" acima da média é fila de classificação, não hábito: fica fora do aviso.
  const over = breakdown.filter((row) => row.id !== "sem" && overBps !== null && row.averageRatioBps !== null && row.averageRatioBps >= overBps);
  const namesOf = (kind: "ESSENCIAL" | "VARIAVEL") =>
    breakdown
      .filter((row) => row.kind === kind)
      .slice(0, 3)
      .map((row) => row.name)
      .join(", ");
  const slices: DonutSlice[] = topSlices(
    breakdown.map((row) => ({ id: row.id, name: row.name, icon: row.icon, color: row.color, cents: row.cents })),
    DONUT_SLICES,
  ).map((slice) => ({ ...slice, href: slice.id === "outros" ? undefined : withParams(`/transacoes/categorias/${slice.id}`) }));
  const bars: MonthBar[] = history.map((point, index) => ({
    month: point.month,
    label: axisLabel(point.month, index),
    fullLabel: formatMonthLabel(point.month),
    inCents: point.flow.incomeCents,
    outCents: point.flow.spentCents + point.flow.investedCents,
    leftoverCents: point.flow.leftoverCents,
    overflowCents: point.flow.overflowCents,
    partial: point.partial || point.month === currentMonth,
    href: withParams("/transacoes/categorias", point.month),
  }));

  return (
    <main className={PAGE_CLASS}>
      <PageHeader title="Gastos" />
      <ViewTabs active="categorias" month={month} currentMonth={currentMonth} scopeParam={scopeParam} />
      <MonthNav month={month} currentMonth={currentMonth} hrefFor={(target) => withParams("/transacoes/categorias", target)} />
      <ScopeFilter value={scopeValue} />

      {total === 0 && flow.incomeCents === 0 ? (
        <EmptyState compact title="Nada entrou nem saiu neste mês." description="Transferências entre suas contas, pagamento de fatura e investimentos não entram como gasto." />
      ) : (
        <div className="flex flex-col gap-16 pb-4">
          <section aria-labelledby="gastou" className="flex flex-col gap-3">
            <Eyebrow as="h2" id="gastou">
              {isCurrent ? `Gastou em ${monthWord(month)} até hoje` : `Gastou em ${monthWord(month)}`}
            </Eyebrow>
            <HeroAmount cents={total} />
            {comparison && comparison.direction !== "igual" ? (
              <p className={`m-0 flex items-start gap-2 text-[15px] leading-[22px] ${comparison.direction === "mais" ? "text-warning" : "text-positive"}`}>
                <Icon name={comparison.direction === "mais" ? "alert" : "check"} size={18} className="mt-0.5 shrink-0" />
                <span>
                  <Money cents={comparison.cents} /> a {comparison.direction} que {isCurrent ? "no mesmo ponto do mês passado" : `em ${monthWord(addMonths(month, -1))}`}.
                </span>
              </p>
            ) : null}
            {spend && spend.current.length > 0 ? (
              <div className="pt-2">
                <SpendCurve current={spend.current} previous={spend.previous} daysInMonth={spend.daysInMonth} />
              </div>
            ) : null}
          </section>

          {slices.length > 0 ? (
            <Section id="onde" eyebrow="Toque para ver" title="Onde foi">
              <CategoryDonut slices={slices} totalCents={total} totalLabel="Total" />
              {over.length > 0 ? (
                <p className="m-0 flex items-start gap-2 text-[15px] leading-[22px] text-warning">
                  <Icon name="alert" size={18} className="mt-0.5 shrink-0" />
                  <span>Acima da sua média: {over.map((row) => row.name).join(", ")}.</span>
                </p>
              ) : null}
            </Section>
          ) : null}

          {fixed.items.length > 0 ? (
            <Section id="fixas" eyebrow="Todo mês, sem você decidir" title="Contas fixas">
              <p className="m-0 text-[15px] leading-[22px] text-text-secondary">
                <Money cents={fixed.summary.monthlyCents} hideZeroCents className="text-text-primary" /> por mês em {fixed.items.length}{" "}
                {fixed.items.length === 1 ? "conta" : "contas"}.
                {fixed.summary.freeCents !== null && fixed.summary.freeCents >= 0 ? (
                  <>
                    {" "}
                    Da entrada média, sobram <Money cents={fixed.summary.freeCents} hideZeroCents className="text-text-primary" /> para o resto.
                  </>
                ) : null}
              </p>
              <FixedCostList items={fixed.items.slice(0, FIXED_PREVIEW).map(withNextLabel)} />
              <Link href={withParams("/transacoes/fixas", currentMonth)} className="flex min-h-11 items-center gap-1 self-start text-[15px] text-accent no-underline">
                {fixed.items.length > FIXED_PREVIEW ? `Ver todas as ${fixed.items.length}` : "Ver detalhes"}
                <Icon name="chevron-right" size={14} />
              </Link>
            </Section>
          ) : null}

          <Section id="fez" eyebrow={`${monthWord(month)}${isCurrent ? " até hoje" : ""}`} title="O que você fez com o dinheiro">
            <MoneyDestinations
              flow={flow}
              hints={{ essencial: namesOf("ESSENCIAL") || undefined, estilo: namesOf("VARIAVEL") || undefined }}
              links={{ sem: "/transacoes/revisar", investido: "/carteira" }}
            />
          </Section>

          {bars.length > 1 ? (
            <Section id="meses" eyebrow="Toque num mês para abrir" title="Mês a mês">
              <MonthBars bars={bars} activeMonth={month} />
            </Section>
          ) : null}

          <Link href={withParams("/transacoes")} className="flex min-h-11 items-center gap-1 self-start text-[15px] text-accent no-underline">
            Ver as transações de {monthWord(month)}
            <Icon name="chevron-right" size={14} />
          </Link>
        </div>
      )}
    </main>
  );
}
