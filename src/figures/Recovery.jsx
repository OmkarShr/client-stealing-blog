import { useState } from 'react';
import { Figure, Seg } from '../parts.jsx';
import Plot, { Legend } from './Plot.jsx';

const M = [
  ['Pythia-160M', '#4C35BC', [1 / 3, 4 / 3, 8 / 3, 32 / 3, 64 / 3, 128 / 3, 256 / 3]],
  ['Pythia-410M', '#C66A00', [0.25, 1, 2, 8, 16, 32, 64]],
  ['GPT-J-6B', '#006B71', [1 / 16, 0.25, 0.5, 2, 4, 8, 16]],
];
/* From the vector data behind Figures 4 to 6 of the paper. */
const D = {
  Enron: [[90.6, 96.9, 96.1, 12, 0, 0, 0], [100, 98.4, 93.8, 20.2, 3.4, 0, 0], [96.9, 89.1, 64.8, 13.7, 3.8, 1, 0.2]],
  'SST-2': [[100, 100, 78.1, 13.8, 0, 0, 0], [100, 84.4, 64.8, 17.8, 2.1, 0, 0], [96.9, 31.2, 39.8, 12, 2.1, 0.3, 0]],
  PubMed: [[100, 100, 91.4, 18.8, 0, 0, 0], [100, 95.3, 82.8, 26.3, 0, 0, 0], [90.6, 100, 57.8, 18.8, 3.2, 0.7, 0.1]],
};
const K = Object.keys(D), TK = [256, 1024, 2048, 8192, 16384, 32768, 65536], num = (v) => v.toLocaleString('en-US');
const ratio = (r) => (r < 1 ? '1/' + Math.round(1 / r) : +r.toFixed(1)) + '×';

export default function Recovery({ n }) {
  const [ds, setDs] = useState(0);
  const series = M.map(([name, color, xs], j) => ({ name, color, pts: xs.map((x, i) => [x, D[K[ds]][j][i], [`${name} at ${ratio(x)}`, `${D[K[ds]][j][i]}% recovered, ${num(TK[i])} tokens`]]) }));
  return (
    <Figure n={n} title="Three models, three datasets" caption="Sentences recovered exactly, in percent, on a log scale. DAGER, FILM and SOMP are at zero throughout.">
      <Seg label="Dataset" options={K} value={ds} onChange={setDs} />
      <Legend series={series} />
      <Plot series={series} fx={(v) => (Math.log2(v) + 4.3) / 11} ticks={[[1 / 16, '1/16'], [1 / 4, '1/4'], [1, '1'], [4, '4'], [16, '16'], [64, '64']]} label={`Exact recovery on ${K[ds]} against tokens divided by hidden dimension. The same values are in the table below.`} />
      <details className="tbl"><summary>Show as a table</summary>
        <table><thead><tr><th>Tokens</th>{M.map((m) => <th key={m[0]}>{m[0]}</th>)}</tr></thead>
          <tbody>{TK.map((v, i) => <tr key={v}><td>{num(v)}</td>{M.map((m, j) => <td key={j}>{D[K[ds]][j][i]}%</td>)}</tr>)}</tbody></table>
      </details>
    </Figure>
  );
}
