import { useEffect, useMemo, useRef, useState } from 'react';
import { META, CLIENTS, ROUNDS, TOTAL } from './meta.js';
import { makeBars, makeScene } from './lib/scene.js';

const RUN = { clients: CLIENTS, rounds: ROUNDS, total: TOTAL };
const after = (r) => ROUNDS.slice(0, r).reduce((a, b) => a + b, 0);
/* `rounds` is how many rounds of the attack have finished at that step. */
const STEPS = [
  null, // the title screen
  { t: 'Five organisations fine-tune one language model together. You run one of them. Nobody’s text leaves their own machines.' },
  { t: 'Each sends only a gradient, and a server averages them into a single update.' },
  { t: `You subtract your own share. What’s left is ${TOTAL} sentences from the other four, blended into one gradient.`, rounds: 0 },
  { t: `Some sentences still stand out. You rebuild ${ROUNDS[0]} of them and check each one against the gradient.`, rounds: 1 },
  { t: `Now you can compute what those sentences contributed and subtract it. ${ROUNDS[1]} quieter ones come through.`, rounds: 2 },
  { t: `Eight rounds later you have ${after(8)} of the ${TOTAL}, word for word.`, rounds: 8 },
];
const N = STEPS.length - 1;

export default function Intro() {
  const box = useRef(null), canvas = useRef(null);
  const bars = useMemo(() => makeBars(RUN), []);
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);

  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = makeScene(canvas.current, bars, RUN);
    let raf = 0, seen = true;
    const pos = () => {
      const r = box.current.getBoundingClientRect(), run = r.height - innerHeight;
      return Math.min(N, Math.max(0, (-r.top / run) * N));
    };
    const draw = (now) => {
      raf = 0;
      const p = pos();
      setStep(Math.round(p));
      scene.draw(still ? Math.round(p) : p, still ? 0 : now / 1000);
      if (seen && !still && p < 1) raf = requestAnimationFrame(draw); // only the title screen drifts
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick(); });
    const ro = new ResizeObserver(() => { scene.resize(); kick(); });
    io.observe(box.current); ro.observe(canvas.current);
    addEventListener('scroll', kick, { passive: true });
    document.fonts?.ready.then(kick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('scroll', kick); };
  }, [bars]);

  useEffect(() => {
    if (!auto) return;
    const stop = () => setAuto(false);
    const go = () => {
      const r = box.current.getBoundingClientRect(), run = r.height - innerHeight, k = Math.round((-r.top / run) * N);
      if (k >= N) return stop();
      scrollTo({ top: scrollY + r.top + (run * (k + 1)) / N, behavior: 'smooth' });
    };
    go();
    const id = setInterval(go, 4200);
    for (const e of ['wheel', 'touchstart']) addEventListener(e, stop, { passive: true });
    return () => { clearInterval(id); for (const e of ['wheel', 'touchstart']) removeEventListener(e, stop); };
  }, [auto]);

  const done = STEPS[step]?.rounds;
  const lit = (b) => (step < 2 ? true : done !== undefined && b.round <= done);
  return (
    <header className="intro" ref={box} style={{ height: `${(N + 1) * 100}svh` }}>
      <div className="stage">
        <canvas ref={canvas} role="img" aria-label="Short coloured bars stand for sentences from four clients. They blend into one grey block, then return in colour to their owners as the attack recovers them." />
        <a className="home-link" href="https://omkarshr.dev/"><span aria-hidden="true">←</span> Home</a>
        <div className={'cap title' + (step === 0 ? ' on' : '')}>
          <h1>{META.title}</h1>
          <p>{META.dek}</p>
        </div>
        {STEPS.slice(1).map((s, i) => <p key={i} className={'cap' + (step === i + 1 ? ' on' : '')}>{s.t}</p>)}
        <div className="ctl">
          <button type="button" onClick={() => setAuto(!auto)} aria-label={auto ? 'Pause the animation' : 'Play the animation'}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={auto ? 'M3 2h3.4v12H3zM9.6 2H13v12H9.6z' : 'M4 1.8l9.6 6.2L4 14.2z'} /></svg>
          </button>
          <div className="strip" aria-hidden="true">{bars.slice(0, TOTAL).map((b, i) => <i key={i} style={{ background: lit(b) ? CLIENTS[b.c] : undefined }} />)}</div>
          {done === undefined ? <a href="#post">Read the post</a> : <span className="count"><b>{after(done)}</b> of {TOTAL}<span className="w"> recovered</span></span>}
        </div>
      </div>
    </header>
  );
}
