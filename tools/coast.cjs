// Intersect each latitude with the land polygons, then sort points west to east.
// Input: Natural Earth land via world-atlas 2.0.2. See ../art/atlas-LICENSE.txt.
const path = require('node:path');
const world = require('./inputs/land-50m.json');
const fs=require('fs');
const arcs=world.arcs.map(points=>{
 let x=0,y=0;
 return points.map(([dx,dy])=>[(x+=dx)*world.transform.scale[0]+world.transform.translate[0],(y+=dy)*world.transform.scale[1]+world.transform.translate[1]]);
});
const rows=Array.from({length:240},()=>[]);
for (const polygon of world.objects.land.geometries[0].arcs){
 const rings=polygon.map(r=>r.flatMap(n=>n<0?arcs[~n].slice().reverse():arcs[n]));
 for (const ring of rings){
  let prev=ring[ring.length-1];
  for (let point of ring){
   const [x,y]=prev,[x2,y2]=point;
   for(let i=Math.max(0,Math.ceil((Math.min(y,y2)+90)/.75-.5));i<240;i++){
    const lat=(i+.5)*.75-90;
    if(lat>=Math.max(y,y2))break;
    rows[i].push(Math.round((x+(x2-x)*(lat-y)/(y2-y)+180)*10));
   }
   prev=point;
  }
 }
}
for(let row of rows){
 row.sort((a,b)=>a-b);
 if(row.length%2)throw Error('Missing endpoint');
}
fs.writeFileSync(path.join(__dirname, '..', 'coast.js'),'// Latitude scanlines at 0.75 degree intervals, in tenths of a degree east of the dateline.\n// Natural Earth data via world-atlas, see art/atlas-LICENSE.txt.\nconst coastlines = '+JSON.stringify(rows)+';\n');
