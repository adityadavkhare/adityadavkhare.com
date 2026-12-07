'use strict';
(() => {
  const canvas=document.getElementById('night'),ctx=canvas.getContext('2d');
  if (!ctx) return;
  const letter=document.getElementById('letter'), replay=document.getElementById('replay');
  const still=matchMedia('(prefers-reduced-motion: reduce)'),TAU=2*Math.PI;
  const plate=document.createElement('canvas'),foreground=document.createElement('canvas');
  let W,H,dpr,floor,unit,radius,moonX,moonY,waterY,elapsed=0,previous=null,request=0;
  let seed=19;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const clamp=n=>Math.max(0,Math.min(1,n));
  const ease=(t,a,b)=>{const n=clamp((t-a)/(b-a));return n*n*(3-2*n)};
  function ellipse(g,x,y,rx,ry,paint){g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=paint;g.fill();}
  function line(g,x,y,xx,yy,color,width){g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.lineWidth=width;g.strokeStyle=color;g.lineCap='round';g.stroke();}
  function gradient(g,y1,y2,stops){const f=g.createLinearGradient(0,y1,0,y2);stops.forEach(([n,c])=>f.addColorStop(n,c));return f;}
  function glow(g,x,y,r,stops){const f=g.createRadialGradient(x,y,0,x,y,r);stops.forEach(([n,c])=>f.addColorStop(n,c));ellipse(g,x,y,r,r,f);}
  const shapes=new Map();
  function path(g,shape,fill,stroke,width=1){
    if(!shapes.has(shape))shapes.set(shape,new Path2D(shape));
    const p=shapes.get(shape);
    if(fill){g.fillStyle=fill;g.fill(p);}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke(p);}
  }
  const specks=[],flies=[],ripples=[],stalks=[];
  function tree(g,x,y,h,color){
    g.fillStyle=color;g.fillRect(x-h*.014,y-h*.80,h*.028,h*.81);
    g.beginPath();g.moveTo(x,y-h);
    const side=[];
    for(let i=1;i<=13;i++){
      const f=i/14,w=h*(.014+.19*Math.pow(f,.77))*(.86+.23*rand());
      side.push([w,f]);g.lineTo(x+w*.55,y-h+f*h-h*.065);g.lineTo(x+w,y-h+f*h);
    }
    for(let i=side.length-1;i>=0;i--){const [w,f]=side[i];g.lineTo(x-w*(.87+.15*rand()),y-h+f*h);g.lineTo(x-w*.48,y-h+f*h-h*.065);}
    g.closePath();g.fill();
  }
  function landscape(){
    const g=plate.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);seed=847;
    const sky=gradient(g,0,H,[[0,'#101830'],[.26,'#243750'],[.51,'#62758a'],[.68,'#cca9a5'],[.80,'#788698'],[1,'#182c42']]);
    g.fillStyle=sky;g.fillRect(0,0,W,H);
    glow(g,moonX,moonY,radius*3.5,[[0,'rgba(255,222,176,.43)'],[.48,'rgba(247,197,175,.12)'],[1,'rgba(248,201,177,0)']]);
    specks.length=0;
    for(let i=0;i<Math.min(510,W*H/1900);i++){
      const x=rand()*W,y=rand()*H*.68,r=(.32+rand()*.93)*Math.min(1.2,W/500+.35),a=.14+rand()*.62;
      if(Math.hypot(x-moonX,y-moonY)<radius*1.02)continue;
      ellipse(g,x,y,r,r,'rgba(244,232,214,'+a+')');if(i%11===0)specks.push({x,y,r,a,phase:rand()*TAU});
    }
    const lunar=gradient(g,moonY-radius,moonY+radius,[[0,'#fff0cf'],[.5,'#f8dab9'],[1,'#e6bca7']]);
    ellipse(g,moonX,moonY,radius,radius,lunar);g.save();g.clip();
    for(let i=0;i<175;i++){
      const x=moonX+(rand()-.5)*2*radius,y=moonY+(rand()-.5)*2*radius,r=(.015+rand()*.09)*radius;
      glow(g,x,y,r,[[0,'rgba(179,135,123,.082)'],[1,'rgba(189,144,132,0)']]);
    }g.restore();
    for(let i=0;i<32;i++){
      const y=(.39+rand()*.33)*H,x=rand()*W,w=W*(.065+rand()*.22);
      const mist=g.createLinearGradient(x-w,0,x+w,0);mist.addColorStop(0,'rgba(215,196,201,0)');mist.addColorStop(.5,'rgba(220,204,203,.10)');mist.addColorStop(1,'rgba(215,196,201,0)');
      ellipse(g,x,y,w,(1+rand()*4)*unit,mist);
    }
    // Receding ridges leave a low saddle in front of the moon.
    for(let layer=0;layer<4;layer++){
      const yAt=x=>{const f=x/W,edge=Math.pow(Math.abs(f-.5)*2,1.22);
        return H*(.673+layer*.016-edge*(.112-layer*.014))+(Math.sin(f*15+layer*2.2)+.52*Math.sin(f*38+layer*1.9)+.21*Math.cos(f*90+layer))*H*(.010-layer*.0016);};
      const colors=['#8a8795','#737e90','#566e80','#405f72'];
      g.beginPath();g.moveTo(-4,H);for(let x=-4;x<=W+6;x+=3)g.lineTo(x,yAt(x));g.lineTo(W+6,H);g.closePath();g.fillStyle=colors[layer];g.fill();
      if(layer>1)for(let x=-1;x<W+3;x+=2.5){const h=(2+rand()*6)*unit;tree(g,x,yAt(x)+2,h,colors[layer]);}
    }
    g.fillStyle=gradient(g,waterY,H*.91,[[0,'#8195a4'],[.27,'#647e91'],[.62,'#3e5c73'],[1,'#21384f']]);
    g.fillRect(0,waterY,W,H-waterY);
    ripples.length=0;
    for(let i=0;i<490;i++){
      const f=rand(),x=moonX+(rand()+rand()+rand()-1.5)*radius*(.18+f*.84),y=waterY+f*H*.126;
      ripples.push([x,y,(2+rand()*17)*unit*(.5+f),rand()*TAU,.14+rand()*.49]);
    }
    for(let i=0;i<W*.55;i++){const x=rand()*W,y=waterY+rand()*H*.14;line(g,x,y,x+rand()*24*unit,y,'rgba(208,205,199,.14)',.7*unit);}
    // Woodcut-like trees frame the shoreline without crossing the silhouettes.
    for(let side=0;side<2;side++)for(let band=0;band<2;band++){
      const span=W*(.26-band*.08);
      for(let i=0;i<Math.ceil(span/(3*unit));i++){const f=rand(),u=span*f,x=side?W-u:u;
        const h=(.09+.10*band)*H*(1-f)*(.45+.64*rand());
        tree(g,x,H*(.763+.016*band-.03*(1-f)),Math.max(3,h),band?'#20394c':'#2e495c');}
    }
    // Fine paper grain is baked once, including the moon and the distant water.
    for(let i=0;i<Math.min(W*H/14,85000);i++){
      g.fillStyle=i%2?'rgba(5,19,32,.041)':'rgba(255,245,223,.048)';
      g.fillRect(rand()*W,rand()*H,1.1,1.1);
    }
    const fg=foreground.getContext('2d');fg.setTransform(dpr,0,0,dpr,0,0);fg.clearRect(0,0,W,H);
    const bank=x=>floor+H*(.008*Math.sin((x/W-.5)*8)+.007*Math.sin((x/W-.5)*18)-.073*Math.pow((x/W-.5)*2,2));
    fg.beginPath();fg.moveTo(-3,H);for(let x=-3;x<W+5;x+=3)fg.lineTo(x,bank(x));fg.lineTo(W+5,H);fg.closePath();
    fg.fillStyle=gradient(fg,floor-H*.085,H,[[0,'#172d3c'],[.6,'#111f30'],[1,'#101b2c']]);fg.fill();
    for(let i=0;i<W*1.25;i++){const x=rand()*W,y=bank(x)+2*unit,h=(1+rand()*7)*unit;
      fg.beginPath();fg.moveTo(x-1.2*unit,y);fg.quadraticCurveTo(x,y-h*.6,x+h*.48,y-h);fg.lineTo(x+unit,y);fg.fillStyle='#192e3a';fg.fill();}
    stalks.length=0;
    for(let i=0;i<Math.min(145,W*.16);i++){const side=i%2,f=Math.pow(rand(),1.6),x=(side?1-f*.48:f*.48)*W;
      const h=(9+rand()*27+Math.pow(1-f,2)*21)*unit;
      stalks.push({x,y:bank(x)+(4+rand()*12)*unit,h,slant:(rand()-.44)*h*.73,phase:rand()*TAU,flower:rand()>.67});}
    flies.length=0;for(let i=0;i<31;i++)flies.push({x:W*(.1+rand()*.8),y:H*(.60+rand()*.24),r:.55+rand()*1.2,phase:rand()*TAU});
  }
  function joint(g,a,b,c,width1,width2){
    line(g,...a,...b,'#15222c',width1);line(g,...b,...c,'#15222c',width2);
  }
  function couple(t){
    const kneel=ease(t,2.5,5.6),offer=ease(t,4.6,8.3),receive=ease(t,8,11);
    const g=ctx;g.save();g.translate(W*.5,floor+.6*unit);g.scale(unit,unit);
    const x=-54-24*(1-ease(t,.15,3.35)),hip=-86+43*kneel;
    const sway=Math.sin(t*1.1)*.55,step=Math.sin(ease(t,0,3)*Math.PI*2)*(1-kneel);
    g.save();g.translate(x,0);
    joint(g,[0,hip-1],[-8-14*kneel,hip*.46+18*kneel],[-11-21*kneel,-3],12,9);
    joint(g,[2,hip],[12+17*kneel,hip*.54-10*kneel],[12+13*kneel+step*5,-4],13,9);
    g.fillStyle='#14222d';ellipse(g,15+13*kneel+step*5,-2,9,3.6,g.fillStyle);
    ellipse(g,-12-21*kneel,-1,8,3.5,'#14222d');
    g.translate(0,hip+sway);g.rotate(-.03-.055*kneel);
    path(g,'M-12 5 Q-13 -10 -16 -30 L-17 -41 Q-17 -48 -7 -50 L3 -53 Q17 -51 18 -43 L12 -15 L13 5 Q3 8 -12 5Z','#172630');
    g.save();g.translate(0,-17);g.scale(.78,.78);g.translate(0,-4);
    path(g,'M-2 -39 L-1 -48 L8 -51 L9 -40 L5 -35Z','#1a2a33');
    path(g,'M-5 -47 Q-13 -52 -10 -63 Q-8 -72 1 -71 Q9 -73 14 -66 L12 -63 L14 -58 L18 -53 L14 -52 Q15 -47 12 -45 Q9 -43 3 -45 L0 -42Z','#172630');
    path(g,'M-10 -57 Q-14 -62 -10 -69 L-12 -71 Q-6 -71 -3 -75 Q1 -72 7 -73 Q15 -73 16 -68 Q13 -64 8 -63 Q2 -66 -1 -59 L-4 -54Z','#192832');
    path(g,'M-4 -73 Q7 -76 14 -69',null,'#ac9990',.65);
    g.restore();
    const palm=[17+24*offer,-18-8*offer],elbow=[14+4*offer,-19+6*offer];
    joint(g,[9,-42],elbow,palm,9,5.5);
    path(g,'M2 -51 L11 -45 L8 -38',null,'#68747a',.75);
    g.translate(...palm);path(g,'M-2 -2 Q0 -4 3 -3 L7 -4 Q11 -5 10 -3 L5 0 L0 2Z','#26333b');
    const handY=hip+sway+palm[1];g.restore();
    // Her hem and loose hair move independently in the lakeside breeze.
    g.save();g.translate(51,0);g.scale(1.02,1.09);
    joint(g,[-5,-43],[-6,-20],[-8,-2],6,4.5);joint(g,[4,-42],[6,-21],[8,-2],6,4.5);
    ellipse(g,-10,-1.5,6.4,2.2,'#17252f');ellipse(g,6,-1.2,6.5,2.2,'#17252f');
    g.save();g.rotate(-receive*.025);
    path(g,'M-11 -106 Q-12 -113 -4 -116 L3 -118 L11 -114 Q15 -110 11 -97 Q6 -87 8 -79 Q12 -68 14 -58 Q17 -42 24 -23 Q7 -18 -18 -23 Q-16 -45 -14 -62 Q-15 -72 -10 -80 Q-6 -88 -11 -106Z','#1b2b36');
    g.save();g.translate(7,-71);g.rotate(.05*Math.sin(t*1.1));path(g,'M-2 0 Q5 12 11 23 Q18 37 24 47 Q14 52 3 49 L-5 24Z','#1a2a34');g.restore();
    g.save();g.translate(0,-115);g.scale(.77,.77);g.translate(0,103);
    path(g,'M0 -102 L-2 -111 L6 -115 L8 -102Z','#202e38');
    path(g,'M-10 -123 Q-10 -132 0 -134 Q12 -134 14 -122 L9 -111 Q5 -109 0 -109 Q-7 -107 -9 -114 L-13 -115 L-10 -120Z','#22313a');
    path(g,'M-11 -124 Q-14 -132 -5 -136 Q2 -140 11 -133 Q16 -128 15 -120 Q16 -111 25 -106 Q16 -104 9 -110 Q13 -102 18 -99 Q6 -99 3 -108 Q-1 -113 1 -123 Q-6 -121 -11 -124Z','#1a2934');
    path(g,'M-10 -132 Q-1 -140 8 -134',null,'#b3a29a',.75);
    g.save();g.translate(10,-119);g.rotate(Math.sin(t*.85)*.075);path(g,'M0 -3 Q7 8 15 9 Q23 11 27 8 Q21 15 11 13 Q2 12 -2 6Z','#1d2c36');g.restore();
    g.restore();
    const hand=[-15-receive*19,-78+receive*6];
    joint(g,[-8,-108],[-11-receive*6,-85],hand,6.9,4.6);
    ellipse(g,hand[0]-1,hand[1]+.6,3.1,2.15,'#22313a');
    path(g,'M-10 -111 Q-4 -107 2 -108 M-10 -80 Q-3 -79 6 -82',null,'#69767a',.7);
    path(g,'M5 -75 Q6 -49 16 -26',null,'#425360',.7);
    g.restore();g.restore();
    const born=ease(t,5.35,7.8),float=ease(t,7.2,10.8);
    if(born>0){
      const hx=x+palm[0]+5+float*13,hy=handY-8-15*float+Math.sin(t*1.5)*1.2;
      g.save();g.translate(hx,hy);const mag=born*(.73+.08*Math.sin(t*2.2));g.scale(mag,mag);
      glow(g,0,-2,34,[[0,'rgba(255,180,157,.65)'],[.47,'rgba(250,135,140,.15)'],[1,'rgba(255,142,130,0)']]);
      path(g,'M0 10 C-3 7 -15 0 -14 -7 C-13 -17 -3 -15 0 -9 C5 -17 14 -15 15 -7 C16 -1 6 7 0 10Z',gradient(g,-14,10,[[0,'#ffe1d4'],[.45,'#ffa99f'],[1,'#d96980']]),'#af657a',.7);
      g.restore();
    }
    g.restore();
  }
  function draw(t){
    const promise=still.matches?1:ease(t,7.7,9.4)*(1-ease(t,13.2,14.8));
    letter.style.setProperty("--promise",promise);
    letter.style.setProperty("--forever",still.matches?1:ease(t,14.3,16.6));
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.drawImage(plate,0,0,W,H);
    for(const s of specks){const a=.14+.36*(.5+.5*Math.sin(t*.6+s.phase));line(ctx,s.x-s.r*2.7,s.y,s.x+s.r*2.7,s.y,'rgba(255,239,209,'+a+')',.65);line(ctx,s.x,s.y-s.r*3.5,s.x,s.y+s.r*3.5,'rgba(255,239,209,'+a+')',.65);}
    for(const [x,y,length,phase,a] of ripples){const n=.5+.5*Math.sin(t*1.05+phase);
      line(ctx,x+Math.sin(t*.38+phase)*unit*2,y,x+length*(.4+n*.6),y,'rgba(249,216,187,'+a*(.35+.65*n)+')',.78*unit);}
    ctx.drawImage(foreground,0,0,W,H);couple(t);
    ctx.lineCap='round';
    for(const s of stalks){
      const tipX=s.x+s.slant+Math.sin(t*.72+s.phase)*s.h*.075,tipY=s.y-s.h;
      ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.quadraticCurveTo(s.x+s.slant*.26,s.y-s.h*.62,tipX,tipY);ctx.strokeStyle='#203441';ctx.lineWidth=1.22*unit;ctx.stroke();
      for(let j=1;j<4;j++){const f=j/4,xx=s.x+(tipX-s.x)*f*f,yy=s.y-s.h*f,side=j%2?1:-1;
        ctx.beginPath();ctx.moveTo(xx,yy);ctx.quadraticCurveTo(xx+side*s.h*.14,yy-1,xx+side*s.h*.19,yy-s.h*.12);ctx.quadraticCurveTo(xx+side*s.h*.11,yy-s.h*.13,xx,yy);ctx.fillStyle='#213742';ctx.fill();}
      if(s.flower){for(let j=0;j<4;j++){const a=j*TAU/4+s.phase;ellipse(ctx,tipX+Math.cos(a)*1.9*unit,tipY+Math.sin(a)*1.9*unit,1.65*unit,1.35*unit,'#a49294');}ellipse(ctx,tipX,tipY,unit,unit,'#c4a694');}
    }
    for(const f of flies){const x=f.x+Math.sin(t*.38+f.phase)*9*unit,y=f.y+Math.cos(t*.55+f.phase)*6*unit,a=.14+.56*Math.pow(.5+.5*Math.sin(t*.95+f.phase),2);
      glow(ctx,x,y,5*unit,[[0,'rgba(249,207,145,'+a*.55+')'],[1,'rgba(255,214,175,0)']]);ellipse(ctx,x,y,f.r*unit*.65,f.r*unit*.65,'rgba(255,229,177,'+a+')');}
  }
  function resize(){
    W=letter.clientWidth;H=letter.clientHeight;dpr=Math.min(devicePixelRatio||1,1.75);
    for(const c of [canvas,plate,foreground]){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);}
    unit=Math.min(H/625,W/247);floor=H*.812;waterY=H*.716;moonX=W*.235;moonY=H*.527;radius=Math.min(H*.103,W*.126);
    landscape();draw(still.matches?14:elapsed);
  }
  function frame(now){
    if(previous!==null)elapsed+=(now-previous)/1000;previous=now;
    draw(elapsed);if(elapsed>17)replay.hidden=false;
    request=requestAnimationFrame(frame);
  }
  function sync(){cancelAnimationFrame(request);previous=null;
    if(still.matches){draw(14);replay.hidden=true;}
    else if(!document.hidden)request=requestAnimationFrame(frame);}
  replay.addEventListener('click',()=>{elapsed=0;previous=null;replay.hidden=true;draw(0);sync();});
  document.addEventListener('visibilitychange',sync);still.addEventListener('change',sync);
  resize();new ResizeObserver(resize).observe(letter);sync();
})();
