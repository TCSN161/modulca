/* eslint-disable @typescript-eslint/no-require-imports -- a plain node script */
// Room names (RO) on a render of plan_topview.py: on the floor, clear of furniture and door swings.
//   node scripts/blender/plan_labels.cjs <house.json> <render.png> <out.png>
const sharp=require("sharp"),fs=require("fs");const [,,json,png,out]=process.argv;
const N={bedroom:"Dormitor",hallway:"Hol",bathroom:"Baie",kitchen:"Bucătărie",living:"Living",office:"Birou"};
const ms=JSON.parse(fs.readFileSync(json)),W=Math.max(...ms.map(m=>m.x))+3,M=2.3;
(async()=>{const {width,height}=await sharp(png).metadata(),k=width/(W+2*M),done=new Set(),t=[];
const open=(a,b)=>a.type===b.type&&Math.abs(Math.abs(a.x-b.x)+Math.abs(a.z-b.z)-2.75)<.01;
for (const m of ms) {if(done.has(m))continue;const g=[m];done.add(m);for(const a of g)for(const b of ms)if(!done.has(b)&&open(a,b)&&["hallway","office"].includes(a.type)){done.add(b);g.push(b)}
 const n=g.length,area=(6.25*n+.625*(n-1)).toFixed(2).replace(".",",")+" m²",name=N[m.type],fs1=.2*k,w=Math.max(name.length*.115,.62)+.08,h=.46;
 const obs=g.flatMap(q=>[...q.items.filter(i=>i.baseY<1.2&&i.w>.05&&i.d>.05).map(i=>[q.x+i.x,q.z+i.z,q.x+i.x+i.w,q.z+i.z+i.d]),
  ...ms.flatMap(r=>r.walls.filter(v=>v.opening?.kind==="door").map(v=>{const o=v.opening,a=o.a,b=o.a+o.w,L=.95;return {north:[r.x+a,r.z-(o.inward?0:L),r.x+b,r.z+(o.inward?.25+L:0)],south:[r.x+a,r.z+3-(o.inward?.25+L:0),r.x+b,r.z+3+(o.inward?0:L)],west:[r.x-(o.inward?0:L),r.z+a,r.x+(o.inward?.25+L:0),r.z+b],east:[r.x+3-(o.inward?.25+L:0),r.z+a,r.x+3+(o.inward?0:L),r.z+b]}[v.side]}))]);
 let best=null;const cx=g.reduce((s,q)=>s+q.x+1.5,0)/n,cy=g.reduce((s,q)=>s+q.z+1.5,0)/n;
 for(const pass of [obs,g.flatMap(q=>q.items.map(i=>[q.x+i.x,q.z+i.z,q.x+i.x+i.w,q.z+i.z+i.d]))]){for(const q of g)for(let x=q.x+.4;x+w<=q.x+2.6;x+=.05)for(let y=q.z+.33;y+h<=q.z+2.6;y+=.05){if(pass.some(b=>x<b[2]&&x+w>b[0]&&y<b[3]&&y+h>b[1]))continue;const d=Math.hypot(x+w/2-cx,y+h/2-cy);if(!best||d<best.d)best={x,y,d}}if(best)break}
 if(!best){console.log("no room for",name);continue}
 const X=(best.x+w/2+M)*k,Y=(best.y+M)*k;
 t.push(`<g text-anchor="middle" font-family="Segoe UI" fill="#2B2521"><text x="${X}" y="${Y+fs1}" font-size="${fs1}" font-weight="600" stroke="#fff" stroke-opacity=".75" stroke-width="${fs1*.2}" paint-order="stroke" stroke-linejoin="round">${name}</text><text x="${X}" y="${Y+fs1*2}" font-size="${fs1*.76}" stroke="#fff" stroke-opacity=".75" stroke-width="${fs1*.16}" paint-order="stroke" stroke-linejoin="round">${area}</text></g>`)}
await sharp(png).composite([{input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${t.join("")}</svg>`)}]).png().toFile(out)})()
