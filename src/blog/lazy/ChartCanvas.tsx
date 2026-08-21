/**
 * Charts, drawn as plain SVG.
 *
 * Hand-drawn rather than pulled from a charting library: the four kinds an
 * article needs are a few dozen lines of geometry each, while the smallest
 * usable library is larger than this entire site and brings its own theming
 * that would have to be fought back into the page's palette.
 *
 * Loaded on demand all the same, so an article with no chart never fetches it.
 */

export interface ChartRow {
  label: string;
  value: number;
}

export type ChartKind = 'bar' | 'line' | 'area' | 'pie' | 'donut';

const W = 640;
const H = 280;
const PAD = { top: 16, right: 16, bottom: 34, left: 44 };

/** Distinct hues for categorical slices, walked in order. */
const PALETTE = [
  '#1ef801',
  '#60a5fa',
  '#f472b6',
  '#fbbf24',
  '#a78bfa',
  '#34d399',
  '#f87171',
  '#22d3ee',
];

/** A point on a circle, with 0 at twelve o'clock rather than three. */
function polar(cx: number, cy: number, r: number, turns: number) {
  const a = turns * 2 * Math.PI - Math.PI / 2;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function niceTicks(max: number): number[] {
  if (max <= 0) return [0];
  const step = Math.pow(10, Math.floor(Math.log10(max)));
  // 1, 2 or 5 times a power of ten — the steps people read without thinking.
  const mult = max / step > 5 ? 2 : max / step > 2 ? 1 : 0.5;
  const s = step * mult;
  const out: number[] = [];
  for (let v = 0; v <= max + s * 0.001; v += s) out.push(Number(v.toFixed(6)));
  return out;
}

export default function ChartCanvas({
  rows,
  kind,
  title,
}: {
  rows: ChartRow[];
  kind: ChartKind;
  title: string;
}) {
  const data = rows.filter((r) => Number.isFinite(r.value));
  if (data.length === 0) {
    return <p className="blog-chart-empty">Add some rows to draw the chart.</p>;
  }

  const label = title || `${kind} chart`;

  if (kind === 'pie' || kind === 'donut') {
    const total = data.reduce((s, r) => s + Math.max(0, r.value), 0);
    const cx = H / 2 + 8;
    const cy = H / 2;
    const r = H / 2 - 20;
    const inner = kind === 'donut' ? r * 0.58 : 0;
    let acc = 0;

    return (
      <figure className="blog-chart">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
          {total > 0 &&
            data.map((row, i) => {
              const frac = Math.max(0, row.value) / total;
              const from = acc;
              acc += frac;
              const to = acc;
              const a = polar(cx, cy, r, from);
              const b = polar(cx, cy, r, to);
              const large = to - from > 0.5 ? 1 : 0;
              // A full circle cannot be drawn as one arc — its start and end
              // points are identical, so the path collapses to nothing.
              const path =
                frac >= 0.9999
                  ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`
                  : inner
                    ? `M ${a.x} ${a.y} A ${r} ${r} 0 ${large} 1 ${b.x} ${b.y} ` +
                      `L ${polar(cx, cy, inner, to).x} ${polar(cx, cy, inner, to).y} ` +
                      `A ${inner} ${inner} 0 ${large} 0 ${polar(cx, cy, inner, from).x} ${polar(cx, cy, inner, from).y} Z`
                    : `M ${cx} ${cy} L ${a.x} ${a.y} A ${r} ${r} 0 ${large} 1 ${b.x} ${b.y} Z`;

              return (
                <path key={i} d={path} fill={PALETTE[i % PALETTE.length]} opacity={0.9}>
                  <title>{`${row.label}: ${row.value}`}</title>
                </path>
              );
            })}

          {data.map((row, i) => (
            <g key={i} transform={`translate(${H + 40} ${34 + i * 24})`}>
              <rect width={12} height={12} rx={3} fill={PALETTE[i % PALETTE.length]} />
              <text x={20} y={11} className="blog-chart-legend">
                {row.label} — {row.value}
              </text>
            </g>
          ))}
        </svg>
      </figure>
    );
  }

  const max = Math.max(...data.map((r) => r.value), 0);
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1] || 1;
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const y = (v: number) => PAD.top + plotH - (v / top) * plotH;

  // Bars sit in the middle of their slot; lines and areas sit on the edges so
  // the first and last points touch the axis rather than floating inside it.
  const x =
    kind === 'bar'
      ? (i: number) => PAD.left + (plotW / data.length) * (i + 0.5)
      : (i: number) => PAD.left + (data.length === 1 ? plotW / 2 : (plotW / (data.length - 1)) * i);

  const points = data.map((r, i) => `${x(i)},${y(r.value)}`).join(' ');

  return (
    <figure className="blog-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
        {ticks.map((t, i) => (
          <g key={i}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(t)}
              y2={y(t)}
              className="blog-chart-grid"
            />
            <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" className="blog-chart-tick">
              {t}
            </text>
          </g>
        ))}

        {kind === 'area' && (
          <polygon
            points={`${PAD.left},${y(0)} ${points} ${x(data.length - 1)},${y(0)}`}
            fill="var(--chart-hue, #1ef801)"
            opacity={0.18}
          />
        )}

        {(kind === 'line' || kind === 'area') && (
          <>
            <polyline
              points={points}
              fill="none"
              stroke="var(--chart-hue, #1ef801)"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {data.map((r, i) => (
              <circle key={i} cx={x(i)} cy={y(r.value)} r={3.5} fill="var(--chart-hue, #1ef801)">
                <title>{`${r.label}: ${r.value}`}</title>
              </circle>
            ))}
          </>
        )}

        {kind === 'bar' &&
          data.map((r, i) => {
            const bw = Math.max(6, (plotW / data.length) * 0.6);
            return (
              <rect
                key={i}
                x={x(i) - bw / 2}
                y={y(Math.max(0, r.value))}
                width={bw}
                height={Math.max(0, y(0) - y(Math.max(0, r.value)))}
                rx={3}
                fill="var(--chart-hue, #1ef801)"
                opacity={0.9}
              >
                <title>{`${r.label}: ${r.value}`}</title>
              </rect>
            );
          })}

        {data.map((r, i) => (
          <text key={i} x={x(i)} y={H - 12} textAnchor="middle" className="blog-chart-tick">
            {r.label}
          </text>
        ))}
      </svg>
    </figure>
  );
}
