import { CategoryIcon } from "@/components/ui/category-icon";
import type { IconName } from "@/components/ui/icon";
import { RowLink } from "@/components/ui/row-link";
import { Eyebrow } from "@/components/ui/text";
import { countUnreadAlerts } from "@/lib/alerts/queries";
import { requireUser } from "@/lib/auth/dal";
import type { CategoryColor } from "@/lib/categorization/colors";
import { countReviewQueue } from "@/lib/rules/queue";
import { PAGE_CLASS, PageHeader } from "../page-header";

type Item = { href: string; label: string; hint: string; icon: IconName; color: CategoryColor; count?: number };

function Group({ title, items }: { title: string; items: Item[] }) {
  return (
    <section className="flex flex-col gap-1">
      <Eyebrow as="h2">{title}</Eyebrow>
      <ul className="m-0 flex list-none flex-col p-0">
        {items.map((item) => (
          <li key={item.href}>
            <RowLink href={item.href} className="min-h-[60px] py-1">
              <CategoryIcon icon={item.icon} color={item.color} />
              <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                <span className="text-[16px]">{item.label}</span>
                <span className="truncate text-[13px] text-text-secondary">{item.hint}</span>
              </span>
              {item.count ? (
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-accent/15 px-2 text-[13px] font-semibold tabular-nums text-accent">
                  {item.count > 99 ? "99+" : item.count}
                </span>
              ) : null}
            </RowLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function MorePage() {
  const user = await requireUser();
  const [reviewCount, alertCount] = await Promise.all([countReviewQueue(user.id), countUnreadAlerts(user.id)]);

  return (
    <main className={PAGE_CLASS}>
      <PageHeader title="Mais" />
      <Group
        title="Acompanhar"
        items={[
          { href: "/projecao", label: "Projeção", hint: "Quanto você vai ter se continuar assim", icon: "chart", color: "blue" },
          { href: "/contas", label: "Contas", hint: "Saldo de cada conta e cartão", icon: "bank", color: "aqua" },
          { href: "/carteira", label: "Carteira", hint: "Investimentos e rentabilidade", icon: "wallet", color: "green" },
          { href: "/alertas", label: "Alertas", hint: "Avisos do app", icon: "bell", color: "orange", count: alertCount },
        ]}
      />
      <Group
        title="Organizar"
        items={[
          {
            href: "/transacoes/revisar",
            label: "Classificação",
            hint: reviewCount > 0 ? "O que o app ainda não soube classificar sozinho" : "Tudo classificado",
            icon: "tag",
            color: "violet",
            count: reviewCount,
          },
          { href: "/config/categorias", label: "Categorias", hint: "Nomes, cores e subcategorias", icon: "pie", color: "magenta" },
          { href: "/config/regras", label: "Regras", hint: "Como o app classifica sozinho", icon: "repeat", color: "yellow" },
          { href: "/config/receitas", label: "Renda e contas fixas", hint: "Fontes de renda e o lembrete do DAS", icon: "arrow-in", color: "green" },
        ]}
      />
      <Group
        title="Ajustes"
        items={[{ href: "/config", label: "Configurações", hint: "Bancos conectados, notificações, segurança", icon: "sliders", color: "neutral" }]}
      />
    </main>
  );
}
