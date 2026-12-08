/** Maps scroll progress p (0..1 through the story section) to a chapter and the progress inside it (0..1). */
export function chapterAt(p: number, chapters: number): { chapter: number; local: number } {
  const x = Math.min(Math.max(p, 0), 1) * chapters;
  const chapter = Math.min(chapters - 1, Math.floor(x));
  return { chapter, local: Math.min(1, x - chapter) };
}
