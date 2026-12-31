import{useEffect,useRef,useState}from'react';
import{SETS,convert,makeGlyphs,CX,CY}from'./engine/process.js';
import{draw,download}from'./engine/render.js';
export default function Webcam({look,say,onCapture}){
 const[on,setOn]=useState(false),[facing,setFacing]=useState('user'),[cols,setCols]=useState(100),[set,setSet]=useState('Full'),[color,setColor]=useState(true);
 const video=useRef(),cv=useRef();
 const frame=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true}),v=video.current;
  if(facing==='user'){x.translate(w,0);x.scale(-1,1)}x.drawImage(v,0,0,w,h);return c};
 useEffect(()=>{if(!on)return;let stream,timer,dead=false;const glyphs=makeGlyphs(SETS[set]),o={chars:SETS[set],auto:true,brightness:0,contrast:100,gamma:color?1.3:1,sharpness:40,shape:false,dither:set!=='Full'};
  const loop=()=>{const v=video.current;if(v.videoWidth){const rows=Math.round(cols*v.videoHeight/v.videoWidth*.6),c=frame(cols*CX,rows*CY);
    draw(cv.current,convert(c.getContext('2d').getImageData(0,0,c.width,c.height),o,glyphs),{...look,size:6,color})}
   timer=setTimeout(loop,80)};
  (async()=>{try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:facing},audio:false});
    if(dead)return stream.getTracks().forEach(t=>t.stop());
    video.current.srcObject=stream;await video.current.play();if(!dead)loop()}
   catch{if(!dead){say('Camera not available. Allow camera permission');setOn(false)}}})();
  return()=>{dead=true;clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop())}},[on,facing,cols,set,color,look]);
 const edit=async()=>{const v=video.current,url=frame(v.videoWidth,v.videoHeight).toDataURL(),el=new Image();el.src=url;await el.decode();onCapture({el,url,name:'Camera photo',size:url.length*.75})};
 return<main className="page"><h2>Live camera ASCII</h2>
  <div className="bar"><button className="primary" onClick={()=>setOn(!on)}>{on?'Stop camera':'Start camera'}</button>
   <button onClick={()=>setFacing(f=>f==='user'?'environment':'user')}>Flip camera</button>
   <button disabled={!on} onClick={()=>cv.current.toBlob(b=>b&&download(b,'ascii-camera.png'))}>Save PNG</button>
   <button disabled={!on} onClick={edit}>Edit this photo</button>
   <select aria-label="Character set" value={set} onChange={e=>setSet(e.target.value)}>{Object.keys(SETS).map(n=><option key={n}>{n}</option>)}</select>
   <label><input type="checkbox" checked={color} onChange={e=>setColor(e.target.checked)}/>Color</label>
   <label>Detail <input type="range" min="50" max="160" value={cols} onChange={e=>setCols(+e.target.value)}/></label></div>
  <video ref={video} muted playsInline hidden/>
  {!on&&<p>Press Start camera. The video stays on your device.</p>}
  <canvas ref={cv} style={{display:on?'block':'none',width:'100%',maxWidth:900,margin:'12px auto'}}/>
 </main>;
}
