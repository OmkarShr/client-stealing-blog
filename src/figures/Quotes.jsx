import { Fragment } from 'react';
import { Figure } from '../parts.jsx';

/* {x} masks a personal detail. The attack recovered the original text in full. */
const Q = [
  ['Personal', ['{name} {address} Houston TX {zip} Work {phone}…', '{name} Enron Volume Management {phone}']],
  ['Financial', ['It appears that this deal, once complete will be approximately $80k positive.', 'my 2001 budget proposal, as cleaned up by accounting. As it does contain salary…']],
  ['Medical', ['Thanks. I went to see Dr. {name} this am.', 'Fine - how are you? Baby not turning over yet because he’s big!!!']],
  ['Legal', ['This e-mail is confidential and may well also be legally privileged. If you…', 'Thanks {name} - {name} please could you put a Power of Attorney in place']],
];
const Masked = ({ t }) => t.split(/(\{\w+\})/).map((p, i) => (/^\{/.test(p) ? <mark key={i} className="mask">{p.slice(1, -1)}</mark> : <Fragment key={i}>{p}</Fragment>));

export default function Quotes({ n }) {
  return (
    <Figure n={n} title="Emails recovered from one averaged gradient"
      caption="Recovered from the public Enron email dataset with the same setup: Pythia-160M, four clients, 32 emails each, cut off at 16 tokens. The attack returns every token. We masked names, addresses and phone numbers for this post.">
      {Q.map(([h, l]) => <div className="q" key={h}><b>{h}</b><div>{l.map((t) => <p key={t}><Masked t={t} /></p>)}</div></div>)}
    </Figure>
  );
}
