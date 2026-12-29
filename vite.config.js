import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import mdx from '@mdx-js/rollup';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkSmartypants from 'remark-smartypants';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import { viteSingleFile } from 'vite-plugin-singlefile';

// KaTeX ships every font three times. Browsers only need the woff2 copy.
const katexWoff2Only = {
  name: 'katex-woff2-only',
  enforce: 'pre',
  transform(code, id) {
    if (id.includes('katex.min.css')) return code.replace(/,\s*url\([^)]*\.(?:woff|ttf)\)\s*format\([^)]*\)/g, '');
  },
};

export default defineConfig(({ isSsrBuild }) => ({
  base: './',
  plugins: [
    katexWoff2Only,
    { enforce: 'pre', ...mdx({ remarkPlugins: [remarkGfm, remarkMath, remarkSmartypants], rehypePlugins: [rehypeSlug, rehypeKatex] }) },
    react(),
    // The client build is one self-contained index.html, fonts included.
    !isSsrBuild && viteSingleFile(),
  ],
}));
