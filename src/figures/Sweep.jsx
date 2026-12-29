import { Figure } from '../parts.jsx';
import Plot, { Legend } from './Plot.jsx';

/* [clients or sentences per client, sentences recovered], from the vector data behind Figure 7 of the paper. */
const A = [[4, 32], [8, 63], [12, 96], [16, 128], [20, 132], [32, 198], [40, 259], [48, 308], [64, 221], [80, 205], [96, 175]];
const B = [[4, 13], [8, 32], [12, 46], [16, 63], [20, 67], [32, 128], [48, 176], [64, 198], [96, 308], [128, 209], [160, 192]];
const pts = (rows, per, say) => rows.map(([k, got]) => { const m = k * per; return [(m * 8) / 768, (got / m) * 100, [say(k), `${got} of ${m} recovered, ${+((got / m) * 100).toFixed(1)}%`]]; });
const series = [
  { name: 'Adding clients (8 sentences each)', color: '#4C35BC', pts: pts(A, 8, (k) => `${k} clients × 8 sentences`) },
  { name: 'Growing batches (4 clients)', color: '#C66A00', pts: pts(B, 4, (k) => `4 clients × ${k} sentences`) },
];
export default function Sweep({ n }) {
  return (
    <Figure n={n} title="Where it falls off" caption="Sentences recovered exactly, in percent, on Pythia-160M with SST-2 and 8 tokens per sentence. Lines join the measured points.">
      <Legend series={series} />
      <Plot series={series} fx={(v) => v / 8.2} ticks={[0, 1, 2, 4, 6, 8].map((v) => [v, String(v)])} label="Exact recovery as clients or batch size grow. Both stay near 80 percent up to four times the hidden dimension, then drop to about 42 percent at 5.3 times." />
    </Figure>
  );
}
