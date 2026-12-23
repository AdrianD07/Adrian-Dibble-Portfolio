// Generate the three project covers with a repeatable pattern of stars.
const fs = require('fs');
const path = require('node:path');
const dest = path.join(__dirname, '..', 'art') + path.sep;
fs.mkdirSync(dest, { recursive: true });
let seed=8193;
const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
function art(name,dark,mid,c,h,body){
 let sparks='', traces='';
 for(let i=0;i<255;i++) {
   let x=~~(random()*640),y=~~(random()*300),s=1+Math.floor(random()*2);
   sparks+='<rect x="'+x+'" y="'+y+'" width="'+s+'" height="'+s+'" opacity="'+(.08+Math.pow(random(),3)*.64).toFixed(2)+'"/>';
 }
 for(let i=0;i<18;i++) {
   let x=~~(random()*180)+22,y=~~(random()*260)+20;
   if(i%2)x=640-x;
   traces+='<path stroke-width="1.5" d="M'+(x-5)+' '+y+'h10M'+x+' '+(y-5)+'v10"/>';
 }
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" fill="none">
 <defs>
  <radialGradient id="bg" r=".69" cx=".5" cy=".53"><stop stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient>
  <radialGradient id="bloom"><stop stop-color="${c}" stop-opacity=".38"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
  <linearGradient id="beam"><stop stop-color="${c}" stop-opacity="0"/><stop offset=".5" stop-color="${h}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>
  <linearGradient id="edge" x2="1" y2="1"><stop stop-color="${h}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${h}" stop-opacity=".38"/></linearGradient>
  <filter id="f" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="sm" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.5"/></filter>
  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse" y="10"><path d="M0 40V0H40" stroke="${c}" stroke-opacity=".12" stroke-width="1.6"/><circle r="1.55" fill="${c}" fill-opacity=".37"/></pattern>
 </defs>
 <path fill="url(#bg)" d="M0 0h640v300H0z"/>
 <path fill="url(#grid)" d="M0 0h640v300H0z"/>
 <g fill="${c}">${sparks}</g>
 <g stroke="${c}" opacity=".4">${traces}</g>
 <g stroke="${c}" opacity=".28" stroke-width="1.6">
   <path d="M0 193H88l28-28h54M470 130h58l32-32h80M0 205h92l25-25h34M490 143h47l31-31h72"/>
   <path d="M14 256h96l34-34h66M449 69h62l22-22h90"/>
   <circle cx="170" cy="165" r="4"/><circle cx="151" cy="180" r="3"/><circle cx="470" cy="130" r="4"/><circle cx="490" cy="143" r="3"/>
 </g>
 <ellipse cx="320" cy="154" rx="169" ry="151" fill="url(#bloom)" opacity=".38"/>
 ${body(c,h,dark,mid)}
 </svg>`;
 fs.writeFileSync(dest+name+'.svg',svg);
}
art('radar','#04121a','#09453f','#18efb2','#c4fff2',(c,h)=>{
 let sweep='', ticks='',pins='';
 for(let i=0;i<72;i++){
  const a=-100+i, b=(a+.55)*Math.PI/180;
  sweep+='<path d="M0 0L'+(Math.cos(b)*99).toFixed(1)+' '+(Math.sin(b)*99).toFixed(1)+'" opacity="'+(.01+Math.pow(i/72,2)*.58).toFixed(3)+'"/>';
 }
 for(let i=0;i<120;i++){
  ticks+='<path transform="rotate('+(3*i)+')" d="M0 -115V-'+(i%5?110:105)+'" opacity="'+(i%5?.33:.88)+'"/>';
 }
 for(const [x,y,s] of [[-45,-48,4.8],[10,37,3.2],[63,-31,5.3],[-61,26,3.1],[41,58,3.4],[-12,-22,2.6]]){
  pins+=`<g transform="translate(${x},${y})"><circle r="${s*2.4}" stroke="${c}" opacity=".65"/><circle r="${s*2}" fill="${c}" filter="url(#f)"/><circle r="${s}" fill="${h}"/></g>`;
 }
 return `<g transform="translate(320,150)">
 <circle r="174" stroke="${c}" stroke-dasharray="3 9" opacity=".3"/>
 <circle r="144" stroke="${c}" opacity=".16"/>
 <circle fill="#031d20" r="101" stroke="${c}" stroke-width="3" opacity=".84"/>
 <g stroke="${c}"><circle r="119" opacity=".64" stroke-dasharray="90 12 14 20 190 16"/><circle r="128" opacity=".63" stroke-width="3" stroke-dasharray="155 350 34 39 18 100"/>
 <g stroke-width="1.65">${ticks}</g>
 <circle r="100" opacity=".55" stroke-width="5" filter="url(#f)"/>
 <circle r="98" opacity=".9" stroke-width="1"/>
 <g opacity=".48"><circle r="73"/><circle r="48"/><circle r="24"/><path d="M0 -103v206M-103 0h206M-72 -72L72 72M-72 72 72 -72"/></g>
 <g stroke-width="2.4">${sweep}</g>
 <path stroke-width="6" filter="url(#f)" d="M0 0L86.8 -48"/>
 <path stroke-width="2.8" stroke="${h}" d="M0 0L86.8 -48"/>
 <path d="M-158 0h30M128 0h30M0 -138v19M0 119v19"/><circle r="4" fill="${h}"/></g>
 ${pins}
 </g>`
});
art('terminal','#100d20','#362462','#a681ff','#f1deff',(c,h)=>{
 let code='';
 for(let k=0;k<2;k++)for(let i=0;i<10;i++){
  let x=k?458+~~(random()*20):38+~~(random()*50),y=i*14+(k?128:38);
  for(let j=0;j<3;j++){
   let l=~~(random()*37)+9;
   code+='<path d="M'+x+' '+y+'h'+l+'" opacity="'+(.06+random()*.24).toFixed(2)+'"/>';
   x+=l+7;
  }
 }
 return `<g stroke="${c}" stroke-width="3.5">${code}</g>
 <g transform="translate(321 150) skewY(-6)">
 <g transform="translate(26 -17)"><rect x="-111" y="-75" width="222" height="150" rx="14" fill="#110e29" fill-opacity=".64" stroke="${c}" stroke-width="2" stroke-opacity=".47"/><path d="M-111 -46h222" stroke="${c}" stroke-opacity=".56"/></g>
 <g transform="translate(13 -8)"><rect x="-111" y="-75" width="222" height="150" rx="14" fill="#211646" stroke="${c}" stroke-width="2" stroke-opacity=".75"/><path d="M-111 -46h222" stroke="${c}" stroke-opacity=".7"/></g>
 <g transform="translate(-10 7)">
 <rect x="-111" y="-75" width="222" height="150" rx="14" stroke="${c}" filter="url(#f)" stroke-width="7" opacity=".72"/>
 <rect x="-111" y="-75" width="222" height="150" rx="14" fill="#150f2d" stroke="url(#edge)" stroke-width="3.25"/>
 <path d="M-109 -47v-14q0-12 12-12H97q12 0 12 12v14Z" fill="${c}" opacity=".2"/>
 <path d="M-111 -46h222" stroke="${c}" stroke-width="2"/>
 <g fill="${c}"><circle cx="-92" cy="-60" r="4"/><circle cx="-78" cy="-60" r="4"/><circle cx="-64" cy="-60" r="4"/></g>
 <ellipse cx="0" cy="13" rx="100" ry="60" fill="url(#bloom)" opacity=".54"/>
 <g stroke-linecap="round" stroke-linejoin="round" stroke-width="10"><path d="M-47 -16 -16 12 -47 40M3 40H48" stroke="${c}" filter="url(#f)" stroke-width="14"/><path d="M-47 -16 -16 12 -47 40M3 40H48" stroke="${h}"/></g></g></g>`;
});
art('feedback','#061123','#0b3360','#409dff','#aedfff',(c,h)=>{
 let cells='';
 for(let r=0;r<15;r++)for(let i=0;i<15;i++){
  if((r<6 && i<6)||(r<6 && i>=9)||(r>=9 && i<6))continue;
  if(random()<.52)cells+='<rect x="'+(i*10-74)+'" y="'+(r*10-74)+'" width="8" height="8" rx=".9"/>';
 }
 // Abstract scan motif. There is deliberately no real form link or encoded data.
 return `<g transform="translate(320,150)">
 <rect x="-132" y="-132" width="264" height="264" rx="20" stroke="${c}" stroke-dasharray="8 8" opacity=".29"/>
 <rect x="-114" y="-114" width="228" height="228" rx="13" fill="#031026" fill-opacity=".74" stroke="${c}" stroke-width="2" stroke-opacity=".27"/>
 <rect x="-92" y="-92" width="184" height="184" rx="8" stroke="${c}" stroke-opacity=".3"/>
 <g stroke-linecap="round" stroke-linejoin="round" stroke-width="5">
 <path d="M-114 -68v-32q0 -14 14 -14h32M114 -68v-32q0 -14 -14 -14H68M-114 68v32q0 14 14 14h32M114 68v32q0 14 -14 14H68" stroke="${c}" filter="url(#f)" stroke-width="8"/>
 <path d="M-114 -68v-32q0 -14 14 -14h32M114 -68v-32q0 -14 -14 -14H68M-114 68v32q0 14 14 14h32M114 68v32q0 14 -14 14H68" stroke="${h}"/></g>
 <g fill="url(#edge)"><g fill="${c}" opacity=".8" filter="url(#f)">${cells}</g><g fill="${h}">${cells}</g></g>
 <g stroke="${h}" stroke-width="7" fill="none"><rect x="-71" y="-71" width="42" height="42" rx="3"/><rect x="29" y="-71" width="42" height="42" rx="3"/><rect x="-71" y="29" width="42" height="42" rx="3"/></g>
 <g fill="${h}"><rect x="-59" y="-59" width="18" height="18"/><rect x="41" y="-59" width="18" height="18"/><rect x="-59" y="41" width="18" height="18"/></g>
 <path d="M-190 3h380v9h-380z" fill="url(#beam)" filter="url(#f)"/>
 <path d="M-190 5h380v3h-380z" fill="url(#beam)"/>
 </g>`;
});
