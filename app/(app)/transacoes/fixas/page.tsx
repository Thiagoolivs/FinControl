import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { FixedCostList, withNextLabel } from "@/components/ui/fixed-cost-list";
import { Icon } from "@/components/ui/icon";
import { HeroAmount, Money } from "@/components/ui/money";
import type { ScopeFilter as ScopeValue } from "@/components/ui/status";
import { Eyebrow } from "@/components/ui/text";
import { requireUser } from "@/lib/auth/dal";
import { todayLocal } from "@/lib/dates";
import { getFixedCosts } from "@/lib/queries/fixed";
import { parseScopeParam } from "@/lib/queries/scope";
import { PAGE_CLASS } from "../../page-header";
import { ScopeFilter } from "../../scope-filter";
import { DismissFixedCost } from "./dismiss-button";

/** O que sai todo mês sem você decidir de novo, e quanto sobra da entrada média depois disso. */
export default async function FixedCostsPage({ searchParams }: PageProps<"/transacoes/fixas">) {
  const user = await requireUser();
  const escopo = (await searchParams).escopo;
  const query = parseScopeParam(escopo);
  const scopeValue: ScopeValue = query.consolidated ? "TUDO" : query.scope;
  const { items, summary } = await getFixedCosts(user.id, query, todayLocal());
  const newOnes = items.filter((item) => item.isNew).length;

  return (
    <main className={PAGE_CLASS}>
      <Link href="/transacoes/categorias" className="-ml-1 flex min-h-11 items-center gap-1 self-start text-[15px] text-accent no-underline">
        <Icon name="chevron-right" size={16} className="rotate-180" />
        Resumo
      </Link>
      <ScopeFilter value={scopeValue} />

      <section className="flex flex-col gap-2">
        <Eyebrow as="h1">Contas fixas por mês</Eyebrow>
        <HeroAmount cents={summary.monthlyCents} />
        {summary.averageIncomeCents !== null && summary.freeCents !== null ? (
          <p className={`m-0 text-[15px] leading-[22px] ${summary.freeCents < 0 ? "text-negative" : "text-text-secondary"}`}>
            Entra em média <Money cents={summary.averageIncomeCents} hideZeroCents className="text-text-primary" /> por mês.{" "}
            {summary.freeCents >= 0 ? (
              <>
                Depois das contas fixas, sobram <Money cents={summary.freeCents} hideZeroCents className="text-text-primary" /> para o resto.
              </>
            ) : (
              <>
                As contas fixas passam da entrada em <Money cents={-summary.freeCents} hideZeroCents />.
              </>
            )}
          </p>
        ) : null}
        {newOnes > 0 ? <p className="m-0 text-[15px] text-warning">{newOnes === 1 ? "1 conta nova apareceu neste mês." : `${newOnes} contas novas apareceram neste mês.`}</p> : null}
      </section>

      {items.length === 0 ? (
        <EmptyState compact title="Nenhuma conta fixa encontrada ainda." description="O app acha sozinho o que se repete com o mesmo valor (±10%) em intervalo regular, depois de 3 vezes." />
      ) : (
        <FixedCostList items={items.map(withNextLabel)} action={(item) => <DismissFixedCost id={item.id} name={item.name} />} />
      )}

      <p className="m-0 pb-6 text-[13px] leading-[18px] text-text-secondary">
        O app acha sozinho o que se repete com o mesmo valor (±10%) em intervalo regular, depois de 3 vezes. Semanal e anual aparecem pelo peso por mês. Para marcar
        algo como fixo, pergunte no chat.
      </p>
    </main>
  );
}
