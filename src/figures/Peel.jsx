import { useState } from 'react';
import { Figure, Seg } from '../parts.jsx';
import { S, BAG, add, clean, grad, inp, norm, passes, scale, uniq } from '../lib/toy.js';
import { Cells, Blot } from './shared.jsx';
import { CLIENTS } from '../meta.js';

const R0 = scale(S.map((s) => grad(s.w)).reduce((a, b) => add(a, b)), 1 / 4);
const states = [[]];
for (;;) {
  const got = states.at(-1), left = S.filter((s) => !got.includes(s)), nw = left.filter((s) => passes(s, left));
  states.push([...got, ...nw]);
  if (!nw.length) break;
}

export default function Peel({ n }) {
  const [k, set] = useState(0);
  const got = states[k], prev = states[k - 1] || [], left = S.filter((s) => !got.includes(s)), nw = got.filter((s) => !prev.includes(s));
  const words = uniq(left.flatMap((s) => inp(s.w)));
  const R = got.reduce((a, s) => add(a, grad(s.w), -0.25), R0), m = Math.round((norm(R) / norm(R0)) * 100);
  const why = (s) => got.includes(s) ? (nw.includes(s) ? <b className="blu">Recovered on this pass</b> : 'Recovered and subtracted')
    : passes(s, left) ? 'Clear enough to verify on the next pass'
    : clean(s.w.at(-2), s, left) ? 'Too few clean words' : `Blocked: its last anchor, “${s.w.at(-2)}”, is shared with another hidden note`;
  const say = !k ? 'Two notes can be verified in the first pass. The other two share words with other notes, so they fail for now.'
    : !nw.length ? 'No new sentences are verified, so the attack stops. All four notes have been recovered.'
    : `${nw.length === 1 ? 'One note' : 'Two notes'} verified and subtracted. ${left.length ? `${left.length === 1 ? 'One is' : 'Two are'} still hidden.` : 'The residual is empty.'}`;
  return (
    <Figure n={n} title="Notes recovered after each pass"
      caption="Each pass applies the acceptance rules to the four notes. In this simplified example, a word only matches if no other remaining note uses it.">
      <Seg label="Pass" options={states.map((_, i) => (i ? 'Pass ' + i : 'Start'))} value={k} onChange={set} />
      <div className="recs">{S.map((s) => <div className="rec" key={s.who}><b><i style={{ background: CLIENTS[s.c] }} />{s.who}</b><span className="s">{got.includes(s) ? s.t : <Blot words={s.w} />}</span><small>{why(s)}</small></div>)}</div>
      <p className="sub">Words left in the bag</p>
      <div className="chips">{BAG.map((w) => <span key={w} className={'chip' + (words.includes(w) ? '' : ' off')}>{w}</span>)}</div>
      <p className="sub">Residual: {m}% of its original size</p>
      <Cells v={R} max={2.6} color="#5F6368" />
      <p className="say" aria-live="polite">{say}</p>
    </Figure>
  );
}
