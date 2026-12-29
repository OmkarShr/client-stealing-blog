import Intro from './Intro.jsx';
import Rail from './Rail.jsx';
import Post from './post.mdx';
import * as parts from './parts.jsx';
import RoundsChart from './figures/RoundsChart.jsx';
import Quotes from './figures/Quotes.jsx';
import Residual from './figures/Residual.jsx';
import Bag from './figures/Bag.jsx';
import Beam from './figures/Beam.jsx';
import Verify from './figures/Verify.jsx';
import Peel from './figures/Peel.jsx';
import Recovery from './figures/Recovery.jsx';
import Sweep from './figures/Sweep.jsx';
import Defences from './figures/Defences.jsx';

const components = { ...parts, RoundsChart, Quotes, Residual, Bag, Beam, Verify, Peel, Recovery, Sweep, Defences };

export default function App() {
  return (
    <>
      <Intro />
      <Rail />
      <main id="post"><Post components={components} /></main>
      <footer className="post-footer"><a className="home-link" href="https://omkarshr.dev/"><span aria-hidden="true">←</span> Home</a></footer>
    </>
  );
}
