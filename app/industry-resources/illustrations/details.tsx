// The sample records use elevations rather than the angled view of the hero.
// Keep the horizon and line weights consistent across the full set.
export function Ground() {
  return (
    <>
      <path data-ink="detail" d="M30 147H570" />
      <path data-ink="seam" d="M54 154h145m18 0h54m48 0h87m23 0h119M99 162h65m20 0h179m28 0h75m-202 8h72" />
    </>
  );
}

export function Pines({ trees }: { trees: number[][] }) {
  return trees.map(([x, h, y = 147]) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${h / 60})`}>
      <path data-ink="rim" d="M0-60l9 24h-4l7 16H7l8 15h-30l8-15h-5l7-16h-4z" />
      <path data-ink="seam" d="M0 0v-54M-6-36l6 4 6-4M-9-20l9 5 9-5" />
    </g>
  ));
}

export function Glass({
  x,
  y,
  w,
  h,
  cols,
  rows = 1,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  cols: number;
  rows?: number;
}) {
  const seams = [];
  for (let i = 1; i < cols; i++) seams.push(`M${x + Math.round((i * w) / cols)} ${y}v${h}`);
  for (let i = 1; i < rows; i++) seams.push(`M${x} ${y + Math.round((i * h) / rows)}h${w}`);
  return (
    <>
      <path data-ink="rim" d={`M${x} ${y}h${w}v${h}h-${w}Z`} />
      <path data-ink="seam" d={seams.join("")} />
    </>
  );
}

export function Hills() {
  return (
    <>
      <path
        data-ink="seam"
        d="M34 128l29-9 15 1 41-23 17-3 12-6 8 2 18-8 17 8 15 4 6 6 29 6 15 9 26-9 27-11 11 1 19-9 10 1 42-25 16 3 24 19 10 2 24 11 21 3 14 7 12-1 18 11 24 6"
      />
      <path
        data-ink="seam"
        d="M146 102l29-19 19 13m161 9 21-15 15-24 8 12 9 3 12 16m-20-10 8 6 7 9m-50 13 27-24 8 9m-340 32q75-46 170-5t145-5q65-38 160 7"
      />
    </>
  );
}
