import { useState } from 'react';
import { Figure } from '../parts.jsx';
import { S, clean, hash, inp, uniq } from '../lib/toy.js';

const truth = (s) => ({ t: s.t, a: Object.fromEntries(uniq(inp(s.w)).map((w) => (clean(w, s, S) ? [w, [0.25, 1]] : [w, [((hash(w) % 9) + 3) / 100, 0]]))) });
const C = [
  { ...truth(S[0]), v: 'Accepted. Four words match and agree on β = 0.25. The other two, “the” and “biopsy”, also appear in other notes, so their gradients are mixed.' },
  { t: 'the patient stopped taking her medication last month', a: { the: [0.03, 0], patient: [-0.06, 0], stopped: [0.11, 0], taking: [0.04, 0], her: [-0.02, 0], medication: [0.08, 0], last: [0.07, 0] }, v: 'Rejected. It reads well, but no word matches.' },
  { t: 'she never disclosed her medication last month', a: { she: [0.25, 1], never: [0.11, 1], disclosed: [0.02, 0], her: [-0.05, 0], medication: [0.31, 1], last: [0.25, 1] }, v: 'Rejected. Four words match, but their β values disagree.' },
  { t: 'the biopsy confirmed the breast tumor is today', a: { the: [0.07, 0], biopsy: [0.09, 0], confirmed: [0.25, 1], breast: [0.25, 1], tumor: [0.25, 1], is: [-0.04, 0] }, v: 'Rejected. “Is” does not match, because a different word came after it in the real note.' },
  { ...truth(S[2]), v: 'Rejected for now. This one is real, but it shares words with other notes, so only two match. It passes after peeling.' },
];

export default function Verify({ n }) {
  const [k, set] = useState(1);
  return (
    <Figure n={n} title="Which of these sentences are real?"
      caption="Each word is shown with its β, and shaded words match the residual. The last word is only predicted, so it has no β. Values are illustrative.">
      {C.map((x, j) => {
        const w = x.t.split(' '), I = uniq(inp(w)), sv = I.filter((t) => x.a[t][1]), bs = sv.map((t) => x.a[t][0]);
        const yes = sv.length > 2 && Math.max(...bs) - Math.min(...bs) < 0.02 && sv.includes(w.at(-2)), on = j < k;
        return (
          <div key={j} className={'vc' + (on ? (yes ? ' ok' : '') : ' wait')}>
            <div className="vw">{w.map((t, i) => { const [b, ok] = i < w.length - 1 ? x.a[t] : []; return <span key={i} className={on && ok ? 's' : ''}><b>{t}</b><small>{on && b !== undefined ? b.toFixed(2).replace('-', '−') : '\u00a0'}</small></span>; })}</div>
            <p>{on ? <><b className={yes ? 'grn' : 'red'}>{yes ? '✓' : '✗'}</b> {x.v}</> : 'Not checked yet'}</p>
          </div>
        );
      })}
      <div className="btns">
        <button type="button" className="go" onClick={() => set(k < C.length ? k + 1 : 1)}>{k < C.length ? 'Check the next sentence' : 'Start again'}</button>
        <button type="button" disabled={k === C.length} onClick={() => set(C.length)}>Check all</button>
      </div>
    </Figure>
  );
}
