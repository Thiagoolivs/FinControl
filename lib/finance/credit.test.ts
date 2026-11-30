import { describe, expect, it } from "vitest";
import { cardCycle, limitUse, openBillCents } from "./credit";

describe("cardCycle", () => {
  it("usa o fechamento informado quando ainda não chegou", () => {
    expect(cardCycle("2026-12-05", "2026-12-12", "2026-11-30")).toEqual({ previousClose: "2026-11-05", nextClose: "2026-12-05", dueDate: "2026-12-12" });
  });

  it("no dia do fechamento a compra já é da fatura seguinte", () => {
    expect(cardCycle("2026-12-05", "2026-12-12", "2026-12-05")).toEqual({ previousClose: "2026-12-05", nextClose: "2027-01-05", dueDate: "2027-01-12" });
  });

  it("fechamento antigo avança mês a mês, e o vencimento junto", () => {
    expect(cardCycle("2026-09-05", "2026-09-12", "2026-11-20")).toEqual({ previousClose: "2026-11-05", nextClose: "2026-12-05", dueDate: "2026-12-12" });
  });

  it("dia 31 fica no fim dos meses curtos sem perder o dia", () => {
    expect(cardCycle("2026-01-31", null, "2026-02-10")).toEqual({ previousClose: "2026-01-31", nextClose: "2026-02-28", dueDate: null });
    expect(cardCycle("2026-01-31", null, "2026-03-01")?.nextClose).toBe("2026-03-31");
  });

  it("sem fechamento informado, sem ciclo", () => {
    expect(cardCycle(null, "2026-12-12", "2026-11-30")).toBeNull();
  });
});

describe("openBillCents", () => {
  const cycle = { previousClose: "2026-11-05", nextClose: "2026-12-05", dueDate: "2026-12-12" };

  it("soma compras do ciclo, abate estorno e ignora pagamento e o que é de outro ciclo", () => {
    const rows = [
      { date: "2026-11-05", amountCents: -10_000, internal: false },
      { date: "2026-11-20", amountCents: -5_550, internal: false },
      { date: "2026-11-21", amountCents: 1_550, internal: false },
      { date: "2026-11-07", amountCents: 250_000, internal: true },
      { date: "2026-11-04", amountCents: -99_999, internal: false },
      { date: "2026-12-05", amountCents: -88_888, internal: false },
    ];
    expect(openBillCents(rows, cycle)).toBe(14_000);
  });

  it("estorno maior que as compras deixa crédito (negativo)", () => {
    expect(openBillCents([{ date: "2026-11-10", amountCents: 3_000, internal: false }], cycle)).toBe(-3_000);
  });
});

describe("limitUse", () => {
  it("usa o disponível do banco", () => {
    expect(limitUse(1_200_000, 930_000, 999)).toEqual({ limitCents: 1_200_000, usedCents: 270_000, availableCents: 930_000, usageBps: 2_250 });
  });

  it("sem disponível, usa o saldo devedor", () => {
    expect(limitUse(1_000_000, null, 400_000)).toMatchObject({ usedCents: 400_000, availableCents: 600_000, usageBps: 4_000 });
  });

  it("disponível acima do limite (limite flexível) não vira uso negativo", () => {
    expect(limitUse(500_000, 600_000, 0)).toMatchObject({ usedCents: 0, availableCents: 500_000, usageBps: 0 });
  });

  it("sem limite, sem barra", () => {
    expect(limitUse(null, 100, 100)).toBeNull();
    expect(limitUse(0, 0, 0)).toBeNull();
  });
});
