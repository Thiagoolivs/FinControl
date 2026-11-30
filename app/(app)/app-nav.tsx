"use client";

import { usePathname } from "next/navigation";
import { type NavItem, SideNav, TabBar } from "@/components/ui/navigation";

const ITEMS: NavItem[] = [
  { href: "/", label: "Início", icon: "home" },
  { href: "/transacoes/categorias", label: "Gastos", icon: "pie" },
  { href: "/credito", label: "Crédito", icon: "card" },
  { href: "/metas", label: "Metas", icon: "target" },
  { href: "/mais", label: "Mais", icon: "grid" },
];

/** Telas que moram em "Mais" (inclusive a classificação, que fica fora das abas de propósito). */
const UNDER_MORE = ["/mais", "/projecao", "/contas", "/carteira", "/alertas", "/config", "/transacoes/revisar"];

function activeHref(pathname: string): string {
  if (UNDER_MORE.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) return "/mais";
  // Gastos abre no Resumo, mas a lista de transações e o detalhe também são dela.
  if (pathname === "/transacoes" || pathname.startsWith("/transacoes/")) return "/transacoes/categorias";
  return ITEMS.find((item) => (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)))?.href ?? "";
}

type Counts = { reviewCount: number; alertCount: number };

/** Badge do Início = alertas não lidos. A fila de classificação aparece no "Para fazer" do Início e em Mais. */
function withBadges({ alertCount }: Counts): NavItem[] {
  return ITEMS.map((item) =>
    item.href === "/" && alertCount > 0 ? { ...item, badge: alertCount, badgeLabel: `${alertCount} ${alertCount === 1 ? "alerta novo" : "alertas novos"}` } : item,
  );
}

export function AppTabBar(counts: Counts) {
  return <TabBar items={withBadges(counts)} activeHref={activeHref(usePathname())} />;
}

export function AppSideNav(counts: Counts) {
  return <SideNav items={withBadges(counts)} activeHref={activeHref(usePathname())} />;
}
