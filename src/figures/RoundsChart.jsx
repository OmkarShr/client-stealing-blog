import { Figure } from '../parts.jsx';
import { ROUNDS, TOTAL } from '../meta.js';

export default function RoundsChart({ n }) {
  let sum = 0;
  const rows = ROUNDS.map((k) => { const prev = sum; sum += k; return { k, prev, sum }; });
  return (
    <Figure n={n} title="Sentences recovered after each round, of 128"
      legend={<div className="lg"><span><i style={{ background: '#1A73E8' }} />New this round</span><span><i style={{ background: '#AECBFA' }} />Recovered earlier</span></div>}
      caption="One run on Pythia-160M with SST-2 movie reviews: four clients, 32 sentences each, 16 tokens per sentence.">
      <div className="rounds">
        {rows.map((r, i) => (
          <div key={i} className="col" title={`Round ${i + 1}: ${r.k} new, ${r.sum} in total`}>
            <div className="stack">
              <b>{r.sum}</b>
              <i style={{ height: (r.k / TOTAL) * 100 + '%', background: '#1A73E8' }} />
              {r.prev > 0 && <i className="was" style={{ height: (r.prev / TOTAL) * 100 + '%' }} />}
            </div>
            <span><em>Round </em>{i + 1}</span><small>+{r.k}</small>
          </div>
        ))}
      </div>
    </Figure>
  );
}
