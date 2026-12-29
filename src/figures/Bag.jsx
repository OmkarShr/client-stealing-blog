import { useState } from 'react';
import { Figure, Seg } from '../parts.jsx';
import { BAG, hash, vec } from '../lib/toy.js';
import { Cells } from './shared.jsx';

const DEC = 'album bridge camera dinner engine forest garden harbor jacket kitchen lemon mirror novel orbit piano river summer ticket window yellow'.split(' ');
const VOC = [...BAG, ...DEC].sort();
const FAKE = [...DEC].sort((a, b) => hash(a) - hash(b)).slice(0, 8);

export default function Bag({ n }) {
  const [tied, setTied] = useState(0);
  const [keep, setKeep] = useState(false);
  const say = tied
    ? keep ? `All ${BAG.length} real words are in the bag, along with ${FAKE.length} that were not in the data (red). Later steps filter these out.` : 'Every word now has some gradient, so we can’t just look for the empty strips. Instead we keep the words with the largest gradients.'
    : keep ? `The bag has ${BAG.length} words. Some of them, like “biopsy” and “medication”, are already sensitive on their own.` : 'Words with an empty strip, like “album”, were not used by any of the other hospitals.';
  return (
    <Figure n={n} title="Which of these words did the other hospitals use?"
      caption={`Each strip is the gradient on one word’s embedding. We use a vocabulary of ${VOC.length} words here; a real tokenizer has around 50,000. The last word of each note is never an input, so it is not in the bag and is found separately.`}>
      <Seg label="Model type" options={['Separate embeddings (Pythia)', 'Tied embeddings (GPT-2)']} value={tied} onChange={setTied} />
      <div className="voc">
        {VOC.map((w) => {
          const real = BAG.includes(w), fake = FAKE.includes(w), kept = tied ? real || fake : real;
          if (keep && !kept) return null;
          const v = vec(w, 16).map((x) => (real ? x : tied ? x * (fake ? 0.42 : 0.2) : 0));
          return <div key={w} className={real || tied ? '' : 'z'}><span className={keep ? 'chip' + (real ? '' : ' bad') : ''}>{w}</span><Cells v={v} max={1} color="#4C35BC" thin /></div>;
        })}
      </div>
      <div className="btns"><button type="button" className="go" onClick={() => setKeep(!keep)}>{keep ? 'Show all words' : tied ? 'Keep the words with the largest gradients' : 'Keep the words with a gradient'}</button></div>
      <p className="say" aria-live="polite">{say}</p>
    </Figure>
  );
}
