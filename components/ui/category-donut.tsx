"use client";

import Link from "next/link";
import { useState } from "react";
import { CategoryIcon, categoryColorVar } from "./category-icon";
import { cn } from "./cn";
import { Icon } from "./icon";
import { Money } from "./money";

export type DonutSlice = { id: string; name: string; icon: string; color: string; cents: number; href?: string };

const SIZE = 200;
const OUTER = 98;
const INNER = 66;

function point(radius: number, angle: number): [number, number] {
  return [SIZE / 2 + radius * Math.sin(angle), SIZE / 2 - radius * Math.cos(angle)];
}

/** Fatia da rosca entre dois ângulos (radianos, 0 = topo, sentido horário). */
function arc(start: number, end: number): string {
  const large = end - start > Math.PI ? 1 : 0;
  const [x1, y1] = point(OUTER, start);
  const [x2, y2] = point(OUTER, end);
  const [x3, y3] = point(INNER, end);
  const [x4, y4] = point(INNER, start);
  return `M${x1} ${y1}A${OUTER} ${OUTER} 0 ${large} 1 ${x2} ${y2}L${x3} ${y3}A${INNER} ${INNER} 0 ${large} 0 ${x4} ${y4}Z`;
}

/**
 * Rosca dos gastos por categoria. Passar o dedo (ou o mouse) numa fatia ou linha mostra o valor no centro;
 * tocar fixa a seleção e abre o link para o detalhe. A lista ao lado é a legenda e a tabela ao mesmo tempo.
 */
export function CategoryDonut({ slices, totalCents, totalLabel }: { slices: DonutSlice[]; totalCents: number; totalLabel: string }) {
  const [hover, setHover] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const activeId = hover ?? selected;
  const active = slices.find((slice) => slice.id === activeId) ?? null;
  const sum = slices.reduce((total, slice) => total + slice.cents, 0);
  const toggle = (id: string) => setSelected(selected === id ? null : id);

  const geometry = slices.reduce<{ slice: DonutSlice; start: number; end: number }[]>((acc, slice) => {
    const start = acc.at(-1)?.end ?? 0;
    return [...acc, { slice, start, end: start + (sum > 0 ? (slice.cents / sum) * Math.PI * 2 : 0) }];
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="relative mx-auto" style={{ width: SIZE, height: SIZE }}>
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`Gastos por categoria: ${slices.map((slice) => slice.name).join(", ")}`}>
          {geometry.length === 1 ? (
            <circle cx={SIZE / 2} cy={SIZE / 2} r={(OUTER + INNER) / 2} fill="none" strokeWidth={OUTER - INNER} style={{ stroke: categoryColorVar(slices[0]?.color) }} />
          ) : (
            geometry.map(({ slice, start, end }) => (
              <path
                key={slice.id}
                d={arc(start, end)}
                style={{ fill: categoryColorVar(slice.color) }}
                className={cn(
                  "cursor-pointer stroke-bg transition-opacity duration-200 ease-apple",
                  activeId !== null && activeId !== slice.id ? "opacity-30" : "opacity-100",
                )}
                strokeWidth={2}
                onPointerEnter={() => setHover(slice.id)}
                onPointerLeave={() => setHover(null)}
                onClick={() => toggle(slice.id)}
              />
            ))
          )}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 px-12 text-center" aria-live="polite">
          <span className="line-clamp-2 text-[12px] font-medium uppercase tracking-[0.08em] text-text-secondary">{active ? active.name : totalLabel}</span>
          <Money cents={active ? active.cents : totalCents} hideZeroCents className="text-[22px] font-light tracking-[-0.02em]" />
        </div>
      </div>

      <ul className="m-0 flex list-none flex-col p-0">
        {slices.map((slice) => {
          const isActive = activeId === slice.id;
          return (
            <li key={slice.id} className="flex flex-col">
              <button
                type="button"
                aria-pressed={selected === slice.id}
                onClick={() => toggle(slice.id)}
                onPointerEnter={() => setHover(slice.id)}
                onPointerLeave={() => setHover(null)}
                className={cn(
                  "flex min-h-[52px] w-full items-center gap-3 rounded-button px-2 text-left transition-colors duration-200 ease-apple",
                  isActive ? "bg-text-primary/6" : "bg-transparent",
                )}
              >
                <CategoryIcon icon={slice.icon} color={slice.color} size={32} />
                <span className={cn("min-w-0 flex-1 truncate text-[16px]", slice.id === "sem" && "text-text-secondary")}>{slice.name}</span>
                <Money cents={slice.cents} hideZeroCents className="shrink-0 text-[16px]" />
              </button>
              {selected === slice.id && slice.href ? (
                <Link href={slice.href} className="ml-[52px] flex min-h-11 items-center gap-1 self-start text-[15px] text-accent no-underline">
                  Ver os gastos com {slice.name}
                  <Icon name="chevron-right" size={14} />
                </Link>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
