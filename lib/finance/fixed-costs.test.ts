import { describe, expect, it } from "vitest";
import { fixedCostSummary, monthClosingText, monthlyEquivalentCents } from "./fixed-costs";
import type { MonthFlow } from "./month-flow";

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

describe("monthlyEquivalentCents", () => {
  it("mensal fica como está, semanal vira × 52 / 12 e anual / 12, sempre positivo", () => {
    expect(monthlyEquivalentCents(-5_590, 30)).toBe(5_590);
    expect(monthlyEquivalentCents(-10_000, 7)).toBe(43_333);
    expect(monthlyEquivalentCents(-12_000, 365)).toBe(1_000);
    expect(monthlyEquivalentCents(-1_006, 365)).toBe(84);
  });
});

describe("fixedCostSummary", () => {
  it("soma as fixas e diz quanto sobra da entrada média", () => {
    const result = fixedCostSummary([300_000, 5_590, 2_190], [flow({ incomeCents: 1_500_000 }), flow({ incomeCents: 1_600_001 })]);
    expect(result).toEqual({ monthlyCents: 307_780, averageIncomeCents: 1_550_000, freeCents: 1_242_220 });
  });

  it("sem mês fechado, sem comparação", () => {
    expect(fixedCostSummary([1_000], [])).toEqual({ monthlyCents: 1_000, averageIncomeCents: null, freeCents: null });
  });
});

describe("monthClosingText", () => {
  it("mês com sobra, maior gasto e comparação", () => {
    const text = monthClosingText({
      monthName: "outubro",
      previousName: "setembro",
      flow: flow({ incomeCents: 1_589_900, spentCents: 734_515, investedCents: 100_000, leftoverCents: 755_385 }),
      previousSpentCents: 719_765,
      top: { name: "Moradia", cents: 308_000 },
    });
    expect(text.title).toBe("Outubro fechado: sobraram R$ 7.553,85");
    expect(text.body).toBe("Entrou R$ 15.899,00 e saiu R$ 8.345,15. Maior gasto: Moradia (R$ 3.080,00). Gastou R$ 147,50 a mais que em setembro.");
  });

  it("mês em que saiu mais do que entrou, sem mês anterior", () => {
    const text = monthClosingText({
      monthName: "agosto",
      previousName: "julho",
      flow: flow({ incomeCents: 650_000, spentCents: 760_500, overflowCents: 110_500 }),
      previousSpentCents: null,
      top: null,
    });
    expect(text.title).toBe("Agosto fechado: saiu R$ 1.105,00 a mais do que entrou");
    expect(text.body).toBe("Entrou R$ 6.500,00 e saiu R$ 7.605,00.");
  });
});
