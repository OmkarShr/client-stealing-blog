// Writes the rendered post into dist/index.html, so it reads without JavaScript
// and search engines see the full text.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const { render } = await import(pathToFileURL(resolve('.ssr/entry-server.js')));
const html = readFileSync('dist/index.html', 'utf8');
if (!html.includes('<!--app-->')) throw new Error('dist/index.html has no <!--app--> marker');
writeFileSync('dist/index.html', html.replace('<!--app-->', () => render()));
rmSync('.ssr', { recursive: true, force: true });
console.log('Prerendered dist/index.html');
