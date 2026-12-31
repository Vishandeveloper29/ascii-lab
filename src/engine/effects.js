export const EFFECTS=['None','Glitch','Matrix rain','RGB split','Wave','Noise','Scanlines','Pixelate'];
export function apply(cv,base,fx,p,t){
 const w=cv.width=base.width,h=cv.height=base.height,x=cv.getContext('2d'),a=p/100;
 if(fx==='Wave'){for(let y=0;y<h;y+=4)x.drawImage(base,0,y,w,4,Math.sin(y/40+t*3)*a*30,y,w,4);return}
 if(fx==='Pixelate'){const k=1+a*11,sw=Math.ceil(w/k),sh=Math.ceil(h/k);x.imageSmoothingEnabled=false;x.drawImage(base,0,0,sw,sh);x.drawImage(cv,0,0,sw,sh,0,0,w,h);return}
 x.drawImage(base,0,0);
 if(fx==='Glitch')for(let i=0;i<12*a;i++){const y=Math.random()*h,s=Math.random()*h/15;x.drawImage(base,0,y,w,s,(Math.random()-.5)*w*.12,y,w,s)}
 if(fx==='RGB split'){x.globalCompositeOperation='lighter';x.globalAlpha=.6;const d=a*16*(1+Math.sin(t*4)/3);x.filter='sepia(1) saturate(8) hue-rotate(-50deg)';x.drawImage(base,-d,0);x.filter='sepia(1) saturate(8) hue-rotate(160deg)';x.drawImage(base,d,0)}
 if(fx==='Noise')for(let i=0;i<w*h*a/150;i++){x.fillStyle=`rgba(255,255,255,${Math.random()*.6})`;x.fillRect(Math.random()*w,Math.random()*h,2,2)}
 if(fx==='Scanlines'){x.fillStyle=`rgba(0,0,0,${a})`;for(let y=(t*30)%6;y<h;y+=6)x.fillRect(0,y,w,3)}
 if(fx==='Matrix rain'){const f=Math.max(10,w/90);x.font=f+'px monospace';x.globalCompositeOperation='lighter';
  for(let i=0;i*f<w;i++){const head=(t*(8+i*7%11)+i*37)%(h/f+20);for(let j=0;j<14*a;j++){x.fillStyle=`rgba(80,230,130,${1-j/14})`;x.fillText(String.fromCharCode(33+(i*31+j*17+(t*8|0))%90),i*f,(head-j)*f)}}}
}
