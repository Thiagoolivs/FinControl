"use client";

import Link from "next/link";
import { useState } from "react";
import { niceTicks } from "@/lib/charts/ticks";
import { formatCentsCompact } from "@/lib/finance/money";
import { cn } from "./cn";
import { useValuesHidden } from "./hide-values";
import { Money } from "./money";

export type MonthBar = {
  month: string;
  /** "nov", "jan/27". */
  label: string;
  /** "novembro de 2026". */
  fullLabel: string;
  inCents: number;
  outCents: number;
  /** Do fluxo do mês (`MonthFlow`): o que sobrou e o que saiu além do que entrou. */
  leftoverCents: number;
  overflowCents: number;
  /** Os dados começam no meio deste mês (ou é o mês corrente): o valor não é do mês inteiro. */
  partial: boolean;
  href: string;
};

const H = 168;
const AXIS = 44;
const TOP = 8;
const BAR = 12;
const GAP = 2;

/** Barra com o topo arredondado e a base reta, presa na linha do zero. */
function bar(x: number, y: number, height: number): string {
  if (height <= 0) return "";
  const r = Math.min(4, height, BAR / 2);
  return `M${x} ${y + height}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + BAR - r}Q${x + BAR} ${y} ${x + BAR} ${y + r}V${y + height}Z`;
}

/**
 * Entrou × saiu nos últimos meses, mesma escala (um eixo só). Passar o dedo num mês mostra os valores; tocar
 * abre aquele mês. O mês aberto na tela fica marcado.
 */
export function MonthBars({ bars, activeMonth }: { bars: MonthBar[]; activeMonth: string }) {
  const hidden = useValuesHidden();
  const [hover, setHover] = useState<string | null>(null);
  const max = Math.max(0, ...bars.flatMap((item) => [item.inCents, item.outCents]));
  const ticks = niceTicks(0, max, 3);
  const top = ticks.at(-1) ?? 1;
  const plot = H - TOP - 20;
  const y = (cents: number) => TOP + plot - (top > 0 ? (cents / top) * plot : 0);
  const focus = bars.find((item) => item.month === (hover ?? activeMonth)) ?? bars.at(-1);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-5 text-[13px] text-text-secondary">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-positive" />
          Entrou
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-text-primary" />
          Saiu
        </span>
      </div>

      <div className="relative w-full" style={{ height: H }}>
        <svg className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={AXIS} x2="100%" y1={y(tick)} y2={y(tick)} className={tick === 0 ? "stroke-text-tertiary" : "stroke-grid"} strokeWidth={1} />
              <text x={0} y={y(tick) + 4} className="fill-text-secondary text-[11px] tabular-nums">
                {hidden ? "••" : formatCentsCompact(tick)}
              </text>
            </g>
          ))}
        </svg>
        <div className="absolute inset-y-0 right-0 flex" style={{ left: AXIS }}>
          {bars.map((item) => {
            const isFocus = focus?.month === item.month;
            const isOpen = item.month === activeMonth;
            return (
              <Link
                key={item.month}
                href={item.href}
                aria-label={`${item.fullLabel}${isOpen ? ", aberto" : ""}`}
                aria-current={isOpen ? "page" : undefined}
                onPointerEnter={() => setHover(item.month)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(item.month)}
                onBlur={() => setHover(null)}
                className={cn("relative flex flex-1 flex-col items-center rounded-button no-underline", isFocus ? "bg-text-primary/6" : "")}
              >
                <svg className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
                  <svg x="50%" overflow="visible">
                    <path d={bar(-BAR - GAP / 2, y(item.inCents), y(0) - y(item.inCents))} className={cn("fill-positive", item.partial && "opacity-50")} />
                    <path d={bar(GAP / 2, y(item.outCents), y(0) - y(item.outCents))} className={cn("fill-text-primary", item.partial && "opacity-50")} />
                  </svg>
                </svg>
                <span className={cn("absolute bottom-0 text-[12px]", isOpen ? "font-semibold text-text-primary" : "text-text-secondary")}>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {focus ? (
        <dl className="m-0 grid grid-cols-3 gap-3 rounded-card bg-surface p-4" aria-live="polite">
          <div className="col-span-3 flex items-baseline justify-between">
            <dt className="text-[13px] font-medium first-letter:uppercase">{focus.fullLabel}</dt>
            {focus.partial ? <dd className="m-0 text-[12px] text-text-secondary">mês incompleto</dd> : null}
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-[12px] text-text-secondary">Entrou</dt>
            <dd className="m-0">
              <Money cents={focus.inCents} kind={focus.inCents > 0 ? "in" : "neutral"} hideZeroCents className="text-[15px]" />
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-[12px] text-text-secondary">Saiu</dt>
            <dd className="m-0">
              <Money cents={focus.outCents} hideZeroCents className="text-[15px]" />
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-[12px] text-text-secondary">{focus.overflowCents > 0 ? "Faltou" : "Sobrou"}</dt>
            <dd className="m-0">
              <Money
                cents={focus.overflowCents > 0 ? focus.overflowCents : focus.leftoverCents}
                hideZeroCents
                className={cn("text-[15px]", focus.overflowCents > 0 && "text-negative")}
              />
            </dd>
          </div>
        </dl>
      ) : null}
    </div>
  );
}
