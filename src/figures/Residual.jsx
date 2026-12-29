import { useState } from 'react';
import { Figure, Seg } from '../parts.jsx';
import { S, ME, grad, add, scale } from '../lib/toy.js';
import { Cells, Blot } from './shared.jsx';
import { CLIENTS } from '../meta.js';

const mine = grad(ME), gs = S.map((s) => grad(s.w));
const all = scale(gs.reduce((a, b) => add(a, b), mine), 1 / 5);
const res = scale(add(scale(all, 5), mine, -1), 1 / 4);
const SAY = [
  'Each hospital computes a gradient on its own note. The notes themselves are never shared.',
  'The server averages all five gradients and sends the result to every hospital. You never see the individual ones.',
  'Multiply the average by five, subtract your own gradient and divide by four. The attack uses this residual and the public model weights.',
];

export default function Residual({ n }) {
  const [k, set] = useState(0);
  return (
    <Figure n={n} title="From everyone’s average to the other four hospitals" caption="Each strip is a gradient, reduced to 40 values for illustration. The bars in the middle are notes you cannot see.">
      <Seg label="Stage" options={['Everyone trains', 'The server averages', 'You subtract yourself']} value={k} onChange={set} />
      <div className="hosps">
        <div className="hosp"><b>You</b><span>{ME.join(' ')}</span><Cells v={mine} max={5} /></div>
        {S.map((s, i) => <div key={s.who} className={'hosp' + (k ? ' gone' : '')}><b>{s.who}</b><Blot words={s.w} color={CLIENTS[i]} /><Cells v={gs[i]} max={5} color={CLIENTS[i]} /></div>)}
        <div className="hosp sum" style={{ visibility: k ? 'visible' : 'hidden' }}>
          <b>{k === 2 ? 'Residual' : 'Average'}</b><span>{k === 2 ? 'the average of the other four' : 'of all five hospitals'}</span><Cells v={k === 2 ? res : all} max={2.6} color="#5F6368" />
        </div>
      </div>
      <p className="say" aria-live="polite">{SAY[k]}</p>
    </Figure>
  );
}
