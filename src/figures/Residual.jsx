import { useState } from 'react';
import { Figure } from '../parts.jsx';
import { S, ME, grad, add, scale } from '../lib/toy.js';
import { Cells, Blot } from './shared.jsx';
import { CLIENTS } from '../meta.js';

const mine = grad(ME), nOthers = S.length;
const all = scale(S.reduce((sum, s) => add(sum, grad(s.w)), mine), 1 / (nOthers + 1));
const res = scale(add(scale(all, nOthers + 1), mine, -1), 1 / nOthers);
const hospitals = [{ who: 'You', short: 'You', color: '#3C4043' },
  ...S.map(s => ({ ...s, short: s.who.slice(-1), color: CLIENTS[s.c] }))];

// The colours encode weights, not separate pieces of the gradient.
const style = `
#figure-3 .rec{padding-block:10px}
#figure-3 .rec:first-child{transition:color .3s}
#figure-3 .removed{color:var(--mute)}
#figure-3 .removed i{opacity:.4}
#figure-3 .weights{display:flex}
#figure-3 .portion{flex:1 1 0;overflow:hidden;transition:flex-grow .45s ease,opacity .25s}
#figure-3 .portion[aria-hidden=true]{flex-grow:0;opacity:0}
#figure-3 .portion[aria-hidden=true] span{visibility:hidden}
#figure-3 .portion i{display:block;height:10px;border-radius:3px;margin:0 2px}
#figure-3 .portion span{display:flex;justify-content:center;gap:.35em;align-items:baseline;white-space:nowrap;padding-top:4px;font-weight:500}
#figure-3 .portion small{color:var(--mute);font-size:14px;font-weight:400;font-variant-numeric:tabular-nums}
#figure-3 .cells i{transition:opacity .45s}
@media(max-width:600px){
  #figure-3 .rec{grid-template-columns:100px minmax(0,1fr);gap:8px;padding-block:7px}
  #figure-3 .rec .s{font-size:15px}
  #figure-3 .portion span{font-size:14px}
}
@media(max-width:366px){#figure-3 .portion span{flex-direction:column;align-items:center;gap:0}}
@media(scripting:none){#figure-3 .btns{display:none}}
`;

export default function Residual({ n }) {
  const [removed, setRemoved] = useState(false);
  const weight = 100 / (removed ? nOthers : nOthers + 1);
  return (
    <Figure n={n} title="Whose gradients are in the average?"
      caption="Each grey bar hides a word in another hospital’s note. The strip at the bottom shows the average gradient, simplified to 40 values.">
      <style>{style}</style>
      <div className="recs" style={{ marginTop: 0 }}>
        {hospitals.map(({who, color, w}) => {
          const out = !w && removed;
          return <div className={'rec' + (out ? ' removed' : '')} key={who}>
            <b><i style={{ background: color }} />{out ? <s>{who}</s> : who}</b>
            <span className="s">{w ? <Blot words={w} /> : out ? <s>{ME.join(' ')}</s> : ME.join(' ')}</span>
          </div>;
        })}
      </div>
      <p className="sub">Weight of each hospital</p>
      <div className="weights" role="list" aria-label="Weight of each hospital">
        {hospitals.map(({ who, short, color }, i) =>
          <div key={who} className="portion" role="listitem" aria-hidden={i === 0 && removed}>
            <i style={{ background: color }} />
            <span>{short} <small>{weight}%</small></span>
          </div>)}
      </div>
      <p className="sub">{removed ? 'Residual: the other four hospitals' : 'Server average: all five hospitals'}</p>
      <Cells v={removed ? res : all} max={2.6} color="#5F6368" />
      <div className="btns"><button type="button" className="go" onClick={() => setRemoved(!removed)}>{removed ? 'Put your gradient back' : 'Subtract your gradient'}</button></div>
      <p className="say" aria-live="polite">{removed
        ? 'Subtract yours from the total and divide by four. You now have the other hospitals’ average without seeing any of their individual gradients.'
        : 'You know your own gradient and the average. Multiply the average by five to get the total for all five hospitals.'}
        <noscript> Subtract your gradient from the total and divide by four. Each remaining hospital now has a quarter of the weight.</noscript>
      </p>
    </Figure>
  );
}
