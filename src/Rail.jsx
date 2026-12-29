import { useEffect, useState } from 'react';
import { CLIENTS } from './meta.js';

/* Contents as a stack of sentence bars. Each one gets its colour back once you have read that far. */
export default function Rail() {
  const [secs, setSecs] = useState([]);
  const [cur, setCur] = useState(-1);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const hs = [...document.querySelectorAll('main h2[id]:not(.sr-only)')];
    setSecs(hs.map((h) => ({ id: h.id, t: h.textContent })));
    const main = document.querySelector('main');
    const upd = () => {
      let k = -1;
      hs.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * 0.4) k = i; });
      if (scrollY + innerHeight > document.documentElement.scrollHeight - 40) k = hs.length - 1;
      setCur(k); setOn(main.getBoundingClientRect().top < innerHeight * 0.5);
    };
    upd();
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd);
    return () => { removeEventListener('scroll', upd); removeEventListener('resize', upd); };
  }, []);
  return (
    <nav className={'rail' + (on ? ' on' : '')} aria-label="Contents">
      {secs.map((s, i) => (
        <a key={s.id} href={'#' + s.id} aria-current={i === cur ? 'true' : undefined}>
          <i style={{ width: 20 + ((i * 7) % 5) * 4, background: i <= cur ? CLIENTS[i % 4] : undefined }} /><span>{s.t}</span>
        </a>
      ))}
    </nav>
  );
}
