import { useEffect, useRef, useState } from 'react';
import { clamp } from '../lib/toy.js';

const Mark = ({ s, j, x, y, r = 5 }) => {
  const p = { fill: s.color, stroke: '#fff', strokeWidth: 1.5 };
  return j === 0 ? <circle cx={x} cy={y} r={r} {...p} /> : j === 1 ? <rect x={x - r + 0.5} y={y - r + 0.5} width={2 * r - 1} height={2 * r - 1} {...p} />
    : <path d={`M${x} ${y - r - 1}l${r + 1} ${r + 1}-${r + 1} ${r + 1}-${r + 1}-${r + 1}z`} {...p} />;
};
export const Legend = ({ series }) => <div className="lg">{series.map((s, j) => <span key={s.name}><svg width="14" height="14" aria-hidden="true"><Mark s={s} j={j} x={7} y={7} /></svg>{s.name}</span>)}</div>;

/* Percentage against tokens ÷ hidden dimension. series: [{ name, color, pts: [[x, percent, tooltip lines]] }], fx maps x to 0..1. */
export default function Plot({ series, fx, ticks, label }) {
  const [w, setW] = useState(620), [tip, setTip] = useState(null), svg = useRef(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(250, e.contentRect.width)));
    ro.observe(svg.current.parentNode);
    return () => ro.disconnect();
  }, []);
  useEffect(() => setTip(null), [label]);
  const h = 350, l = 38, r = 12, t = 28, b = 48;
  const X = (v) => l + fx(v) * (w - l - r), Y = (v) => t + ((100 - v) / 100) * (h - t - b);
  const pts = series.flatMap((s, j) => s.pts.map(([x, y, say], i) => ({ x: X(x), y: Y(y), say, i, j })));
  const move = (e) => {
    const q = svg.current.getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top;
    setTip(pts.reduce((a, p) => (Math.hypot(p.x - x, p.y - y) < Math.hypot(a.x - x, a.y - y) ? p : a)));
  };
  const half = 112;
  return (
    <div className="pw">
      <svg ref={svg} className="plot" height={h} width={w} role="img" aria-label={label} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setTip(null)}>
        <rect x={X(1)} y={t} width={w - r - X(1)} height={h - t - b} fill="#fff" />
        {[0, 25, 50, 75, 100].map((v) => <g key={v}><line x1={l} x2={w - r} y1={Y(v)} y2={Y(v)} stroke="#DCD9E5" /><text x={l - 8} y={Y(v) + 4} textAnchor="end">{v}</text></g>)}
        {ticks.map(([v, s]) => <text key={s} x={X(v)} y={h - b + 20} textAnchor="middle">{s}</text>)}
        <text x={(l + w - r) / 2} y={h - 6} textAnchor="middle">Tokens ÷ hidden dimension</text>
        <line x1={X(1)} x2={X(1)} y1={t - 10} y2={h - b} stroke="#5F6368" strokeDasharray="4 4" /><text x={X(1) + 8} y={t - 10}>Past the wall</text>
        {series.map((s, j) => <polyline key={j} points={pts.filter((p) => p.j === j).map((p) => p.x + ',' + p.y).join(' ')} fill="none" stroke={s.color} strokeWidth="2" />)}
        {pts.map((p) => <Mark key={p.j + '-' + p.i} s={series[p.j]} {...p} r={tip && tip.i === p.i && tip.j === p.j ? 7 : 5} />)}
      </svg>
      {tip && <div className="tip" style={{ left: clamp(tip.x, half, w - half), top: tip.y > 90 ? tip.y - 64 : tip.y + 14 }}>{tip.say[0]}<br />{tip.say[1]}</div>}
    </div>
  );
}
