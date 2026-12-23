// Orthographic projection. The coast is sampled only once, then redrawn on resize or drag.
// The decorative network and its moving highlights do not represent live traffic.
(() => {
  'use strict';
  const base = document.getElementById('globe');
  const signals = document.getElementById('signals');
  const ctx = base.getContext('2d');
  const light = signals.getContext('2d');
  if (!ctx || !light) return;
  const pi = Math.PI, rad = pi/180;
  const {sin, cos, sqrt, pow, max, min, abs, round} = Math;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (number, low, high) => min(max(number,low),high);
  const rgba = (color,alpha) => 'rgba('+color+','+clamp(alpha,0,1)+')';
  const ice = '112,255,238', aqua = '30,247,210', blue = '40,181,226';
  let W,H,R,D,scale,centerX,centerY;
  let longitude = -47, latitude = 27;
  let pitchC,pitchS,yawC,yawS;
  const roll = -10*rad, rollC = cos(roll), rollS = sin(roll);
  let paths = [], hubs = [], visible = true, previous = 0, frame = 0;
  const land = [];
  const dotBands = [];
  const seed = s => () => {
    s = (Math.imul(1664525,s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const random = seed(7563);
  function globePoint(lat, lon) {
    return [cos(lat*rad)*sin(lon*rad), sin(lat*rad), cos(lat*rad)*cos(lon*rad)];
  }
  coastlines.forEach((row,i) => {
    const lat = (i+.5)*.75-90;
    const count = round(475*cos(lat*rad));
    let k = 0;
    for (let j=0;j<count;j++) {
      const lon = 360*(j+(i%2 ? .5 : 0))/count-180;
      while (k<row.length && row[k]<(lon+180)*10) k++;
      if (k%2) {
        const pos = globePoint(lat,lon);
        land.push([...pos,random(),random()]);
      }
    }
  });
  for (let i=0;i<8;i++) {
    dotBands.push('rgb('+round(11+2.45*i*i)+','+round(97+22*i)+','+round(123+16*i)+')');
  }
  const places = {
    california:[37,-122], mexico:[19,-99], chicago:[42,-88], tn:[36.5,-87.35],
    newYork:[40.7,-74], seattle:[47,-122], ottawa:[45,-75.7], alaska:[61,-150],
    lima:[-12,-77], rio:[-22,-43], fortaleza:[-3.7,-38], buenosAires:[-34.6,-58],
    dublin:[53,-6], london:[51,0], paris:[49,2], spain:[40,-4], oslo:[60,10],
    iceland:[65,-18], berlin:[52,13.5], morocco:[32,-7], lagos:[6.5,3.3], cairo:[30,31],
    cape:[-33.9,18.4], kenya:[-1,37], dubai:[25,55], delhi:[28.6,77], tokyo:[35.6,139],
    mumbai:[19,73], singapore:[1.3,103.8], sydney:[-33.9,151], seoul:[37.5,127],
    taipei:[25,121.5], bangkok:[13.8,100.5], perth:[-32,116], anchorage:[61,-149]
  };
  const nodes = Object.fromEntries(Object.entries(places).map(([key,point]) => [key,globePoint(...point)]));
  const connections = [
    ['california','tn',.16,1],['tn','london',.41,1],['newYork','paris',.19,.55],
    ['california','london',.47,.55],['spain','rio',.3,.82],['rio','tn',.36,1],
    ['mexico','lima',.16,.83],['lima','rio',.14,.8],['tn','mexico',.11,.7],
    ['newYork','fortaleza',.24,.48],['newYork','iceland',.18,.56],['london','lagos',.24,.72],
    ['london','delhi',.33,1],['spain','cairo',.21,.61],['rio','lagos',.32,.7],
    ['california','alaska',.26,.83],['london','oslo',.1,.7],['tn','newYork',.09,.64],
    ['chicago','seattle',.18,.52],['buenosAires','cape',.4,.65],['rio','buenosAires',.16,.74],
    ['newYork','lagos',.27,.4],['lagos','kenya',.31,.6],['lagos','cape',.21,.63],
    ['oslo','tokyo',.4,.56],['cape','dubai',.27,.76],['mexico','tokyo',.5,.53],
    ['singapore','sydney',.28,.8],['sydney','perth',.22,.67],['delhi','tokyo',.34,.77],
    ['tokyo','sydney',.39,.61],['delhi','dubai',.24,.68],['dubai','singapore',.41,.89],
    ['tokyo','anchorage',.26,.72],['anchorage','seattle',.18,.76],['singapore','taipei',.23,.68],
    ['mumbai','bangkok',.16,.65],['perth','cape',.35,.65],['bangkok','seoul',.26,.63]
  ];

  // For each route, interpolate on a great circle and lift it above the surface.
  const routes = connections.map(([a,b,peak,amount]) => {
    const u = nodes[a], v = nodes[b];
    const angle = Math.acos(clamp(u[0]*v[0]+u[1]*v[1]+u[2]*v[2],-1,1));
    const points = [];
    for (let i=0;i<=88;i++) {
      const t = i/88;
      const scale = (1+peak*sin(pi*t))/sin(angle);
      const A = sin(angle*(1-t))*scale, B = sin(angle*t)*scale;
      points.push(u.map((s,k) => s*A+v[k]*B));
    }
    return {a,b,amount,points};
  });
  function project(x,y,z) {
    const horizontal = x*yawC-z*yawS;
    const toward = z*yawC+x*yawS;
    const vertical = toward*pitchS-y*pitchC;
    return [
      (horizontal*rollC-vertical*rollS)*R,
      (vertical*rollC+horizontal*rollS)*R,
      toward*pitchC+y*pitchS
    ];
  }
  function circle(c,x,y,r,fill) {
    c.beginPath();
    c.arc(x,y,r,0,2*pi);
    c.fillStyle=fill;
    c.fill();
  }
  function glow(c,x,y,r,color,strength) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,rgba(color,strength));
    g.addColorStop(.15,rgba(color,strength*.56));
    g.addColorStop(.38,rgba(color,strength*.19));
    g.addColorStop(1,rgba(color,0));
    c.fillStyle=g;
    c.fillRect(x-r,y-r,r*2,r*2);
  }
  function poly(points,color,weight,dash=[]) {
    ctx.beginPath();
    let fresh = true;
    for(const point of points){
      if(!point) { fresh = true; continue; }
      if(fresh){ctx.moveTo(point[0],point[1]);fresh=false;}
      else ctx.lineTo(point[0],point[1]);
    }
    ctx.setLineDash(dash);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function pin(c,x,y,size,amount) {
    glow(c,x,y,19*size,aqua,.46*amount);
    glow(c,x,y,7.5*size,ice,.87*amount);
    circle(c,x,y,2.5*size,rgba(ice,.79*amount));
    circle(c,x,y,1.45*size,rgba('244,255,254',amount));
  }
  function background() {
    const rand = seed(914);
    const sky = ctx.createRadialGradient(0,0,.84*R,0,0,1.64*R);
    sky.addColorStop(0,'#00c5b82b');
    sky.addColorStop(.25,'#027d8c25');
    sky.addColorStop(.62,'#04688b10');
    sky.addColorStop(1,'#03344900');
    circle(ctx,0,0,R*1.64,sky);
    for(let i=0;i<1350;i++) {
      const x=(rand()-.5)*W,y=(rand()-.5)*H;
      const radius=sqrt(x*x+y*y)/R;
      if (radius<1.01) continue;
      const strength=pow(rand(),3)*min(1,(W/2-abs(x))/(R*.48),(H/2-abs(y))/(R*.22));
      const sz=(rand()*.75+.2)*scale;
      circle(ctx,x,y,sz,rgba(i%4 ? '52,203,210' : ice,strength*.86));
      if(i%17 === 0) glow(ctx,x,y,3.8*scale,aqua,strength*.38);
    }
    for(const [x,y,r] of [[-1.23,-.75,4],[-1.42,.38,3],[1.32,.66,4],[1.03,-.98,3.5],[1.52,-.32,3],[-.92,.99,3]]) {
      const X=x*R,Y=y*R,S=r*scale;
      poly([[X-S,Y],[X+S,Y]],'#56e3ea78',.9);
      poly([[X,Y-S],[X,Y+S]],'#56e3ea78',.9);
    }
    // Fine orbital guides sit behind the data surface.
    for (const [rx,ry,angle,opacity,dashed] of [[1.56,.54,-.33,.31,0],[1.61,.58,-.33,.25,1],[1.39,.76,.54,.22,0],[1.13,1.04,-.8,.27,1]]) {
      ctx.beginPath();
      ctx.ellipse(0,0,R*rx,R*ry,angle,0,2*pi);
      ctx.lineWidth=.82*scale;
      ctx.setLineDash(dashed ? [2.3,5] : []);
      ctx.strokeStyle=rgba('64,214,208',opacity);
      ctx.stroke();
      ctx.setLineDash([]);
      if(!dashed) {
        for (const t of [3.88, .37, 2.67, 5.61]) {
          const x=rx*R*cos(t),y=ry*R*sin(t);
          const X=x*cos(angle)-y*sin(angle),Y=x*sin(angle)+y*cos(angle);
          pin(ctx,X,Y,scale*.65,.83);
        }
      }
    }
  }
  function graticule() {
    function line(points) {
      poly(points.map(p=>p[2]>0?p:null),'#20b2c030',.65*scale);
    }
    for(let lat=-80;lat<90;lat+=10) {
      const linePoints = [];
      for(let lon=0;lon<=360;lon+=3) linePoints.push(project(...globePoint(lat,lon)));
      line(linePoints);
    }
    for(let lon=0;lon<360;lon+=10) {
      const linePoints = [];
      for(let lat=-90;lat<=90;lat+=3) linePoints.push(project(...globePoint(lat,lon)));
      line(linePoints);
    }
  }
  function earth() {
    ctx.save();
    const rim = ctx.createRadialGradient(0,0,.96*R,0,0,R*1.23);
    rim.addColorStop(0,'#45ffea70');rim.addColorStop(.18,'#15ebd841');rim.addColorStop(.32,'#0acae217');rim.addColorStop(1,'#0093d000');
    circle(ctx,0,0,R*1.23,rim);
    const sea = ctx.createRadialGradient(-.36*R,-.69*R,.05*R,-.15*R,-.43*R,1.4*R);
    sea.addColorStop(0,'#0a3a47');sea.addColorStop(.49,'#062232');sea.addColorStop(.82,'#041423');sea.addColorStop(1,'#05111e');
    circle(ctx,0,0,R,sea);
    ctx.clip();
    graticule();
    const batches = dotBands.map(()=>new Path2D());
    for(const [x,y,z,a,b] of land) {
      const [X,Y,Z]=project(x,y,z);
      if(Z<0)continue;
      const sun=1-.3*Y/R-.145*X/R;
      const value=clamp(round((sun-.38)*5.15+(a-.4)*3.65+1.5*(1-Z)),0,7);
      const size=(.77+.53*b)*(.74+.26*Z)*scale;
      const path=batches[value];
      path.moveTo(X+size,Y);
      path.arc(X,Y,size,0,pi*2);
    }
    batches.forEach((path,i) => {ctx.fillStyle=dotBands[i];ctx.fill(path)});
    const shade=ctx.createLinearGradient(0,-R,.25*R,R);
    shade.addColorStop(0,'#26ffdf0b');shade.addColorStop(.4,'#00283b00');shade.addColorStop(1,'#02101ebd');
    circle(ctx,0,0,R,shade);
    const edge = ctx.createRadialGradient(0,0,R*.69,0,0,R);
    edge.addColorStop(0,'#0ae7ec00');edge.addColorStop(.69,'#0cdac709');edge.addColorStop(.92,'#28f6dc22');edge.addColorStop(1,'#55ffeb81');
    circle(ctx,0,0,R,edge);
    ctx.restore();
    const rimLine=ctx.createLinearGradient(-.44*R,-R,.45*R,R);
    rimLine.addColorStop(0,'#afffffe6');rimLine.addColorStop(.45,'#3dedeb99');rimLine.addColorStop(1,'#45d2f140');
    ctx.beginPath();
    ctx.arc(0,0,R-.25,0,pi*2);
    ctx.lineWidth=1.05*scale;
    ctx.strokeStyle=rimLine;
    ctx.stroke();
  }
  function network() {
    paths=[];
    hubs=[];
    const used=new Map();
    for (const route of routes) {
      const points=route.points.map(p => {
        const pos=project(...p);
        return pos[2]<0 && pos[0]**2+pos[1]**2<R*R ? null:pos;
      });
      if (!points[0] && !points.at(-1)) continue;
      const strength=route.amount;
      const bright=points[0] && points.at(-1) && strength>.65;
      const width=(bright?1.05:.84)*scale;
      poly(points,rgba(bright?aqua:blue,strength*.13),width*3.1);
      const grad=ctx.createLinearGradient(-R,-R*.35,R,R*.28);
      grad.addColorStop(0,rgba(aqua,strength*.58));
      grad.addColorStop(.5,rgba(ice,strength*.91));
      grad.addColorStop(1,rgba('35,222,205',strength*.7));
      poly(points,grad,width);
      for(const key of [route.a,route.b]) used.set(key,max(strength,used.get(key)||0));
      if (strength>.53) paths.push(points);
    }
    for(const [name,power] of used) {
      const [x,y,z]=project(...nodes[name]);
      if(z<0) continue;
      const size = scale*(.45+.88*power)*(name==='tn'?1.2:1);
      if (power>.95 && z>.18){
        ctx.beginPath();ctx.arc(x,y,6*size,0,2*pi);
        ctx.strokeStyle='#7affeb91';ctx.lineWidth=.65*scale;ctx.stroke();
      }
      pin(ctx,x,y,size,1);
      hubs.push([x,y,size]);
    }
    // Small satellite glints over the surface.
    const rand=seed(62);
    for(let i=0;i<195;i++){
      const t=rand()*pi*2,r=sqrt(rand())*R,x=cos(t)*r,y=sin(t)*r;
      if(i%14===0) pin(ctx,x,y,scale*.43,.82);
      else circle(ctx,x,y,rand()*.8*scale,rgba(ice,rand()*.82));
    }
  }
  function paint() {
    pitchC=cos(latitude*rad);pitchS=sin(latitude*rad);
    yawC=cos(longitude*rad);yawS=sin(longitude*rad);
    ctx.clearRect(-centerX,-centerY,W,H);
    background();
    earth();
    network();
    drawHighlights(motion.matches ? 0 : performance.now());
  }
  function drawHighlights(time) {
    light.clearRect(-centerX,-centerY,W,H);
    for(let i=0;i<paths.length;i+=2){
      const path=paths[i];
      const t=((time/(3800+i*170)+.31+i*.417)%1)*(path.length-1);
      const j=Math.floor(t),p=path[j],q=path[j+1];
      if(!p || !q)continue;
      const x=p[0]+(q[0]-p[0])*(t-j),y=p[1]+(q[1]-p[1])*(t-j);
      pin(light,x,y,.72*scale,.97);
    }
    for(let i=0;i<hubs.length;i+=3) {
      const [x,y,size]=hubs[i];
      glow(light,x,y,17*size,ice,.13+.1*sin(time*.002+i*2));
    }
  }
  function animate(time) {
    if(time-previous>1000/30) { drawHighlights(time); previous=time; }
    frame = requestAnimationFrame(animate);
  }
  function activity() {
    cancelAnimationFrame(frame);
    if (motion.matches) drawHighlights(0);
    else if(visible && !document.hidden) frame = requestAnimationFrame(animate);
  }
  function resize() {
    W=base.clientWidth;H=base.clientHeight;
    if(!W || !H) return;
    D=min(devicePixelRatio||1,2);
    R=min(W*.3,H*.389);
    scale=max(.66,R/213);
    centerX=W/2;centerY=H/2;
    for(const canvas of [base,signals]) {
      canvas.width=round(W*D);canvas.height=round(H*D);
      canvas.getContext('2d').setTransform(D,0,0,D,centerX*D,centerY*D);
    }
    paint();
  }
  let grab=null, queued=0;
  function near(event) {
    const rect=base.getBoundingClientRect();
    return (event.clientX-rect.left-centerX)**2+(event.clientY-rect.top-centerY)**2 < R*R;
  }
  base.addEventListener('pointerdown',e=>{
    if(!near(e) || e.button!==0 || !e.isPrimary)return;
    grab={x:e.clientX,y:e.clientY,latitude,longitude};
    base.setPointerCapture(e.pointerId);
    base.style.cursor='grabbing';
  });
  base.addEventListener('pointermove',e=>{
    if(!grab || !e.isPrimary){ base.style.cursor=near(e)?'grab':'auto';return; }
    longitude=grab.longitude-(e.clientX-grab.x)*66/R;
    latitude=clamp(grab.latitude+(e.clientY-grab.y)*54/R,-76,76);
    if(!queued)queued=requestAnimationFrame(()=>{paint();queued=0;});
  });
  base.addEventListener('lostpointercapture',()=>{grab=null;base.style.cursor='grab';});
  new ResizeObserver(resize).observe(base);
  new IntersectionObserver(items=>{visible=items[0].isIntersecting;activity();}).observe(base);
  motion.addEventListener('change',activity);
  document.addEventListener('visibilitychange',activity);
  resize();
})();
