import{convert}from'./process.js';
onmessage=({data:{id,img,o,glyphs}})=>{try{const r=convert(img,o,glyphs);postMessage({id,r},[r.colors.buffer])}catch(e){postMessage({id,error:e.message})}};
