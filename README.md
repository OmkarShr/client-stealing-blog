# Client stealing blog post

The companion post for [Stealing Exact Training Data from Other Clients during Federated Learning](https://arxiv.org/abs/2611.24689).

```bash
npm install
npm run dev      # live preview
npm run build    # writes one self-contained dist/index.html
```

Host `dist/index.html` anywhere that serves static files. Fonts and maths are inlined, and the text is prerendered, so the post also reads without JavaScript.

| To change | Edit |
|---|---|
| The words | `src/post.mdx` |
| Title, subtitle, date, authors, counts per round | `src/meta.js` (and the `<title>` and description tags in `index.html`) |
| The scroll intro | captions in `src/Intro.jsx`, drawing in `src/lib/scene.js` |
| A figure | `src/figures/` |
| The contents rail | `src/Rail.jsx` |
| Colours and type | the top of `src/styles.css` |

Google Sans is bundled through `@fontsource-variable/google-sans` (SIL Open Font License).
