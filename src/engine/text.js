import figlet from'figlet';
const FONTS=Object.fromEntries(Object.entries(import.meta.glob('/node_modules/figlet/importable-fonts/*.js')).map(([p,f])=>[p.split('/').pop().slice(0,-3),f]));
export const NAMES=Object.keys(FONTS).sort();
const loaded=new Map();
export async function art(font,text,opt){
 if(!loaded.has(font))loaded.set(font,FONTS[font]().then(m=>figlet.parseFont(font,m.default)));
 await loaded.get(font);
 return text.split('\n').flatMap(l=>figlet.textSync(l,{font,...opt}).split('\n'));
}
const RULES=[['3D',/3d|3-d|isometric|larry|relief|shadow/i],['Minimal',/small|mini|tiny|lean|short|thin/i],['Retro',/digital|star|cyber|old|stop|term|computer|1row/i],['Decorative',/graffiti|gothic|fire|bloody|poison|flower|ghost|fraktur|script/i],['Bold',/big|block|banner|doom|colossal|chunky|epic|univers/i],['Classic',/standard|roman|slant|ogre/i]];
export const category=n=>(RULES.find(r=>r[1].test(n))||['Modern'])[0];
export const CATS=[...RULES.map(r=>r[0]),'Modern'];
