import { Figure } from '../parts.jsx';
import { TOTAL } from '../meta.js';
const R = [['No defence', 100], ['Gradient clipping', 100], ['More local steps, other learning rates', 100], ['Size-weighted averaging', 101], ['FedAdam on the server', 0], ['Gaussian noise', 0]];
export default function Defences({ n }) {
  return (
    <Figure n={n} title="Sentences still recovered, of 128" caption="Same run as Figure 1. The local-training row covers 20 combinations of step count and learning rate, all with the same result.">
      {R.map(([l, v]) => <div className="br" key={l}><span>{l}</span><div className="t"><i style={{ width: (v / TOTAL) * 100 + '%' }} /></div><b>{v}</b></div>)}
    </Figure>
  );
}
