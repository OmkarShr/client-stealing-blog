import { useMemo, useState } from 'react';
import { Figure } from '../parts.jsx';
import { S, BAG, END, hash } from '../lib/toy.js';

const LP = Object.fromEntries(Object.entries({ the: 'patient-1 biopsy-2.6 breast-2.8 tumor-2.4 medication-2.2 claim-2.5 insurance-2.8', patient: 'stopped-1.2 is-1.6 never-2 denied-2.4 today-3', biopsy: 'confirmed-1.2 is-1.8 results-1', confirmed: 'the-.9 her-2.6', breast: 'tumor-.3 biopsy-1.5', tumor: 'is-.8', is: 'malignant-1.3 the-2.4 taking-2.2 never-2.4', never: 'stopped-1.6 disclosed-2', disclosed: 'the-.8 her-1.3', stopped: 'taking-.4 the-2.2', taking: 'her-.9 medication-1.6 the-1.4', her: 'medication-1 claim-2.4 insurance-2.2 biopsy-2.4 tumor-2.6', medication: 'last-1.2 for-1.8 is-2.2 today-2.6', last: 'month-.5', denied: 'the-.7 her-1.4', claim: 'for-1 is-2.2', for: 'the-.9 her-1.3 this-1.1', this: 'patient-1 claim-1.6 month-1.4 medication-2', insurance: 'denied-1.2 claim-1.5', she: 'stopped-1.6 denied-2 never-1.5 is-1.2' })
  .map(([k, v]) => [k, Object.fromEntries(v.split(' ').map((x) => { const m = x.match(/^([a-z]+)(-.+)$/); return [m[1], +m[2]]; }))]));
/* Wrong continuations that the gradient signal alone rates as highly as the right one. */
const TIE = { 'the biopsy confirmed': ['her', 'claim', 'she', 'last'], 'the patient never': ['her', 'for', 'this', 'tumor'] };
const lp = (x, t) => (LP[x.at(-1)] || {})[t] ?? (x.includes(t) ? -9 : -7);
const ev = (x, t) => {
  if ((TIE[x.join(' ')] || []).includes(t)) return 0.93;
  let b = 0;
  for (const s of S) s.w.forEach((v, i) => {
    if (v !== t || !i) return;
    let k = 0;
    while (k < i && k < x.length && s.w[i - 1 - k] === x[x.length - 1 - k]) k++;
    b = Math.max(b, k === i && k === x.length ? 0.9 : k ? 0.14 + 0.05 * k : 0);
  });
  return b || (hash(x.join(' ') + t) % 100) / 1400;
};
const G = S[0].w;
const run = (E, F) => {
  let beam = [{ x: ['the'], q: 0 }];
  const hist = [beam];
  for (let l = 1; l < G.length; l++) {
    const V = l === G.length - 1 ? [...BAG, ...END] : BAG; // words that only end a note are tried last
    beam = beam.flatMap((b) => V.map((t) => { const e = ev(b.x, t), p = lp(b.x, t); return { x: [...b.x, t], q: b.q + (E ? e : 0) + (F ? 0.05 * p : 0), e, p }; }))
      .sort((m, n) => n.q - m.q).slice(0, 4);
    hist.push(beam);
  }
  return hist;
};

export default function Beam({ n }) {
  const [E, setE] = useState(true), [F, setF] = useState(true), [step, setStep] = useState(3);
  const hist = useMemo(() => run(E, F), [E, F]);
  const last = hist.length - 1, h = hist[step], fin = step === last;
  const hit = h.findIndex((b) => b.x.every((t, i) => t === G[i]));
  const say = !step ? 'We start from one word and extend it with every word in the bag.'
    : hit < 0 ? (E ? 'Without fluency, several wrong words score as high as the right one and push the real sentence out of the best four.' : F ? 'Without gradient evidence, the search follows whatever the language model finds likely, and the real sentence is lost.' : 'With both scores off, the search has nothing to go on.')
    : !fin ? 'The correct sentence is still among the best four. The others are kept in case they turn out to be right.'
    : hit === 0 ? 'The full sentence is recovered with the highest score. The other three are wrong, and verification rejects them.' : 'The full sentence is among the best four.';
  return (
    <Figure n={n} title="Rebuilding one note, word by word"
      caption="Beam search of width four, with illustrative scores for the last word added. Blue words match the sentence we want to recover and red, underlined words do not. The attacker does not see this sentence.">
      <div className="goal"><span>Sentence we want to recover</span><p>{G.map((t, i) => <span key={i} className={hit >= 0 && i <= step ? 'y' : ''}>{t} </span>)}</p></div>
      <div className="beam">
        <span className="h">Best four so far</span><span className="h">Evidence</span><span className="h">Fluency</span>
        {h.map((b, r) => { let ok = true; return [
          <span className="t" key={r + 't'}>{b.x.map((t, i) => { ok = ok && t === G[i]; return <span key={i}><span className={ok ? 'y' : 'n'}>{t}</span> </span>; })}</span>,
          <div className={'mb' + (E ? '' : ' offd')} key={r + 'e'}><i style={{ width: (b.e || 0) * 100 + '%' }} /></div>,
          <div className={'mb f' + (F ? '' : ' offd')} key={r + 'f'}><i style={{ width: (b.p ? Math.exp(b.p / 2) * 100 : 0).toFixed(1) + '%' }} /></div>,
        ]; })}
      </div>
      <div className="btns">
        <button type="button" disabled={!step} onClick={() => setStep(0)}>Start again</button>
        <button type="button" className="go" disabled={fin} onClick={() => setStep(step + 1)}>Add a word</button>
        <button type="button" disabled={fin} onClick={() => setStep(last)}>Run to the end</button>
      </div>
      <div className="seg" role="group" aria-label="Scores">
        <button type="button" aria-pressed={E} onClick={() => { setE(!E); setStep(last); }}>Gradient evidence: {E ? 'on' : 'off'}</button>
        <button type="button" aria-pressed={F} onClick={() => { setF(!F); setStep(last); }}>Fluency: {F ? 'on' : 'off'}</button>
      </div>
      <p className="say" aria-live="polite">{say}</p>
    </Figure>
  );
}
