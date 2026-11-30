import { describe, expect, it } from "vitest";
import { DEFAULT_CATEGORIES } from "./defaults";
import { DEFAULT_RULES } from "./default-rules";
import { compileRules, pickRule } from "./engine";
import { compilePattern } from "./match";

const paths = new Set(DEFAULT_CATEGORIES.flatMap((parent) => [parent.name, ...(parent.children ?? []).map((child) => `${parent.name} › ${child}`)]));
const rules = compileRules(
  DEFAULT_RULES.map((rule, index) => ({
    id: String(index),
    pattern: rule.pattern,
    matchType: rule.matchType,
    direction: "SAIDA" as const,
    scope: null,
    priority: 10_000 + index,
    categoryId: rule.category,
    revenueStreamId: null,
  })),
);
const classify = (description: string) => pickRule(rules, { descriptionClean: description, descriptionRaw: description, amountCents: -1_000, scope: "PF" })?.categoryId ?? null;

describe("DEFAULT_RULES", () => {
  it("toda regra aponta para uma categoria da árvore inicial e compila", () => {
    for (const rule of DEFAULT_RULES) {
      expect(paths.has(rule.category), rule.category).toBe(true);
      expect(compilePattern(rule.pattern, rule.matchType).ok, rule.pattern).toBe(true);
    }
  });

  it("não repete padrão", () => {
    const keys = DEFAULT_RULES.map((rule) => `${rule.matchType}:${rule.pattern}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it.each([
    ["PAG*IFOOD 4421", "Alimentação fora › Delivery"],
    ["UBER *EATS PENDING", "Alimentação fora › Delivery"],
    ["UBER *TRIP", "Transporte › App de transporte"],
    ["99APP *99APP", "Transporte › App de transporte"],
    ["AUTO POSTO JARDIM", "Transporte › Combustível"],
    ["SEM PARAR", "Transporte › Estacionamento e pedágio"],
    ["SUPERMERCADO DIA", "Mercado"],
    ["Pão de Açúcar", "Mercado"],
    ["MERCADO DO BAIRRO", "Mercado"],
    ["MERCADOLIVRE*VENDEDOR", "Compras"],
    ["MERCADO LIVRE", "Compras"],
    ["AMAZON PRIME BR", "Assinaturas"],
    ["AMAZON BR", "Compras"],
    ["NETFLIX.COM", "Assinaturas"],
    ["RESTAURANTE OUTBACK", "Alimentação fora › Restaurantes"],
    ["BAR DO ZE", "Alimentação fora › Restaurantes"],
    ["STARBUCKS", "Alimentação fora › Padaria e café"],
    ["CINEMARK", "Lazer"],
    ["DROGASIL 123", "Saúde › Farmácia"],
    ["SMARTFIT", "Cuidados pessoais"],
    ["BARBEARIA DO JOAO", "Cuidados pessoais"],
    ["ENEL DISTRIBUICAO SP", "Moradia › Luz, água e gás"],
    ["TIM CELULAR", "Moradia › Internet e celular"],
    ["TARIFA MENSAL PACOTE", "Impostos e tarifas › Tarifas bancárias"],
    ["IOF COMPRA INTERNACIONAL", "Impostos e tarifas › Juros e IOF"],
    ["AIRBNB * HMXYZ", "Viagem"],
  ])("%s → %s", (description, category) => {
    expect(classify(description)).toBe(category);
  });

  it.each(["UBERLANDIA PAPELARIA", "PIX ENVIADO JOAO", "TIMBER LOJA", "CAFETEIRA ELETRICA", "BARBARA COSTA"])("não chuta: %s", (description) => {
    expect(classify(description)).toBeNull();
  });
});
