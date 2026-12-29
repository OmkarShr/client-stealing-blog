import { clamp } from '../lib/toy.js';
export const Cells = ({ v, max, color = '#202124', thin }) => (
  <div className={'cells' + (thin ? ' thin' : '')} aria-hidden="true">
    {v.map((x, i) => <i key={i} style={{ background: color, opacity: clamp(Math.abs(x) / max, 0.04).toFixed(2) }} />)}
  </div>
);
export const Blot = ({ words, color = '#9AA0A6' }) => (
  <div className="blot" role="img" aria-label="hidden sentence">
    {words.map((x, i) => <i key={i} style={{ width: 8 + x.length * 7, background: color }} />)}
  </div>
);
