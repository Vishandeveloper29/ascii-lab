import{useEffect,useState}from'react';
import{art,NAMES,CATS,category}from'./engine/text.js';
function Card({name,sample,fav,toggle,use}){
 const[t,setT]=useState('Loading…');
 useEffect(()=>{let on=true;art(name,sample||name).then(l=>on&&setT(l.join('\n')),()=>on&&setT('Preview failed'));return()=>{on=false}},[name,sample]);
 return<article className="card"><pre>{t}</pre><div><b>{name}</b><small>{category(name)}</small>{toggle&&<button aria-label="Favorite" onClick={()=>toggle(name)}>{fav?'★':'☆'}</button>}<button onClick={()=>use(name)}>Use font</button></div></article>;
}
export function Fonts({favs,toggle,use,recent}){
 const[q,setQ]=useState(''),[cat,setCat]=useState('All'),[sample,setSample]=useState(''),[n,setN]=useState(12);
 const list=(cat==='Favorites'?favs:cat==='Recent'?recent:NAMES).filter(f=>(['All','Favorites','Recent'].includes(cat)||category(f)===cat)&&f.toLowerCase().includes(q.toLowerCase()));
 return<main className="page"><h2>Font library</h2>
  <div className="bar"><input placeholder="Search fonts" value={q} onChange={e=>setQ(e.target.value)}/><input placeholder="Preview text" maxLength={20} value={sample} onChange={e=>setSample(e.target.value)}/>
   <select aria-label="Category" value={cat} onChange={e=>{setCat(e.target.value);setN(12)}}>{['All','Favorites','Recent',...CATS].map(c=><option key={c}>{c}</option>)}</select>
   <button onClick={()=>use(NAMES[Math.random()*NAMES.length|0])}>Random font</button></div>
  {!list.length&&<p>No fonts here yet.</p>}
  <div className="grid">{list.slice(0,n).map(f=><Card key={f} name={f} sample={sample} fav={favs.includes(f)} toggle={toggle} use={use}/>)}</div>
  {n<list.length&&<button onClick={()=>setN(n+12)}>Show more ({list.length-n})</button>}
 </main>;
}
export function Home({go,open,styles,apply,use,presets}){
 return<main className="page"><h2 className="hero">Create Art With Characters.</h2><p>Transform images and typography into expressive ASCII artwork.</p>
  <div className="bar"><button className="primary" onClick={open}>Start creating</button><button onClick={()=>go('Fonts')}>Explore tools</button></div>
  <div className="grid"><Card name="ANSI Shadow" sample="ASCII" use={use}/><Card name="Slant" sample="Lab" use={use}/></div>
  <p>Image and text to ASCII, {NAMES.length} fonts, effects, presets, and TXT, PNG, SVG, HTML and GIF export. Everything runs in your browser.</p>
  <h3>Popular styles</h3><div className="bar">{Object.keys(styles).map(n=><button key={n} onClick={()=>apply(styles[n])}>{n}</button>)}</div>
  <h3>Your presets</h3><div className="bar">{Object.keys(presets).length?Object.keys(presets).map(n=><button key={n} onClick={()=>apply(presets[n])}>{n}</button>):<p>Save settings in Presets and they show up here.</p>}</div>
 </main>;
}
export const About=()=><main className="page"><h2>About ASCII Lab</h2><p>A browser-based ASCII art studio built with React, Vite and FIGlet.js. Your images never leave your device.</p>
 <h3>Shortcuts</h3><p>Ctrl+O opens an image. Ctrl+V pastes one. Ctrl+Shift+C copies the artwork.</p><h3>Tips</h3><p>Use a sharp photo with a plain background. Raise Detail for more definition.</p></main>;
