# ASCII Lab

A browser-based ASCII art studio. Turn images and text into character artwork, style it, and export it. Everything runs locally: your images are never uploaded.

## Features

- **Image to ASCII:** PNG, JPG and WEBP, with drag and drop or paste
- **Emoji to ASCII:** type or tap any emoji
- **Video to ASCII:** export as video or GIF
- **Installable (PWA):** add to home screen, works offline after the first visit
- **Live camera:** real-time ASCII from your webcam
- **Accurate rendering:** HD shape matching, auto levels, sharpening, background auto-crop and a Braille mode
- **Controls:** detail, brightness, contrast, gamma, saturation, blur, threshold, invert, edges, dithering and mirror
- **Color:** photo colors, color fill, text and background colors, gradients
- **Text to ASCII:** real FIGlet fonts with a searchable Font Library and favorites
- **Effects:** Glitch, Matrix rain, RGB split, Wave, Noise, Scanlines and Pixelate
- **Export:** TXT, PNG, SVG, HTML, GIF and video, plus copy and share
- **Presets:** built-in styles and your own, saved in the browser
- **Responsive:** works on desktop and mobile layouts

## Tech stack

React, Vite, JavaScript, HTML Canvas, Web Workers, FIGlet.js and gifenc.

## Getting started

Requires Node.js 18 or newer.

```bash
git clone https://github.com/Vishandeveloper29/ascii-lab.git
cd ascii-lab
npm install
npm run dev
```

For a production build, run `npm run build`. The output goes to `dist/`.

## Shortcuts

| Keys | Action |
| --- | --- |
| Ctrl + O | Open an image |
| Ctrl + V | Paste an image |
| Ctrl + Shift + C | Copy the artwork |

## Project structure

```
src/
  App.jsx        image, text and preset screens
  Output.jsx     preview, effects and export
  Pages.jsx      home, font library and about
  main.jsx       entry point and error boundary
  styles.css     theme and responsive layout
  engine/
    process.js   pixels to characters
    worker.js    background conversion
    render.js    canvas and SVG rendering
    effects.js   visual effects
    text.js      FIGlet font loading and categories
    crop.js      subject auto-crop
```

## Author

[Visha](https://github.com/Vishandeveloper29)
