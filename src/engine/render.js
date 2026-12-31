export const GRADIENTS={None:null,Rainbow:['#ff5f5f','#ffd75f','#5fff87','#5fafff','#d75fff'],Sunset:['#ffb347','#ff5e62','#8e44ad'],Ocean:['#a8ffea','#2193b0','#4556c9'],Fire:['#fff3a0','#ff8c00','#c0140c'],Mono:['#ffffff','#555555'],Custom:[]};
const CW=.6;
const hex=(c,i)=>'#'+[0,1,2].map(k=>c[i*3+k].toString(16).padStart(2,'0')).join('');
const lift=(c,i)=>{const k=Math.min(1.8,255/Math.max(c[i*3],c[i*3+1],c[i*3+2],1));return`rgb(${c[i*3]*k},${c[i*3+1]*k},${c[i*3+2]*k})`};
export function draw(cv,art,s){
 const rows=art.lines.length,cols=art.cols;
 const fs=Math.min(s.size*2,4096/(cols*CW),4096/rows);
 cv.width=Math.ceil(cols*fs*CW);cv.height=Math.ceil(rows*fs);
 const x=cv.getContext('2d');
 if(!s.clear){x.fillStyle=s.bg;x.fillRect(0,0,cv.width,cv.height)}
 x.font=`${fs}px "JetBrains Mono",monospace`;x.textBaseline='top';
 let fill=s.fg;const stops=s.gradient==='Custom'?s.stops:GRADIENTS[s.gradient];
 if(stops){fill=x.createLinearGradient(0,0,cv.width,cv.height);stops.forEach((c,i)=>fill.addColorStop(i/(stops.length-1),c))}
 x.fillStyle=fill;
 const C=art.colors;
 if(s.color&&C&&s.fill){x.globalAlpha=s.fill/100;for(let y=0;y<rows;y++)for(let i=0;i<cols;i++){x.fillStyle=hex(C,y*cols+i);x.fillRect(i*fs*CW,y*fs,fs*CW+1,fs+1)}x.globalAlpha=1;x.fillStyle=fill}
 art.lines.forEach((l,y)=>Array.from(l).forEach((ch,i)=>{if(ch===' ')return;if(s.color&&art.colors)x.fillStyle=lift(art.colors,y*cols+i);x.fillText(ch,i*fs*CW,y*fs)}));
}
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
export function toSVG(art,s){
 const f=s.size,W=art.cols*f*CW,H=art.lines.length*f,stops=s.gradient==='Custom'?s.stops:GRADIENTS[s.gradient];
 const def=stops?`<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="${H}">${stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`:'';
 const body=art.lines.map((l,y)=>s.color&&art.colors
  ?Array.from(l).map((ch,i)=>ch===' '?'':`<text x="${i*f*CW}" y="${(y+.8)*f}" fill="${lift(art.colors,y*art.cols+i)}">${esc(ch)}</text>`).join('')
  :`<text xml:space="preserve" x="0" y="${(y+.8)*f}" textLength="${Array.from(l).length*f*CW}" style="white-space:pre">${esc(l)}</text>`).join('');
 return`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${def}${s.clear?'':`<rect width="100%" height="100%" fill="${s.bg}"/>`}<g font-family="'JetBrains Mono',monospace" font-size="${f}" fill="${stops?'url(#g)':s.fg}">${body}</g></svg>`;
}
export function download(data,name,type){
 const a=document.createElement('a'),u=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}));
 a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
}
