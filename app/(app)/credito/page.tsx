import Link from "next/link";
import type { ReactNode } from "react";
import { CategoryIcon } from "@/components/ui/category-icon";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { HeroAmount, Money } from "@/components/ui/money";
import type { ScopeFilter as ScopeValue } from "@/components/ui/status";
import { Eyebrow, ScopeTag } from "@/components/ui/text";
import { requireUser } from "@/lib/auth/dal";
import { daysBetween, todayLocal } from "@/lib/dates";
import { shareBps } from "@/lib/finance/share";
import { type CardView, getCards } from "@/lib/queries/credit";
import { parseScopeParam } from "@/lib/queries/scope";
import { PAGE_CLASS, PageHeader } from "../page-header";
import { ScopeFilter } from "../scope-filter";

/** A partir deste uso do limite, a barra fica laranja com aviso. */
const HIGH_USAGE_BPS = 8_000;
/** Fatura fechada que vence em até tantos dias ganha destaque. */
const DUE_SOON_DAYS = 5;

const dayMonth = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" });
const monthShort = new Intl.DateTimeFormat("pt-BR", { month: "short", year: "2-digit", timeZone: "UTC" });
const formatDay = (date: string) => dayMonth.format(new Date(`${date}T00:00:00Z`));
const formatMonth = (month: string) => monthShort.format(new Date(`${month}-01T00:00:00Z`)).replace(". de ", "/").replace(".", "");

function inDays(today: string, date: string): string {
  const days = daysBetween(today, date);
  return days === 0 ? "hoje" : days === 1 ? "amanhã" : days < 0 ? `há ${-days} dias` : `em ${days} dias`;
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[12px] text-text-secondary">{label}</dt>
      <dd className="m-0 text-[15px]">{children}</dd>
    </div>
  );
}

function LimitBar({ card }: { card: CardView }) {
  if (!card.limit) return <p className="m-0 text-[13px] text-text-secondary">O banco não informou o limite deste cartão.</p>;
  const high = card.limit.usageBps >= HIGH_USAGE_BPS;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3 text-[13px]">
        <span className="text-text-secondary">Limite</span>
        <span className="text-text-secondary">
          <Money cents={card.limit.availableCents} hideZeroCents className="text-text-primary" /> livres de <Money cents={card.limit.limitCents} hideZeroCents />
        </span>
      </div>
      <span aria-hidden="true" className="block h-2.5 overflow-hidden rounded-full bg-text-primary/8">
        <span className={`block h-full rounded-full ${high ? "bg-warning" : "bg-cat-blue"}`} style={{ width: `${Math.max(1, card.limit.usageBps / 100)}%` }} />
      </span>
      <p className={`m-0 text-[13px] leading-[18px] ${high ? "text-warning" : "text-text-secondary"}`}>
        {high ? <Icon name="alert" size={14} className="mr-1.5 inline align-[-2px]" /> : null}
        <Money cents={card.limit.usedCents} hideZeroCents /> em uso, contando as parcelas que ainda vão cair.
      </p>
    </div>
  );
}

/** `single`: único cartão na tela, então a fatura dele é o número protagonista. */
function CardSection({ card, today, single }: { card: CardView; today: string; single: boolean }) {
  const largestMonth = Math.max(0, ...card.upcoming.map((item) => item.cents));
  const closedSoon = card.closedBill !== null && daysBetween(today, card.closedBill.dueDate) <= DUE_SOON_DAYS;
  return (
    <section aria-labelledby={`cartao-${card.id}`} className="flex flex-col gap-6">
      <header className="flex items-center gap-3">
        <CategoryIcon icon="card" color={card.scope === "PJ" ? "violet" : "blue"} size={44} />
        <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
          <span className="flex items-center gap-2">
            <h2 id={`cartao-${card.id}`} className="m-0 truncate text-[20px] font-normal">
              {card.name}
            </h2>
            <ScopeTag scope={card.scope} />
          </span>
          <span className="text-[13px] text-text-secondary">{[card.number ? `final ${card.number.slice(-4)}` : null, card.brand].filter(Boolean).join(" · ") || "Cartão de crédito"}</span>
        </span>
      </header>

      {card.closedBill ? (
        <div className={`flex items-start gap-3 rounded-card p-4 ${closedSoon ? "bg-warning/12" : "bg-surface"}`}>
          <Icon name={closedSoon ? "alert" : "receipt"} size={18} className={`mt-0.5 shrink-0 ${closedSoon ? "text-warning" : "text-text-secondary"}`} />
          <p className="m-0 text-[15px] leading-[22px]">
            Fatura fechada de <Money cents={card.closedBill.totalCents} /> vence {inDays(today, card.closedBill.dueDate)} ({formatDay(card.closedBill.dueDate)}).
            {card.closedBill.minimumCents ? (
              <span className="text-text-secondary">
                {" "}
                Mínimo: <Money cents={card.closedBill.minimumCents} />.
              </span>
            ) : null}
          </p>
        </div>
      ) : null}

      <div className="flex flex-col gap-4 rounded-card bg-surface p-5">
        <div className="flex flex-col gap-1">
          <span className="text-[13px] text-text-secondary">{card.cycle.estimated ? "Gasto no cartão neste mês" : "Fatura aberta até agora"}</span>
          {single ? (
            <HeroAmount cents={card.openBillCents} className={card.openBillCents < 0 ? "text-positive" : undefined} />
          ) : (
            <Money cents={card.openBillCents} className={`text-[30px] font-light leading-9 tracking-[-0.02em] ${card.openBillCents < 0 ? "text-positive" : ""}`} />
          )}
        </div>
        {card.cycle.estimated ? (
          <p className="m-0 text-[13px] leading-[18px] text-text-secondary">O banco não informou o fechamento: mostrando as compras do mês do calendário.</p>
        ) : (
          <>
            <dl className="m-0 grid grid-cols-2 gap-3">
              <Fact label="Fecha">{formatDay(card.cycle.nextClose)}</Fact>
              <Fact label="Vence">{card.cycle.dueDate ? `${formatDay(card.cycle.dueDate)} (${inDays(today, card.cycle.dueDate)})` : "—"}</Fact>
            </dl>
            <p className="m-0 flex items-start gap-2 text-[13px] leading-[18px] text-text-secondary">
              <Icon name="info" size={14} className="mt-0.5 shrink-0" />
              Compras a partir de {formatDay(card.cycle.nextClose)} já caem na fatura seguinte.
            </p>
          </>
        )}
        <LimitBar card={card} />
      </div>

      {card.upcoming.length > 0 ? (
        <div className="flex flex-col gap-2">
          <Eyebrow as="h3">Próximas faturas: parcelas já assumidas</Eyebrow>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {card.upcoming.map((item) => (
              <li key={item.month} className="flex items-center gap-3">
                <span className="w-14 shrink-0 text-[13px] text-text-secondary">{formatMonth(item.month)}</span>
                <span aria-hidden="true" className="h-2 flex-1 rounded-full bg-text-primary/8">
                  <span className="block h-full rounded-full bg-cat-violet" style={{ width: `${Math.max(2, shareBps(item.cents, largestMonth) / 100)}%` }} />
                </span>
                <Money cents={item.cents} className="w-24 shrink-0 text-right text-[14px]" />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {card.purchases.length > 0 ? (
        <div className="flex flex-col gap-1">
          <Eyebrow as="h3">Compras parceladas</Eyebrow>
          <ul className="m-0 flex list-none flex-col p-0">
            {card.purchases.map((purchase) => (
              <li key={purchase.purchaseKey} className="flex min-h-[56px] items-center gap-3 py-1">
                <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                  <span className="truncate text-[16px]">{purchase.description}</span>
                  <span className="text-[13px] text-text-secondary">
                    {purchase.current} de {purchase.total} · <Money cents={purchase.installmentCents} /> por mês · até {formatMonth(purchase.lastMonth)}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-[3px]">
                  <Money cents={purchase.remainingCents} className="text-[15px]" />
                  <span className="text-[12px] text-text-secondary">falta pagar</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="flex flex-col gap-1">
        {card.lastBill ? (
          <p className="m-0 text-[13px] text-text-secondary">
            Última fatura: <Money cents={card.lastBill.totalCents} /> (venceu em {formatDay(card.lastBill.dueDate)}).
          </p>
        ) : null}
        <Link href={`/transacoes?conta=${card.id}`} className="flex min-h-11 items-center gap-1 self-start text-[15px] text-accent no-underline">
          Ver as compras deste cartão
          <Icon name="chevron-right" size={14} />
        </Link>
      </div>
    </section>
  );
}

/** Crédito: fatura aberta, fechamento e vencimento, limite, faturas futuras e compras parceladas de cada cartão. */
export default async function CreditPage({ searchParams }: PageProps<"/credito">) {
  const user = await requireUser();
  const query = parseScopeParam((await searchParams).escopo);
  const scopeValue: ScopeValue = query.consolidated ? "TUDO" : query.scope;
  const today = todayLocal();
  const cards = await getCards(user.id, query, today);
  const openTotal = cards.reduce((sum, card) => sum + Math.max(0, card.openBillCents), 0);
  const nextDue = cards
    .map((card) => card.closedBill?.dueDate ?? card.cycle.dueDate)
    .filter((date): date is string => date !== null && date >= today)
    .sort()[0];

  return (
    <main className={PAGE_CLASS}>
      <PageHeader title="Crédito" />
      <ScopeFilter value={scopeValue} />

      {cards.length === 0 ? (
        <EmptyState
          compact
          title="Nenhum cartão de crédito aqui."
          description="Os cartões aparecem depois que o banco é conectado pelo Open Finance."
          action={
            <Link href="/config" className="inline-flex min-h-11 items-center text-[15px] text-accent">
              Conectar banco
            </Link>
          }
        />
      ) : (
        <>
          {cards.length > 1 ? (
            <section className="flex flex-col gap-2">
              <Eyebrow as="h2">Faturas abertas · {cards.length} cartões</Eyebrow>
              <HeroAmount cents={openTotal} />
              {nextDue ? <p className="m-0 text-[15px] text-text-secondary">Próximo vencimento: {formatDay(nextDue)} ({inDays(today, nextDue)}).</p> : null}
            </section>
          ) : null}
          <div className="flex flex-col gap-16 pb-4">
            {cards.map((card) => (
              <CardSection key={card.id} card={card} today={today} single={cards.length === 1} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
