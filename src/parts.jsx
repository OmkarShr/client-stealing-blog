import { useState } from 'react';
import { META } from './meta.js';

/* A tinted panel: what it shows on the left, the thing itself on the right. */
export function Figure({ n, title, legend, caption, children }) {
  return (
    <figure className="fig" id={'figure-' + n}>
      <figcaption><span>Figure {n}</span><h4>{title}</h4><p>{caption}</p></figcaption>
      <div className="show">{legend}{children}</div>
    </figure>
  );
}

/* The attack's five steps really are a sequence, so their headings carry a number. */
export const Step = ({ k, children }) => <div className="step"><span>{k}</span>{children}</div>;

const Bars = ({ on, of, color }) => <div className="tally" aria-hidden="true">{Array.from({ length: of }, (_, i) => <i key={i} style={{ background: i < on ? color : undefined }} />)}</div>;
export const Findings = ({ children }) => <div className="finds">{children}</div>;
export const Finding = ({ big, share, color, children }) => (
  <div className="find"><b>{big}</b><div>{children}<Bars on={Math.round(share * 64)} of={64} color={color} /></div></div>
);

export const Seg = ({ options, value, onChange, label }) => (
  <div className="seg" role="group" aria-label={label}>
    {options.map((o, i) => <button key={o} type="button" aria-pressed={i === value} onClick={() => onChange(i)}>{o}</button>)}
  </div>
);

export const Details = ({ title, children }) => (
  <details className="more"><summary>{title}</summary><div>{children}</div></details>
);

export const Byline = () => (
  <div className="byline">
    <p>{META.date}</p>
    <p>
      <cite style={{ display: 'block', font: '500 18px/1.3 var(--sans)', marginBottom: 12, textWrap: 'balance' }}>Stealing Exact Training Data from Other Clients during Federated Learning</cite>
      {META.authors}
    </p>
    <p>{META.affiliations}</p>
    <p className="links"><a href={META.paper}>Paper</a><a href={META.code}>Code</a></p>
  </div>
);

const BIB = `@misc{shrikanth2026stealingexacttrainingdata,
  title={Stealing Exact Training Data from Other Clients during Federated Learning},
  author={Omkar Shrikanth and Soham Dambalkar and Parag Jyoti Pal and Advik Raj Basani and Arnab K. Paul},
  year={2026},
  eprint={2611.24689},
  archivePrefix={arXiv},
  primaryClass={cs.LG},
  url={https://arxiv.org/abs/2611.24689},
}`;

export function Citation() {
  const [msg, setMsg] = useState('Copy');
  const copy = async () => {
    try { await navigator.clipboard.writeText(BIB); setMsg('Copied'); } catch { setMsg('Select the text to copy it'); }
    setTimeout(() => setMsg('Copy'), 2000);
  };
  return <div className="cite"><button type="button" onClick={copy} aria-live="polite">{msg}</button><pre tabIndex={0}>{BIB}</pre></div>;
}
