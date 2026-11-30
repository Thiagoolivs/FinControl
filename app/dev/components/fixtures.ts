// Dados fictícios do catálogo. Valores em centavos, coerentes entre si (total = pessoal + guardado + empresa).
import type { CompositionSegment } from "@/components/ui/balance-hero";
import type { NavItem } from "@/components/ui/navigation";
import type { ProjectionMonth } from "@/components/ui/projection-chart";
import type { ScopeFilter } from "@/components/ui/status";
import type { TransactionItemData } from "@/components/ui/transaction-item";
import type { CategorySpend } from "@/lib/finance/categories";
import type { Insight } from "@/lib/finance/insights";
import type { MonthFlow } from "@/lib/finance/month-flow";
import type { DonutSlice } from "@/components/ui/category-donut";
import type { MonthBar } from "@/components/ui/month-bars";
import type { Achievement } from "@/lib/finance/month-score";

type ScopeFixture = {
  heroCents: number;
  caption: string;
  segments: CompositionSegment[];
  link: { label: string; href: string };
  stats: { label: string; hint: string; valueCents: number; scope?: "PJ"; href: string }[];
  categories: CategorySpend[];
  transactions: { label: string; items: TransactionItemData[] }[];
};

const pessoal = { label: "Pessoal", hint: "2 contas PF", valueCents: 612_040, href: "#" };
const guardado = { label: "Guardado", hint: "Caixinhas: Viagem, Reserva", valueCents: 450_000, href: "#" };
const empresa = { label: "Empresa", hint: "Conta PJ", valueCents: 812_190, scope: "PJ" as const, href: "#" };

const category = (id: string, name: string, icon: string, cents: number, averageRatioBps: number | null): CategorySpend => ({
  id,
  name,
  icon,
  cents,
  averageRatioBps,
});

const moradia = category("moradia", "Moradia", "home", 240_000, 10_000);
const alimentacao = category("alimentacao", "Alimentação", "food", 118_040, 10_400);
const lazer = category("lazer", "Lazer", "ticket", 65_500, 12_800);
const transporte = category("transporte", "Transporte", "car", 41_290, 9_100);
const software = category("software", "Software", "code", 21_200, 10_000);
const assinaturas = category("assinaturas", "Assinaturas", "repeat", 18_970, 10_000);
const tarifas = category("tarifas", "Tarifas bancárias", "receipt", 1_490, null);

const tx = (item: Omit<TransactionItemData, "href">): TransactionItemData => ({ ...item, href: "#" });

const ifood = tx({ id: "t1", icon: { name: "food", color: "orange" }, description: "iFood", meta: "Alimentação · Delivery", amountCents: -5_890, kind: "out", scope: "PF", pending: true });
const ted = tx({ id: "t2", icon: { name: "arrow-in", color: "green" }, description: "TED recebida", meta: "Salário fixo", amountCents: 980_000, kind: "in", scope: "PJ" });
const uber = tx({ id: "t3", icon: { name: "car", color: "aqua" }, description: "Uber", meta: "Transporte", amountCents: -2_340, kind: "out", scope: "PF" });
const notion = tx({ id: "t4", icon: { name: "code", color: "aqua" }, description: "Notion", meta: "Software", amountCents: -5_200, kind: "out", scope: "PJ" });
const spotify = tx({ id: "t5", icon: { name: "repeat", color: "violet" }, description: "Spotify", meta: "Assinaturas · recorrente", amountCents: -2_190, kind: "out", scope: "PF" });
const mercado = tx({ id: "t6", icon: { name: "cart", color: "green" }, description: "Pão de Açúcar", meta: "Alimentação · Mercado", amountCents: -31_245, kind: "out", scope: "PF" });
const magalu = tx({ id: "t7", icon: { name: "bag", color: "magenta" }, description: "Magazine Luiza", meta: "Casa · parcelado no cartão", amountCents: -18_990, kind: "out", scope: "PF", installment: "3/10" });
const daPJ = tx({ id: "t8", icon: { name: "transfer", color: "neutral" }, description: "Da conta PJ", meta: "Transferência · não é receita", amountCents: 400_000, kind: "transfer", scope: "PF" });
const tarifa = tx({ id: "t9", icon: { name: "receipt", color: "yellow" }, description: "Tarifa do banco", meta: "Tarifas bancárias", amountCents: -1_490, kind: "out", scope: "PJ" });
const pix = tx({ id: "t10", icon: { name: "arrow-in", color: "green" }, description: "Pix recebido", meta: "Sem fonte de renda · revisar", amountCents: 120_000, kind: "in", scope: "PJ" });
const paraPF = tx({ id: "t11", icon: { name: "transfer", color: "neutral" }, description: "Para a conta PF", meta: "Transferência · não é gasto", amountCents: -400_000, kind: "transfer", scope: "PJ" });

export const SCOPES: Record<ScopeFilter, ScopeFixture> = {
  TUDO: {
    heroCents: 1_874_230,
    caption: "em 3 contas · atualizado há 2 h",
    segments: [
      { key: "pessoal", label: "Pessoal", cents: 612_040, href: "#" },
      { key: "guardado", label: "Guardado", cents: 450_000, href: "#" },
      { key: "empresa", label: "Empresa", cents: 812_190, href: "#" },
    ],
    link: { label: "Ver conta por conta", href: "#" },
    stats: [pessoal, guardado, empresa],
    categories: [moradia, alimentacao, lazer, transporte, software, assinaturas, tarifas],
    transactions: [
      { label: "Hoje", items: [ifood] },
      { label: "Ontem", items: [ted, uber] },
      { label: "6 out", items: [notion, spotify] },
    ],
  },
  PF: {
    heroCents: 1_062_040,
    caption: "em 2 contas PF",
    segments: [
      { key: "pessoal", label: "Pessoal", cents: 612_040, href: "#" },
      { key: "guardado", label: "Guardado", cents: 450_000, href: "#" },
    ],
    link: { label: "Ver conta por conta", href: "#" },
    stats: [pessoal, guardado],
    categories: [moradia, alimentacao, lazer, transporte, assinaturas],
    transactions: [
      { label: "Hoje", items: [ifood] },
      { label: "Ontem", items: [uber] },
      { label: "6 out", items: [spotify] },
      { label: "5 out", items: [mercado, magalu] },
      { label: "1 out", items: [daPJ] },
    ],
  },
  PJ: {
    heroCents: 812_190,
    caption: "na conta PJ",
    segments: [{ key: "empresa", label: "Empresa", cents: 812_190, href: "#" }],
    link: { label: "Ver conta por conta", href: "#" },
    stats: [empresa],
    categories: [software, tarifas],
    transactions: [
      { label: "Ontem", items: [ted] },
      { label: "6 out", items: [notion] },
      { label: "3 out", items: [tarifa] },
      { label: "2 out", items: [pix] },
      { label: "1 out", items: [paraPF] },
    ],
  },
};

export const GOALS = [
  { name: "Casamento", scope: "PF", currentCents: 1_900_000, targetCents: 5_000_000, monthlyRequiredCents: 221_500, targetDateLabel: "dez 2027", status: "on-track" },
  { name: "Carro", scope: "PF", currentCents: 840_000, targetCents: 6_000_000, monthlyRequiredCents: 258_000, targetDateLabel: "jun 2028", status: "late", realisticDateLabel: "mar 2029" },
  { name: "Investimentos", scope: "PF", currentCents: 2_350_000, targetCents: 10_000_000, monthlyRequiredCents: 153_000, targetDateLabel: "dez 2030", status: "on-track" },
  { name: "Eu mesmo", scope: "PF", currentCents: 500_000, targetCents: 500_000, monthlyRequiredCents: 0, targetDateLabel: "dez 2026", status: "done" },
  { name: "Reserva do negócio", scope: "PJ", currentCents: 600_000, targetCents: 2_000_000, monthlyRequiredCents: 100_000, targetDateLabel: "dez 2027", status: "on-track" },
] as const;

// "Se continuar assim": média +R$ 2.800/mês, pior mês −R$ 1.200, melhor +R$ 5.800.
const PROJECTION_MONTHS: Array<[string, string, string]> = [
  ["2026-11", "nov", "novembro de 2026"],
  ["2026-12", "dez", "dezembro de 2026"],
  ["2027-01", "jan/27", "janeiro de 2027"],
  ["2027-02", "fev", "fevereiro de 2027"],
  ["2027-03", "mar", "março de 2027"],
  ["2027-04", "abr", "abril de 2027"],
  ["2027-05", "mai", "maio de 2027"],
  ["2027-06", "jun", "junho de 2027"],
  ["2027-07", "jul", "julho de 2027"],
  ["2027-08", "ago", "agosto de 2027"],
  ["2027-09", "set", "setembro de 2027"],
  ["2027-10", "out", "outubro de 2027"],
];

export const PROJECTION: ProjectionMonth[] = PROJECTION_MONTHS.map(([key, label, fullLabel], index) => ({
  key,
  label,
  fullLabel,
  expectedCents: 300_000 + index * 280_000,
  lowCents: 300_000 - index * 120_000,
  highCents: 300_000 + index * 580_000,
}));

export const RULE_OPTIONS = {
  categories: [
    { id: "delivery", name: "Alimentação › Delivery" },
    { id: "mercado", name: "Alimentação › Mercado" },
    { id: "moradia", name: "Moradia" },
    { id: "transporte", name: "Transporte" },
    { id: "lazer", name: "Lazer" },
    { id: "impostos", name: "Impostos" },
    { id: "software", name: "Software" },
  ],
  streams: [
    { id: "salario", name: "Salário fixo" },
    { id: "projetos", name: "Projetos avulsos" },
    { id: "negocio", name: "[NOME DO NEGÓCIO]" },
  ],
};

export const PROPOSAL_ROWS = [
  { label: "Padrão", value: "PAG*IFOOD", mono: true },
  { label: "Tipo", value: "Contém" },
  { label: "Categoria", value: "Alimentação › Delivery" },
  { label: "Retroativo", value: "14 transações" },
];

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Início", icon: "home", badge: 2, badgeLabel: "2 alertas não lidos" },
  { href: "/transacoes", label: "Gastos", icon: "pie" },
  { href: "/metas", label: "Metas", icon: "target" },
  { href: "/mais", label: "Mais", icon: "grid" },
];

// Fluxo do mês: um que fecha com sobra e um em que saiu mais do que entrou.
export const MONTH_FLOWS: Record<"sobra" | "passou", MonthFlow> = {
  sobra: {
    incomeCents: 1_200_000,
    essentialCents: 498_000,
    lifestyleCents: 262_500,
    uncategorizedCents: 41_290,
    investedCents: 100_000,
    spentCents: 801_790,
    leftoverCents: 298_210,
    overflowCents: 0,
  },
  passou: {
    incomeCents: 650_000,
    essentialCents: 498_000,
    lifestyleCents: 262_500,
    uncategorizedCents: 0,
    investedCents: 0,
    spentCents: 760_500,
    leftoverCents: 0,
    overflowCents: 110_500,
  },
};

export const DONUT: DonutSlice[] = [
  { id: "moradia", name: "Moradia", icon: "home", color: "blue", cents: 308_000, href: "#" },
  { id: "mercado", name: "Mercado", icon: "cart", color: "green", cents: 72_090, href: "#" },
  { id: "compras", name: "Compras", icon: "bag", color: "magenta", cents: 30_000, href: "#" },
  { id: "fora", name: "Alimentação fora", icon: "food", color: "orange", cents: 25_910, href: "#" },
  { id: "sem", name: "Sem categoria", icon: "dots", color: "neutral", cents: 21_105, href: "#" },
  { id: "outros", name: "Outras 3", icon: "dots", color: "neutral", cents: 9_870 },
];

export const MONTH_BARS: MonthBar[] = [
  ["2026-06", "jun", 1_520_000, 1_310_000],
  ["2026-07", "jul", 1_580_000, 980_000],
  ["2026-08", "ago", 1_592_036, 849_884],
  ["2026-09", "set", 1_586_091, 819_765],
  ["2026-10", "out", 1_589_900, 834_515],
  ["2026-11", "nov", 1_580_000, 583_461],
].map(([month, label, inCents, outCents]) => ({
  month: String(month),
  label: String(label),
  fullLabel: `${String(label)} de 2026`,
  inCents: Number(inCents),
  outCents: Number(outCents),
  leftoverCents: Math.max(0, Number(inCents) - Number(outCents)),
  overflowCents: Math.max(0, Number(outCents) - Number(inCents)),
  partial: month === "2026-11",
  href: "#",
}));

export const INSIGHTS: Insight[] = [
  { key: "maior", tone: "neutral", parts: ["A maior parte foi para Moradia: ", { cents: 240_000 }, ", 30% do que você gastou."] },
  { key: "acima", tone: "warning", parts: ["Lazer está 28% acima da sua média dos últimos meses."] },
  { key: "ritmo", tone: "good", parts: ["Até o dia 11, você gastou ", { cents: 32_000 }, " a menos que no mesmo ponto do mês passado."] },
];

export const ACHIEVEMENTS: Achievement[] = [
  { key: "fila", title: "Tudo categorizado", done: true, detail: "Você sabe para onde foi cada real." },
  { key: "ritmo", title: "Abaixo do mês passado", done: true, detail: "Gastou menos que no mesmo ponto do mês passado." },
  { key: "areas", title: "Nenhuma área acima da média", done: false, detail: "1 área passou da média." },
  { key: "investiu", title: "Investiu", done: true, detail: "Separou dinheiro para o futuro." },
  { key: "meta", title: "Guardar 20% do que entrou", done: true, detail: "Sobrou 25% até agora." },
];

// Delivery: acumulado de outubro até o dia 11 contra setembro inteiro.
const DELIVERY_SEPTEMBER_DAYS = [0, 4_590, 0, 0, 6_200, 0, 3_890, 0, 0, 5_400, 0, 4_100, 0, 0, 3_290, 0, 0, 6_800, 0, 0, 2_990, 0, 4_400, 0, 0, 5_100, 0, 0, 3_700, 0];
const DELIVERY_OCTOBER_DAYS = [8_990, 0, 12_500, 0, 9_400, 14_800, 0, 11_200, 0, 13_400, 14_410];
const accumulate = (days: number[]) => days.reduce<number[]>((curve, cents) => [...curve, (curve.at(-1) ?? 0) + cents], []);

export const SPEND_CURVE = {
  current: accumulate(DELIVERY_OCTOBER_DAYS),
  previous: accumulate(DELIVERY_SEPTEMBER_DAYS),
  daysInMonth: 31,
};
