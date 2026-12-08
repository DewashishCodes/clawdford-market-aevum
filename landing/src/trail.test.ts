import { describe, expect, it } from "vitest";
import { route, smoothPath } from "./trail";

describe("trail", () => {
  const bands = [
    { top: 0, bottom: 800, left: 100, right: 1100 },
    { top: 800, bottom: 1600, left: 100, right: 1100 },
    { top: 1600, bottom: 2000, left: 300, right: 900 },
  ];

  it("alternates margins and ends inside the last band", () => {
    const { pts, gaps } = route(bands, 1200);
    expect(pts.some(([x, y]) => y > 70 && y < 700 && x < 100)).toBe(true); // left margin in band 0
    expect(pts.some(([x, y]) => y > 870 && y < 1500 && x > 1100)).toBe(true); // right margin in band 1
    expect(pts.at(-1)).toEqual([600, 1960]);
    expect(route(bands, 1200).pts).toEqual(pts); // seeded: same line every load
    expect(gaps).toHaveLength(2); // one crossing between each pair of bands
    for (const g of gaps) expect(g.map((p) => p[0])).toEqual([...g.map((p) => p[0])].sort((a, b) => a - b)); // left to right
  });

  it("draws one cubic per gap between points", () => {
    const d = smoothPath([[0, 0], [10, 10], [20, 0]]);
    expect(d.startsWith("M0.0,0.0")).toBe(true);
    expect(d.match(/C/g)).toHaveLength(2);
    expect(smoothPath([[1, 1]])).toBe("");
  });
});
