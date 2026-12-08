import { describe, expect, it } from "vitest";
import { chapterAt } from "./story";

describe("chapterAt", () => {
  it("splits progress evenly across chapters", () => {
    expect(chapterAt(0, 6)).toEqual({ chapter: 0, local: 0 });
    expect(chapterAt(0.5, 6)).toEqual({ chapter: 3, local: 0 });
    expect(chapterAt(1 / 12, 6).chapter).toBe(0);
  });
  it("clamps before and after the section", () => {
    expect(chapterAt(-2, 6)).toEqual({ chapter: 0, local: 0 });
    expect(chapterAt(1, 6)).toEqual({ chapter: 5, local: 1 });
    expect(chapterAt(3, 6)).toEqual({ chapter: 5, local: 1 });
  });
});
