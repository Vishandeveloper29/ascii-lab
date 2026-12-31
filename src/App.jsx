import{useEffect,useMemo,useRef,useState}from'react';
import{art,NAMES}from'./engine/text.js';
import{Home,Fonts,About}from'./Pages.jsx';
import{SETS,convert,makeGlyphs,CX,CY}from'./engine/process.js';
import{GRADIENTS}from'./engine/render.js';
import{cropBox}from'./engine/crop.js';
import Webcam from'./Webcam.jsx';
import Video from'./Video.jsx';
import Output from'./Output.jsx';
const BASE={width:160,auto:true,sharpness:60,shape:true,brightness:0,contrast:100,gamma:1,saturation:100,blur:0,threshold:0,invert:false,edges:false,dither:false,color:false,crop:true,flip:false,chars:SETS.Full};
const LOOK={fg:'#f5f5f5',bg:'#000000',fill:25,gradient:'None',clear:false,size:12,stops:['#54d17a','#5fafff']};
const PHOTO={...BASE,color:true,gamma:1.3,width:150};
const STARTERS={'Photo match':{o:PHOTO,s:LOOK},'Braille HD':{o:{...BASE,chars:'braille',dither:true,width:180},s:LOOK},Matrix:{o:{...BASE,chars:SETS.Binary,shape:false,dither:true},s:{...LOOK,fg:'#39ff88'}},Newspaper:{o:{...BASE,chars:SETS.Dots,shape:false,dither:true,invert:true},s:{...LOOK,fg:'#111111',bg:'#e8e4d8'}},Outline:{o:{...BASE,edges:true},s:LOOK},Blocks:{o:{...BASE,chars:SETS.Blocks,shape:false,color:true},s:LOOK},Rainbow:{o:BASE,s:{...LOOK,gradient:'Rainbow'}},'Classic black and white':{o:BASE,s:LOOK},'Dense portrait':{o:{...BASE,width:180,chars:SETS.Full},s:LOOK},'Terminal green':{o:BASE,s:{...LOOK,fg:'#54d17a'}},'Color portrait':{o:{...BASE,color:true,chars:SETS.Full},s:LOOK},'High contrast':{o:{...BASE,contrast:180},s:LOOK}};
const read=()=>{try{return JSON.parse(localStorage.getItem('ascii-presets'))||{}}catch{return{}}};
const Slider=({label,v,set,min,max,step=1})=><label>{label}<span>{v}</span><input type="range" {...{min,max,step}} value={v} onChange={e=>set(+e.target.value)}/></label>;
const Check=({label,v,set})=><label className="check"><input type="checkbox" checked={v} onChange={e=>set(e.target.checked)}/>{label}</label>;

export default function App(){
 const[tab,setTab]=useState('Home'),[mode,setMode]=useState('Balanced'),[busy,setBusy]=useState(false),[emo,setEmo]=useState(''),[ms,setMs]=useState(0),[recent,setRecent]=useState([]),[o,setO]=useState(PHOTO),[s,setS]=useState(LOOK);
 const[img,setImg]=useState(null),[imgArt,setImgArt]=useState(null),[textArt,setTextArt]=useState(null);
 const[text,setText]=useState('ASCII Lab'),[font,setFont]=useState('Standard'),[q,setQ]=useState(''),[layout,setLayout]=useState('default'),[align,setAlign]=useState('left'),[wrap,setWrap]=useState(120);
 const[user,setUser]=useState(read),[favs,setFavs]=useState(()=>{try{return JSON.parse(localStorage.getItem('ascii-favs'))||[]}catch{return[]}}),[name,setName]=useState(''),[msg,setMsg]=useState('');
 const file=useRef(),worker=useRef(),job=useRef(0),t0=useRef(0),timer=useRef();
 const say=m=>{setMsg(m);clearTimeout(timer.current);timer.current=setTimeout(()=>setMsg(''),2200)};
 const up=(k,v)=>setO(x=>({...x,[k]:v})),look=(k,v)=>setS(x=>({...x,[k]:v}));
 const load=async f=>{if(!f)return;if(!/image\/(png|jpe?g|webp)/.test(f.type)||f.size>25e6)return say('Use a PNG, JPG or WEBP under 25 MB');
  const url=URL.createObjectURL(f),el=new Image();el.src=url;
  try{await el.decode();setImg({el,url,name:f.name,size:f.size});setTab('Image')}catch{URL.revokeObjectURL(url);say('Could not read that image')}};
 const emoji=async v=>{if(!v.trim())return say('Type an emoji first');
  const ch=[...new Intl.Segmenter().segment(v.trim())][0].segment,c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');
  x.font='400px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(ch,256,276,500);
  const url=c.toDataURL(),el=new Image();el.src=url;await el.decode();setImg({el,url,name:'Emoji '+ch,size:url.length*.75})};
 useEffect(()=>()=>{img&&URL.revokeObjectURL(img.url)},[img]);
 useEffect(()=>{try{const w=new Worker(new URL('./engine/worker.js',import.meta.url),{type:'module'});
  w.onmessage=({data})=>{if(data.id!==job.current)return;setBusy(false);setMs(Math.round(performance.now()-t0.current));data.error?say(data.error):setImgArt(data.r)};
  w.onerror=()=>say('Worker failed, reload the page');worker.current=w;return()=>{w.terminate();worker.current=null}}catch{}},[]);
 useEffect(()=>{if(!img){job.current++;setImgArt(null);return}
  const t=setTimeout(async()=>{await document.fonts.load('10px "JetBrains Mono"').catch(()=>{});const{el}=img,[sx,sy,sw,sh]=o.crop?cropBox(el):[0,0,el.width,el.height],cols=Math.min(300,Math.round(o.width*(mode==='Fast'?.6:mode==='High'?1.4:1))),rows=Math.max(1,Math.min(300,Math.round(cols*sh/sw*.6))),w=cols*CX,h=rows*CY;
   const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});
   x.filter=`blur(${o.blur}px) saturate(${o.saturation}%)`;x.imageSmoothingQuality='high';if(o.flip){x.translate(w,0);x.scale(-1,1)}x.drawImage(el,sx,sy,sw,sh,0,0,w,h);
   const d=x.getImageData(0,0,w,h),id=++job.current,glyphs=makeGlyphs(o.chars),opt={...o,shape:mode==='Fast'?false:mode==='High'||o.shape};t0.current=performance.now();setBusy(true);
   worker.current?worker.current.postMessage({id,img:d,o:opt,glyphs},[d.data.buffer]):(setImgArt(convert(d,opt,glyphs)),setBusy(false))},80);
  return()=>clearTimeout(t)},[img,o,mode]);
 useEffect(()=>{let live=true;const t=setTimeout(async()=>{try{
   let lines=await art(font,text,{horizontalLayout:layout,width:wrap,whitespaceBreak:true});
   if(!live)return;
   const cols=Math.max(1,...lines.map(l=>l.length));
   lines=lines.map(l=>' '.repeat(align==='left'?0:Math.floor((cols-l.length)/(align==='center'?2:1)))+l);
   setTextArt({lines,cols});setRecent(r=>[font,...r.filter(f=>f!==font)].slice(0,8))}catch{say('Could not render this font')}},150);
  return()=>{live=false;clearTimeout(t)}},[text,font,layout,align,wrap]);
 useEffect(()=>{const p=e=>{const f=[...e.clipboardData.files][0];if(f)load(f)};addEventListener('paste',p);return()=>removeEventListener('paste',p)});
 useEffect(()=>{const k=e=>{if(e.ctrlKey&&e.key==='o'){e.preventDefault();file.current.click()}};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[]);
 const store=u=>{try{localStorage.setItem('ascii-presets',JSON.stringify(u));setUser(u)}catch{say('Storage unavailable')}};
 const apply=p=>{setO({...BASE,...p.o});setS({...LOOK,...p.s});setTab('Image');say('Preset loaded')};
 const toggle=n=>{const f=favs.includes(n)?favs.filter(v=>v!==n):[...favs,n];setFavs(f);try{localStorage.setItem('ascii-favs',JSON.stringify(f))}catch{}};
 const use=n=>{setFont(n);setTab('Text')};
 const found=useMemo(()=>NAMES.filter(n=>n===font||n.toLowerCase().includes(q.toLowerCase())),[q,font]);
 const style=useMemo(()=>tab==='Text'?{...s,color:false}:{...s,color:o.color},[s,o.color,tab]);

 return<div className="app">
  <nav><h1><img src="/logo.svg" alt="" width="28" height="28"/>ASCII Lab</h1>{['Home','Image','Camera','Video','Text','Fonts','Presets','About'].map(t=><button key={t} className={tab===t?'on':''} onClick={()=>setTab(t)}>{t}</button>)}</nav>
  <input ref={file} type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={e=>{load(e.target.files[0]);e.target.value=''}}/>
  {tab==='Home'?<Home go={setTab} open={()=>{setTab('Image');file.current.click()}} styles={STARTERS} apply={apply} use={use} presets={user}/>:tab==='Fonts'?<Fonts favs={favs} toggle={toggle} use={use} recent={recent}/>:tab==='Camera'?<Webcam look={s} say={say} onCapture={p=>{setImg(p);setTab('Image')}}/>:tab==='Video'?<Video look={s} say={say}/>:tab==='About'?<About/>:tab==='Presets'?<main className="presets">
   <div className="bar"><input placeholder="Preset name" value={name} onChange={e=>setName(e.target.value)}/><button disabled={!name.trim()} onClick={()=>{store({...user,[name.trim()]:{o,s}});setName('');say('Preset saved')}}>Save current settings</button></div>
   {Object.entries({...STARTERS,...user}).map(([n,p])=><div className="bar" key={n}><b>{n}</b><button onClick={()=>apply(p)}>Load</button><button onClick={()=>store({...user,[n+' copy']:p})}>Duplicate</button>
    {user[n]&&<><button onClick={()=>{if(!name.trim())return say('Type the new name above first');const u={...user};delete u[n];u[name.trim()]=p;store(u);setName('')}}>Rename</button><button onClick={()=>{if(confirm(`Delete “${n}”?`)){const u={...user};delete u[n];store(u)}}}>Delete</button></>}</div>)}
  </main>:<main>
   <aside>
    {tab==='Image'?<>
     <div className="drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();load(e.dataTransfer.files[0])}}>
      {img&&<><img src={img.url} alt="Original"/><small>{img.name}, {img.el.width}×{img.el.height}, {(img.size/1024).toFixed(0)} KB</small></>}
      <button className="primary" onClick={()=>file.current.click()}>{img?'Replace image':'Drop an image or browse'}</button>{img&&<button onClick={()=>setImg(null)}>Remove</button>}</div>
     <label>Emoji to ASCII<input placeholder="Type or paste an emoji" value={emo} onChange={e=>setEmo(e.target.value)} onKeyDown={e=>e.key==='Enter'&&emoji(emo)}/></label>
     <div className="bar">{['😎','😂','😍','🔥','💀','🐱','🚀','❤️'].map(v=><button key={v} onClick={()=>emoji(v)}>{v}</button>)}<button onClick={()=>emoji(emo)}>Make ASCII</button></div>
     <label>Quality<select value={mode} onChange={e=>setMode(e.target.value)}>{['Fast','Balanced','High'].map(m=><option key={m}>{m}</option>)}</select></label>
     {img&&<small>{busy?'Converting…':`Converted in ${ms} ms`}</small>}
     <div className="chips">{Object.keys(STARTERS).map(n=><button key={n} onClick={()=>apply(STARTERS[n])}>{n}</button>)}</div>
     <Slider label="Detail (width)" v={o.width} min={40} max={300} set={v=>up('width',v)}/>
     {o.color&&<Slider label="Color fill" v={s.fill} min={0} max={80} set={v=>look('fill',v)}/>}
     <details><summary>Advanced settings</summary>
     <label>Character set<select value={o.chars} onChange={e=>up('chars',e.target.value)}>{Object.entries(SETS).map(([n,v])=><option key={n} value={v}>{n}</option>)}{!Object.values(SETS).includes(o.chars)&&<option value={o.chars}>Custom</option>}</select></label>
     <label>Characters, light to heavy<input value={o.chars} onChange={e=>up('chars',e.target.value)}/></label>
     {[['sharpness',0,150],['brightness',-100,100],['contrast',0,250],['gamma',.2,3,.1],['saturation',0,200],['blur',0,5,.5],['threshold',0,100]].map(([k,a,b,c])=><Slider key={k} label={k[0].toUpperCase()+k.slice(1)} v={o[k]} min={a} max={b} step={c} set={v=>up(k,v)}/>)}
     {[['crop','Auto crop background'],['flip','Mirror'],['auto','Auto levels'],['shape','HD shape matching'],['invert','Invert'],['edges','Edge detection'],['dither','Dithering'],['color','Image colors']].map(([k,l])=><Check key={k} label={l} v={o[k]} set={v=>up(k,v)}/>)}
     <button onClick={()=>{setO(PHOTO);setS(LOOK)}}>Reset settings</button>
     </details>
    </>:<>
     <label>Text<textarea rows="3" value={text} onChange={e=>setText(e.target.value)}/></label>
     <label>Search {NAMES.length} fonts<input value={q} onChange={e=>setQ(e.target.value)}/></label>
     <select size="8" aria-label="Font" value={font} onChange={e=>setFont(e.target.value)}>{[...found].sort((x,y)=>favs.includes(y)-favs.includes(x)).map(n=><option key={n} value={n}>{favs.includes(n)?'★ ':''}{n}</option>)}</select>
     <button onClick={()=>setFont(NAMES[Math.random()*NAMES.length|0])}>Random font</button>
     <button onClick={()=>{const f=favs.includes(font)?favs.filter(v=>v!==font):[...favs,font];setFavs(f);try{localStorage.setItem('ascii-favs',JSON.stringify(f))}catch{}}}>{favs.includes(font)?'Remove favorite':'Add favorite'}</button>
     <label>Letter spacing<select value={layout} onChange={e=>setLayout(e.target.value)}>{['default','full','fitted'].map(v=><option key={v}>{v}</option>)}</select></label>
     <label>Alignment<select value={align} onChange={e=>setAlign(e.target.value)}>{['left','center','right'].map(v=><option key={v}>{v}</option>)}</select></label>
     <Slider label="Output width" v={wrap} min={40} max={240} set={setWrap}/>
     <button onClick={()=>setText('')}>Clear</button>
    </>}
    <label>Text color<input type="color" value={s.fg} onChange={e=>look('fg',e.target.value)}/></label>
    <label>Background<input type="color" value={s.bg} onChange={e=>look('bg',e.target.value)}/></label>
    <Check label="Transparent background" v={s.clear} set={v=>look('clear',v)}/>
    <label>Gradient<select value={s.gradient} onChange={e=>look('gradient',e.target.value)}>{Object.keys(GRADIENTS).map(v=><option key={v}>{v}</option>)}</select></label>
    {s.gradient==='Custom'&&<div className="bar">{s.stops.map((c,i)=><input key={i} type="color" aria-label={'Gradient color '+(i+1)} value={c} onChange={e=>look('stops',s.stops.map((v,k)=>k===i?e.target.value:v))}/>)}<button disabled={s.stops.length>5} onClick={()=>look('stops',[...s.stops,'#ffffff'])}>Add color</button><button disabled={s.stops.length<3} onClick={()=>look('stops',s.stops.slice(0,-1))}>Remove</button></div>}
    <Slider label="Export font size" v={s.size} min={6} max={32} set={v=>look('size',v)}/>
   </aside>
   <Output original={tab==='Image'&&img?.url} art={tab==='Text'?textArt:imgArt} style={style} say={say}/>
  </main>}
  {msg&&<div className="toast" role="status">{msg}</div>}
 </div>;
}
