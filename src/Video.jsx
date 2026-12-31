import{useEffect,useRef,useState}from'react';
import{GIFEncoder,quantize,applyPalette}from'gifenc';
import{SETS,convert,makeGlyphs,CX,CY}from'./engine/process.js';
import{draw,download}from'./engine/render.js';
export default function Video({look,say}){
 const[url,setUrl]=useState(''),[cols,setCols]=useState(100),[color,setColor]=useState(true),[busy,setBusy]=useState('');
 const video=useRef(),cv=useRef(),paint=useRef(()=>{});
 useEffect(()=>()=>{url&&URL.revokeObjectURL(url)},[url]);
 useEffect(()=>{if(!url)return;let timer,last='';const glyphs=makeGlyphs(SETS.Full),c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
  paint.current=()=>{const v=video.current;if(!v||v.readyState<2||!v.videoWidth)return false;
   c.width=cols*CX;c.height=Math.max(1,Math.round(cols*v.videoHeight/v.videoWidth*.6))*CY;x.drawImage(v,0,0,c.width,c.height);
   draw(cv.current,convert(x.getImageData(0,0,c.width,c.height),{chars:SETS.Full,auto:false,brightness:0,contrast:110,gamma:color?1.3:1,sharpness:40,shape:false},glyphs),{...look,size:6,color});return true};
  const loop=()=>{const v=video.current;if(v&&v.currentTime+':'+v.readyState!==last&&paint.current())last=v.currentTime+':'+v.readyState;timer=setTimeout(loop,80)};loop();
  return()=>clearTimeout(timer)},[url,cols,color,look]);
 const pick=f=>{if(!f)return;if(!f.type.startsWith('video/')||f.size>100e6)return say('Use a video under 100 MB');setUrl(URL.createObjectURL(f))};
 const record=async()=>{if(!window.MediaRecorder||!cv.current.captureStream)return say('Recording not supported here, use GIF');
  const v=video.current,r=new MediaRecorder(cv.current.captureStream(12)),parts=[];r.ondataavailable=e=>parts.push(e.data);
  r.onstop=()=>{setBusy('');download(new Blob(parts,{type:r.mimeType}),r.mimeType.includes('mp4')?'ascii.mp4':'ascii.webm')};
  setBusy('Recording…');v.pause();v.currentTime=0;v.onended=v.onpause=()=>{v.onended=v.onpause=null;r.state!=='inactive'&&r.stop()};
  try{await v.play();r.start()}catch{setBusy('');say('Could not play this video')}};
 const gif=async()=>{const v=video.current,g=GIFEncoder(),o=document.createElement('canvas'),x=o.getContext('2d',{willReadFrequently:true}),n=Math.max(1,Math.min(80,Math.floor((Number.isFinite(v.duration)?v.duration:8)*10)));v.pause();
  for(let i=0;i<n;i++){setBusy(`GIF ${i+1}/${n}`);await new Promise(r=>{const t=setTimeout(r,1500);v.onseeked=()=>{clearTimeout(t);r()};v.currentTime=(i+.5)/10});if(!video.current)return;paint.current();
   o.width=Math.min(480,cv.current.width);o.height=Math.round(cv.current.height*o.width/cv.current.width);x.drawImage(cv.current,0,0,o.width,o.height);
   const d=x.getImageData(0,0,o.width,o.height).data,p=quantize(d,128);g.writeFrame(applyPalette(d,p),o.width,o.height,{palette:p,delay:100})}
  v.onseeked=null;g.finish();download(new Blob([g.bytes()],{type:'image/gif'}),'ascii.gif');setBusy('');say('GIF saved')};
 return<main className="page"><h2>Video to ASCII</h2>
  <div className="bar"><input type="file" accept="video/*" aria-label="Choose video" disabled={!!busy} onChange={e=>pick(e.target.files[0])}/>
   <button disabled={!url||!!busy} onClick={record}>Export video</button><button disabled={!url||!!busy} onClick={gif}>Export GIF (first 8 s)</button>
   <label><input type="checkbox" checked={color} disabled={!!busy} onChange={e=>setColor(e.target.checked)}/>Color</label>
   <label>Detail <input type="range" min="50" max="160" value={cols} disabled={!!busy} onChange={e=>setCols(+e.target.value)}/></label><span>{busy}</span></div>
  {url?<><video ref={video} src={url} controls muted playsInline style={{maxWidth:'100%',maxHeight:180}}/><canvas ref={cv} style={{display:'block',width:'100%',maxWidth:900,margin:'12px auto'}}/></>:<p>Choose a short video. It stays on your device.</p>}
 </main>;
}
