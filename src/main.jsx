import { hydrateRoot, createRoot } from 'react-dom/client';
import App from './App.jsx';
import 'katex/dist/katex.min.css';
import './styles.css';

const root = document.getElementById('root');
if (root.firstElementChild) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
