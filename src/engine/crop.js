// Finds the subject by trimming the area that matches the top-left corner colour
export function cropBox(el){
 const w=240,h=Math.max(1,Math.round(w*el.height/el.width)),c=document.createElement('canvas');c.width=w;c.height=h;
 const x=c.getContext('2d');x.drawImage(el,0,0,w,h);const d=x.getImageData(0,0,w,h).data;
 let a=w,b=h,r=0,t=0;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=(j*w+i)*4;if(Math.abs(d[p]-d[0])+Math.abs(d[p+1]-d[1])+Math.abs(d[p+2]-d[2])>40){a=Math.min(a,i);r=Math.max(r,i+1);b=Math.min(b,j);t=Math.max(t,j+1)}}
 if(r-a<w*.1||t-b<h*.1)return[0,0,el.width,el.height];
 const k=el.width/w,X=Math.max(0,(a-3)*k),Y=Math.max(0,(b-3)*k);
 return[X,Y,Math.min(el.width-X,(r+3)*k-X),Math.min(el.height-Y,(t+3)*k-Y)];
}
