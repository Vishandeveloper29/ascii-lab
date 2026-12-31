# ASCII Lab
Run: `npm install` then `npm run dev` (Node 18+). Build: `npm run build`.

- `src/engine/process.js`: pixels to characters (tone, edges, dithering)
- `src/engine/worker.js`: runs it off the main thread
- `src/engine/render.js`: canvas, SVG and download helpers
- `src/App.jsx`: image, text and preset screens
- `src/Output.jsx`: preview and export

Shortcuts: Ctrl+O opens an image, Ctrl+Shift+C copies. Preview updates live.
