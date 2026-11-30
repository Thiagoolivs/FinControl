import Link from "next/link";
import type { MonthFlow } from "@/lib/finance/month-flow";
import { cn } from "./cn";
import { Icon } from "./icon";
import { Money } from "./money";

type Destination = { key: string; label: string; hint?: string; cents: number; fill: string; href?: string };

/**
 * "O que você fez com o dinheiro": do que entrou (ou do que saiu, se saiu mais), quanto foi para o essencial,
 * para o estilo de vida, ficou sem categoria, foi investido e sobrou. Tudo em R$, numa barra só.
 * Cores validadas em sequência (roxo, laranja, cinza, azul, verde); o nome sempre ao lado.
 */
export function MoneyDestinations({
  flow,
  hints,
  links,
}: {
  flow: MonthFlow;
  hints: { essencial?: string; estilo?: string };
  links: { essencial?: string; estilo?: string; sem?: string; investido?: string };
}) {
  const rows: Destination[] = [
    { key: "essencial", label: "Essencial", hint: hints.essencial, cents: flow.essentialCents, fill: "bg-cat-violet", href: links.essencial },
    { key: "estilo", label: "Estilo de vida", hint: hints.estilo, cents: flow.lifestyleCents, fill: "bg-cat-orange", href: links.estilo },
    { key: "sem", label: "Sem categoria", hint: "o app ainda não sabe o que foi", cents: flow.uncategorizedCents, fill: "bg-cat-neutral", href: links.sem },
    { key: "investido", label: "Investido", cents: flow.investedCents, fill: "bg-cat-blue", href: links.investido },
    { key: "sobrou", label: "Sobrou", hint: "continua nas contas", cents: flow.leftoverCents, fill: "bg-cat-green" },
  ].filter((row) => row.cents > 0);
  const base = Math.max(flow.incomeCents, flow.spentCents + flow.investedCents);
  if (base <= 0) return null;

  return (
    <div className="flex flex-col gap-5">
      <p className="m-0 text-[15px] leading-[22px] text-text-secondary">
        Entrou <Money cents={flow.incomeCents} kind={flow.incomeCents > 0 ? "in" : "neutral"} />.{" "}
        {flow.overflowCents > 0 ? (
          <>
            Saiu <Money cents={flow.overflowCents} className="text-negative" /> a mais do que entrou: veio do saldo que já estava nas contas ou do cartão.
          </>
        ) : (
          "Foi assim:"
        )}
      </p>
      <div aria-hidden="true" className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full">
        {rows.map((row) => (
          <span key={row.key} className={cn("h-full min-w-1", row.fill)} style={{ flex: `${row.cents} 1 0` }} />
        ))}
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {rows.map((row) => {
          const content = (
            <>
              <span aria-hidden="true" className={cn("size-3 shrink-0 rounded-full", row.fill)} />
              <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                <span className="text-[16px]">{row.label}</span>
                {row.hint ? <span className="truncate text-[13px] text-text-secondary">{row.hint}</span> : null}
              </span>
              <Money cents={row.cents} hideZeroCents className="shrink-0 text-[16px]" />
              {row.href ? <Icon name="chevron-right" size={14} strokeWidth={2} className="shrink-0 text-text-tertiary" /> : null}
            </>
          );
          return (
            <li key={row.key}>
              {row.href ? (
                <Link href={row.href} className="flex min-h-[52px] items-center gap-3 text-text-primary no-underline active:opacity-60">
                  {content}
                </Link>
              ) : (
                <div className="flex min-h-[52px] items-center gap-3">{content}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
