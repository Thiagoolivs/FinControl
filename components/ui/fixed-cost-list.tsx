import type { ReactNode } from "react";
import { CategoryIcon } from "./category-icon";
import { Money } from "./money";
import { ScopeTag, Tag } from "./text";

export type FixedCostItem = {
  id: string;
  name: string;
  scope: "PF" | "PJ";
  icon: string;
  color: string;
  category: string | null;
  amountCents: number;
  intervalDays: number;
  monthlyCents: number;
  /** "12/12". */
  nextLabel: string;
  isNew: boolean;
};

/** Da consulta (`nextDate` em AAAA-MM-DD) para a lista ("12/12"): curto, cabe na linha do celular. */
export function withNextLabel<T extends Omit<FixedCostItem, "nextLabel"> & { nextDate: string }>(item: T): FixedCostItem {
  return { ...item, nextLabel: `${item.nextDate.slice(8, 10)}/${item.nextDate.slice(5, 7)}` };
}

const EVERY: Record<"semanal" | "mensal" | "anual", string> = { semanal: "toda semana", mensal: "todo mês", anual: "todo ano" };
const cadence = (days: number) => (days <= 8 ? "semanal" : days >= 300 ? "anual" : "mensal");

/** Lista das contas fixas: ícone da categoria, de quanto em quanto tempo, próxima cobrança e o peso por mês. */
export function FixedCostList({ items, action }: { items: FixedCostItem[]; action?: (item: FixedCostItem) => ReactNode }) {
  return (
    <ul className="m-0 flex list-none flex-col p-0">
      {items.map((item) => {
        const kind = cadence(item.intervalDays);
        return (
          <li key={item.id} className="flex flex-col gap-1 py-2">
            <div className="flex min-h-11 items-center gap-3">
              <CategoryIcon icon={item.icon} color={item.color} />
              <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                <span className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-[16px]">{item.name}</span>
                  <ScopeTag scope={item.scope} />
                  {item.isNew ? <Tag>nova</Tag> : null}
                </span>
                <span className="truncate text-[13px] text-text-secondary">
                  {kind === "mensal" ? (
                    <>
                      {EVERY[kind]} · próxima em {item.nextLabel}
                    </>
                  ) : (
                    <>
                      <Money cents={item.amountCents} /> {EVERY[kind]} · próxima em {item.nextLabel}
                    </>
                  )}
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-[3px]">
                <Money cents={item.monthlyCents} className="text-[16px]" />
                <span className="text-[12px] text-text-secondary">por mês</span>
              </span>
            </div>
            {action ? <div className="pl-12">{action(item)}</div> : null}
          </li>
        );
      })}
    </ul>
  );
}
