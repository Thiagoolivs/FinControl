import { describe, expect, it } from "vitest";
import { type Slice, topSlices } from "./breakdown";

const slice = (id: string, cents: number): Slice => ({ id, name: id, icon: "dots", color: "blue", cents });

describe("topSlices", () => {
  it("mantém as maiores e soma o resto em Outros", () => {
    const result = topSlices([slice("a", 100), slice("b", 500), slice("c", 300), slice("d", 50), slice("e", 25)], 2);
    expect(result.map((row) => [row.id, row.cents])).toEqual([
      ["b", 500],
      ["c", 300],
      ["outros", 175],
    ]);
    expect(result[2]).toMatchObject({ name: "Outras 3", color: "neutral" });
  });

  it("não cria Outros para uma fatia só", () => {
    expect(topSlices([slice("a", 100), slice("b", 50), slice("c", 10)], 2).map((row) => row.id)).toEqual(["a", "b", "c"]);
  });

  it("tira fatia zerada ou negativa (estorno maior que o gasto)", () => {
    expect(topSlices([slice("a", 0), slice("b", -10), slice("c", 30)], 6).map((row) => row.id)).toEqual(["c"]);
  });

  it("a soma das fatias é o total positivo", () => {
    const rows = [slice("a", 1_234), slice("b", 999), slice("c", 1), slice("d", 77), slice("e", 300), slice("f", 5)];
    const total = rows.reduce((sum, row) => sum + row.cents, 0);
    expect(topSlices(rows, 3).reduce((sum, row) => sum + row.cents, 0)).toBe(total);
  });
});
