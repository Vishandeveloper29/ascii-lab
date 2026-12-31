export const SETS={Full:Array.from({length:95},(_,i)=>String.fromCharCode(32+i)).join(''),Standard:' .:-=+*#%@',Minimal:' .+#',Binary:' 01',Blocks:' ░▒▓█',Dots:' ·•●',Braille:'braille'};
export const CX=6,CY=10;
const clamp=v=>v<0?0:v>1?1:v;
export function convert({data,width:W,height:H},o,glyphs){
 const n=W*H,g=new Float32Array(n),hist=new Uint32Array(256);
 for(let i=0;i<n;i++){const p=i*4;g[i]=(.299*data[p]+.587*data[p+1]+.114*data[p+2])/255*(data[p+3]/255);hist[g[i]*255|0]++;}
 let lo=0,hi=255;
 if(o.auto){for(let s=0;lo<255&&(s+=hist[lo])<n*.01;)lo++;for(let s=0;hi>0&&(s+=hist[hi])<n*.01;)hi--;if(hi-lo<20){lo=0;hi=255}}
 for(let i=0;i<n;i++){const v=clamp((g[i]*255-lo)/(hi-lo));g[i]=Math.pow(clamp((v-.5)*o.contrast/100+.5+o.brightness/100),1/o.gamma);}
 let s=g;
 if(o.sharpness){const I=new Float64Array((W+1)*(H+1)),r=5;
  for(let y=0;y<H;y++)for(let x=0,row=0;x<W;x++){row+=g[y*W+x];I[(y+1)*(W+1)+x+1]=I[y*(W+1)+x+1]+row;}
  s=new Float32Array(n);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=Math.max(0,x-r),b=Math.min(W,x+r+1),c=Math.max(0,y-r),d=Math.min(H,y+r+1),m=(I[d*(W+1)+b]-I[c*(W+1)+b]-I[d*(W+1)+a]+I[c*(W+1)+a])/((b-a)*(d-c));s[y*W+x]=clamp(g[y*W+x]+(g[y*W+x]-m)*o.sharpness/50);}}
 if(o.edges){const e=new Float32Array(n),P=(x,y)=>s[Math.max(0,Math.min(H-1,y))*W+Math.max(0,Math.min(W-1,x))];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)e[y*W+x]=clamp(Math.hypot(P(x+3,y)-P(x-3,y),P(x,y+3)-P(x,y-3))*2);s=e;}
 for(let i=0;i<n;i++){if(o.threshold)s[i]=+(s[i]*100>=o.threshold);if(o.invert)s[i]=1-s[i];}
 const cols=W/CX,rows=H/CY,colors=new Uint8ClampedArray(cols*rows*3),lines=[];
 const avg=(x0,y0,x1,y1)=>{let t=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)t+=s[y*W+x];return t/((x1-x0)*(y1-y0))};
 const diffuse=(a,w,h,x,y,e)=>{if(x+1<w)a[y*w+x+1]+=e*7/16;if(y+1<h){const i=(y+1)*w+x;if(x)a[i-1]+=e*3/16;a[i]+=e*5/16;if(x+1<w)a[i+1]+=e/16;}};
 const braille=o.chars==='braille';let dots,tone;
 if(braille){const w=cols*2,h=rows*4;dots=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)dots[y*w+x]=avg(x*3,y*2.5|0,x*3+3,(y+1)*2.5|0);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,v=+(dots[i]>=.5);if(o.dither)diffuse(dots,w,h,x,y,dots[i]-v);dots[i]=v;}}
 const max=braille?1:Math.max(...glyphs.map(q=>q.m))||1;
 if(!braille){tone=new Float32Array(cols*rows);for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)tone[y*cols+x]=avg(x*CX,y*CY,x*CX+CX,y*CY+CY);}
 const BIT=[[1,8],[2,16],[4,32],[64,128]];
 for(let y=0;y<rows;y++){let line='';for(let x=0;x<cols;x++){const c=y*cols+x;
  let r=0,gr=0,b=0;for(let j=0;j<CY;j++)for(let i=0;i<CX;i++){const p=((y*CY+j)*W+x*CX+i)*4;r+=data[p];gr+=data[p+1];b+=data[p+2];}
  const k=1/60;colors.set([r*k,gr*k,b*k],c*3);
  if(braille){let m=0;BIT.forEach((row,j)=>row.forEach((bit,i)=>{if(dots[(y*4+j)*cols*2+x*2+i])m|=bit}));line+=String.fromCharCode(0x2800+m);continue;}
  const t=tone[c]*max;let best,bd=1e9;
  for(const q of glyphs){let d=(t-q.m)**2;
   if(o.shape){let e=0;for(let j=0;j<CY;j++)for(let i=0;i<CX;i++)e+=(s[(y*CY+j)*W+x*CX+i]*max-q.v[j*CX+i])**2;d=d*3+e/60;}
   if(d<bd){bd=d;best=q}}
  line+=best.ch;
  if(o.dither&&!o.shape)diffuse(tone,cols,rows,x,y,(t-best.m)/max);
 }lines.push(line);}
 return{lines,colors,cols};
}
export function makeGlyphs(chars){
 if(chars==='braille')return[];
 const c=document.createElement('canvas');c.width=CX;c.height=CY;const x=c.getContext('2d',{willReadFrequently:true});
 x.font=`${CY}px "JetBrains Mono",monospace`;x.textBaseline='top';x.fillStyle='#fff';
 return Array.from(chars||' @').map(ch=>{x.clearRect(0,0,CX,CY);x.fillText(ch,0,0);const d=x.getImageData(0,0,CX,CY).data,v=Float32Array.from({length:CX*CY},(_,i)=>d[i*4+3]/255);return{ch,v,m:v.reduce((a,b)=>a+b)/v.length}});
}
