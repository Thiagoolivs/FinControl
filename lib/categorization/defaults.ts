import type { CategoryKind } from "@/generated/prisma/enums";
import type { IconName } from "@/components/ui/icon";
import type { CategoryColor } from "./colors";

/** Subcategoria herda ícone, cor e tipo da mãe. */
export type DefaultCategory = { name: string; icon: IconName; color: CategoryColor; kind: CategoryKind; children?: string[] };

/**
 * Entradas que não são receita de uma fonte de renda. Quem já tinha categorias recebeu esta
 * árvore pela migration `fila_recente_e_entradas`, com os mesmos nomes.
 */
export const INCOME_CATEGORIES: DefaultCategory = {
  name: "Entradas",
  icon: "arrow-in",
  color: "green",
  kind: "RECEITA",
  children: ["Reembolso", "Rendimentos", "Pix e presentes recebidos", "Venda de algo", "Cashback e prêmios", "Outras entradas"],
};

/**
 * Árvore inicial (duas camadas). Só valores iniciais: o usuário renomeia, cria e apaga em Config → Categorias.
 * Subcategoria herda ícone, cor e tipo da mãe. "Transferências" é de sistema (pareamento) e criada à parte.
 */
export const DEFAULT_CATEGORIES: readonly DefaultCategory[] = [
  { name: "Moradia", icon: "home", color: "blue", kind: "ESSENCIAL", children: ["Aluguel", "Condomínio", "Luz, água e gás", "Internet e celular", "Manutenção da casa"] },
  { name: "Mercado", icon: "cart", color: "green", kind: "ESSENCIAL" },
  { name: "Saúde", icon: "heart", color: "red", kind: "ESSENCIAL", children: ["Farmácia", "Plano de saúde", "Consultas e exames"] },
  {
    name: "Transporte",
    icon: "car",
    color: "aqua",
    kind: "ESSENCIAL",
    children: ["Combustível", "App de transporte", "Transporte público", "Estacionamento e pedágio", "Manutenção do carro"],
  },
  { name: "Educação", icon: "book", color: "violet", kind: "ESSENCIAL" },
  { name: "Impostos e tarifas", icon: "receipt", color: "yellow", kind: "ESSENCIAL", children: ["DAS", "Tarifas bancárias", "Juros e IOF", "Outros impostos"] },
  { name: "Alimentação fora", icon: "food", color: "orange", kind: "VARIAVEL", children: ["Restaurantes", "Delivery", "Padaria e café"] },
  { name: "Lazer", icon: "ticket", color: "yellow", kind: "VARIAVEL" },
  { name: "Compras", icon: "bag", color: "magenta", kind: "VARIAVEL" },
  { name: "Assinaturas", icon: "repeat", color: "violet", kind: "VARIAVEL" },
  { name: "Trabalho", icon: "code", color: "aqua", kind: "VARIAVEL" },
  { name: "Viagem", icon: "luggage", color: "blue", kind: "VARIAVEL" },
  { name: "Cuidados pessoais", icon: "user", color: "magenta", kind: "VARIAVEL" },
  { name: "Presentes e doações", icon: "gift", color: "orange", kind: "VARIAVEL" },
  { name: "Outros", icon: "dots", color: "neutral", kind: "VARIAVEL" },
  { name: "Investimentos", icon: "chart", color: "green", kind: "INVESTIMENTO", children: ["Aplicações", "Previdência"] },
  INCOME_CATEGORIES,
];

export const CATEGORY_KIND_LABEL: Record<CategoryKind, string> = {
  ESSENCIAL: "Essencial",
  VARIAVEL: "Variável",
  INVESTIMENTO: "Investimento",
  TRANSFERENCIA: "Transferência",
  RECEITA: "Entrada",
};
