import { describe, expect, it } from "vitest";
import { type MonthFlow, type MonthFlowRow, savingsRateBps, summarizeMonthFlow } from "./month-flow";

const row = (amountCents: number, categoryKind: MonthFlowRow["categoryKind"] = null, hasStream = false): MonthFlowRow => ({ amountCents, categoryKind, hasStream });

const flow = (partial: Partial<MonthFlow>): MonthFlow => ({
  incomeCents: 0,
  essentialCents: 0,
  lifestyleCents: 0,
  uncategorizedCents: 0,
  investedCents: 0,
  spentCents: 0,
  leftoverCents: 0,
  overflowCents: 0,
  ...partial,
});

describe("summarizeMonthFlow", () => {
  it("separa o que entrou e para onde foi", () => {
    expect(
      summarizeMonthFlow([
        row(1_000_000, null, true), // salário (stream)
        row(20_000, "RECEITA"), // reembolso
        row(5_000), // entrada sem classificação
        row(-300_000, "ESSENCIAL"),
        row(-150_000, "VARIAVEL"),
        row(-40_000), // sem categoria
        row(-100_000, "INVESTIMENTO"),
      ]),
    ).toEqual(
      flow({
        incomeCents: 1_025_000,
        essentialCents: 300_000,
        lifestyleCents: 150_000,
        uncategorizedCents: 40_000,
        investedCents: 100_000,
        spentCents: 490_000,
        leftoverCents: 435_000,
      }),
    );
  });

  it("estorno abate o gasto do tipo, não vira entrada", () => {
    const result = summarizeMonthFlow([row(500_000, null, true), row(-30_000, "VARIAVEL"), row(10_000, "VARIAVEL")]);
    expect(result.lifestyleCents).toBe(20_000);
    expect(result.incomeCents).toBe(500_000);
  });

  it("estorno maior que o gasto do mês: o excesso entrou", () => {
    const result = summarizeMonthFlow([row(-5_000, "ESSENCIAL"), row(12_000, "ESSENCIAL")]);
    expect(result.essentialCents).toBe(0);
    expect(result.incomeCents).toBe(7_000);
    expect(result.leftoverCents).toBe(7_000);
  });

  it("resgate abate o investido; resgate líquido conta como entrada", () => {
    expect(summarizeMonthFlow([row(-100_000, "INVESTIMENTO"), row(30_000, "INVESTIMENTO")]).investedCents).toBe(70_000);
    const redeemed = summarizeMonthFlow([row(200_000, "INVESTIMENTO"), row(-150_000, "ESSENCIAL")]);
    expect(redeemed).toEqual(flow({ incomeCents: 200_000, essentialCents: 150_000, spentCents: 150_000, leftoverCents: 50_000 }));
  });

  it("gastou mais do que entrou: o excesso aparece, sobra zero", () => {
    const result = summarizeMonthFlow([row(300_000, null, true), row(-250_000, "ESSENCIAL"), row(-120_000, "VARIAVEL")]);
    expect(result.leftoverCents).toBe(0);
    expect(result.overflowCents).toBe(70_000);
  });

  it("saída com categoria de entrada fica como sem categoria", () => {
    expect(summarizeMonthFlow([row(-1_000, "RECEITA")]).uncategorizedCents).toBe(1_000);
  });

  it("sem transações, tudo zero", () => {
    expect(summarizeMonthFlow([])).toEqual(flow({}));
  });

  it("rejeita valor que não é centavo inteiro", () => {
    expect(() => summarizeMonthFlow([row(10.5)])).toThrow(RangeError);
  });
});

describe("savingsRateBps", () => {
  it("sobra sobre o que entrou", () => {
    expect(savingsRateBps(flow({ incomeCents: 1_000_000, leftoverCents: 200_000 }))).toBe(2_000);
  });

  it("negativo quando saiu mais do que entrou", () => {
    expect(savingsRateBps(flow({ incomeCents: 300_000, overflowCents: 100_000 }))).toBe(-3_333);
  });

  it("sem entrada não há taxa", () => {
    expect(savingsRateBps(flow({ overflowCents: 5_000 }))).toBeNull();
  });
});
