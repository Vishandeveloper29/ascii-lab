import { useEffect, useRef, useState } from 'react';
import { draw, toSVG, download } from './engine/render.js';
import { GIFEncoder, quantize, applyPalette } from 'gifenc';
import { EFFECTS, apply } from './engine/effects.js';
export default function Output({ art, style, say, original }) {
    const cv = useRef(), box = useRef(), [zoom, setZoom] = useState(100), [fx, setFx] = useState('None'), [power, setPower] = useState(50), [anim, setAnim] = useState(false), [orig, setOrig] = useState(false), base = useRef(document.createElement('canvas'));
    const text = art ? art.lines.join('\n') : '', ok = !!text.trim();
    useEffect(() => { if (!art) return; draw(base.current, art, style); let f, last = 0; const loop = now => { if (!anim || now - last > 50) { last = now; apply(cv.current, base.current, fx, power, now / 1000) } if (anim) f = requestAnimationFrame(loop) }; f = requestAnimationFrame(loop); return () => cancelAnimationFrame(f) }, [art, style, fx, power, anim]);
    const gif = async () => {
        say('Making GIF…'); const k = Math.min(1, 640 / base.current.width), f = document.createElement('canvas'), c = document.createElement('canvas'); c.width = base.current.width * k; c.height = base.current.height * k; const x = c.getContext('2d', { willReadFrequently: true }), g = GIFEncoder();
        for (let i = 0; i < (fx === 'None' ? 1 : 20); i++) { apply(f, base.current, fx, power, i / 10); x.drawImage(f, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height).data, p = quantize(d, 128); g.writeFrame(applyPalette(d, p), c.width, c.height, { palette: p, delay: 100 }); await new Promise(r => setTimeout(r)) }
        g.finish(); download(new Blob([g.bytes()], { type: 'image/gif' }), 'ascii.gif'); say('GIF saved')
    };
    const share = () => cv.current.toBlob(async b => { const files = [new File([b], 'ascii.png', { type: 'image/png' })]; if (!navigator.canShare?.({ files })) return say('Sharing not supported here, use PNG'); try { await navigator.share({ files }) } catch { } });
    const record = () => { if (!window.MediaRecorder) return say('Recording not supported'); setAnim(true); const r = new MediaRecorder(cv.current.captureStream(20)), parts = []; r.ondataavailable = e => parts.push(e.data); r.onstop = () => download(new Blob(parts, { type: r.mimeType }), r.mimeType.includes('mp4') ? 'ascii.mp4' : 'ascii.webm'); r.start(); say('Recording 4 seconds'); setTimeout(() => r.stop(), 4000) };
    const copy = () => ok && navigator.clipboard.writeText(text).then(() => say('Copied'), () => say('Copy failed'));
    useEffect(() => { const k = e => { if (e.ctrlKey && e.shiftKey && e.code === 'KeyC') { e.preventDefault(); copy() } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) });
    const save = { TXT: () => download(text, 'ascii.txt', 'text/plain'), PNG: () => cv.current.toBlob(b => b ? download(b, 'ascii.png') : say('PNG failed')), SVG: () => download(toSVG(art, style), 'ascii.svg', 'image/svg+xml'), HTML: () => download(`<!doctype html><meta charset="utf-8"><body style="margin:0;background:${style.clear ? 'transparent' : style.bg}">${toSVG(art, style)}`, 'ascii.html', 'text/html') };
    return <section className="out">
        <div className="bar">{original && <button onClick={() => setOrig(!orig)}>{orig ? 'Show ASCII' : 'Show original'}</button>}<button disabled={!ok} onClick={share}>Share</button><button disabled={!ok} onClick={copy}>Copy</button>
            {Object.entries(save).map(([n, f]) => <button key={n} disabled={!ok} onClick={() => { f(); say(n + ' saved') }}>{n}</button>)}
            <select aria-label="Effect" value={fx} onChange={e => setFx(e.target.value)}>{EFFECTS.map(v => <option key={v}>{v}</option>)}</select><label>Strength <input type="range" value={power} onChange={e => setPower(+e.target.value)} /></label><label><input type="checkbox" checked={anim} onChange={e => setAnim(e.target.checked)} />Animate</label><button disabled={!ok} onClick={record}>Record video</button><button disabled={!ok} onClick={gif}>GIF</button>
            <label>Zoom <input type="range" min="25" max="300" value={zoom} onChange={e => setZoom(+e.target.value)} /></label>
            <button onClick={() => box.current.requestFullscreen?.()}>Fullscreen</button></div>
        <div className="stage" ref={box}>{orig && original && <img src={original} alt="Original" />}{art ? <canvas ref={cv} style={{ width: zoom + '%', display: orig && original ? 'none' : 'block' }} /> : <p>Your artwork will appear here.</p>}</div>
    </section>;
}
