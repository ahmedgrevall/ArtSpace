export function ProgrammeArrow({ direction }: { direction: "out" | "down" | "next" | "previous" }) {
  const strokes = {
    out: "M5 15 15 5M6 5h9v9",
    down: "M10 3v14m-6-6 6 6 6-6",
    next: "M3 10h14m-6-6 6 6-6 6",
    previous: "M17 10H3m6-6-6 6 6 6",
  };
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 20 20" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={strokes[direction]} /></svg>;
}
