'use strict';
const shop=Lab && (() => {
 const {T,V,scene,group,box,ball,cyl,torus,tube,bar,bolt,label,batch,shade}=Lab;
 const props=group(), machine=group(), ground=.18;
 // A cut-away patch of shop floor, with painted lane markings and a cable trench.
 box(props,-.1,-.07,0,8.65,.38,4.7,'iron',.17);
 box(props,-.1,.11,0,8.52,.12,4.59,'slate',.11);
 for(let i=0;i<7;i++)for(let j=0;j<4;j++){
   box(props,-3.75+i*1.21,.174,-1.68+j*1.14,1.197,.025,1.126,['#657170','#6a7470','#626f6f'][(i+2*j)%3],.012);
 }
 for(let i=0;i<12;i++) box(props,-3.85+i*.27,.191,1.95,.16,.009,.075,'ochre',.003);
 for(let i=0;i<5;i++){box(props,3.73,.194,-1.62+i*.27,.35,.012,.12,'iron',.012); for(let j=0;j<4;j++)box(props,3.59+j*.075,.202,-1.62+i*.27,.02,.008,.09,'slate',0);}
 tube(props,[[-3.6,.22,1],[-3.45,.22,1.7],[-2.45,.22,1.82],[-2.12,.22,1.61],[-2.82,.22,1.35],[-3.25,.24,.5]],.035,'rubber');
 // A steel bench with a thick laminated top, drawers and a slotted lower shelf.
 const top=1.52;
 for(const x of [-3.68,.36])for(const z of [-.79,.76]){
   box(props,x,.81,z,.15,1.21,.15,'navy',.025);box(props,x,.24,z,.26,.1,.26,'rubber');
 }
 box(props,-1.65,.49,0,4.25,.10,1.60,'teal');
 box(props,-1.65,1.29,0,4.48,.24,1.83,'navy');
 box(props,-1.65,1.46,0,4.62,.16,1.97,'wood',.055);
 box(props,-1.65,1.545,0,4.59,.035,1.95,'#b58c62',.016);
 for(let i=0;i<3;i++){
   box(props,-2.86,1.15-i*.205,.02,1.35,.18,1.4,'teal');
   box(props,-2.86,1.18-i*.205,.747,.51,.046,.08,'steel');
 }
 label(props,'FIELD SERVICE',-1.25,1.29,.93,1.27,.14,'#27434b','#e1d8bb');
 for(const x of [-3.73,.43])bolt(props,x,1.31,.935);
 // Tools are built as actual silhouettes, including open jaws and rotating discs.
 function wrench(p,x,y,z,scale=1,rot=0){
   const a=group(p,x,y,z);a.scale.setScalar(scale);a.rotation.z=rot;
   box(a,0,0,0,.10,.70,.08,'steel');torus(a,0,-.37,0,.096,.036,'steel');
   torus(a,0,.35,0,.152,.055,'silver','z',1.47*Math.PI).rotation.z=Math.PI*.8;
   return a;
 }
 function pliers(p,x,y,z){
   bar(p,[x-.075,y+.04,z],[x+.11,y-.28,z],.043,'orange');
   bar(p,[x+.075,y+.04,z],[x-.11,y-.28,z],.043,'orange');
   bar(p,[x-.08,y+.2,z],[x+.06,y-.02,z],.037,'steel');
   bar(p,[x+.08,y+.2,z],[x-.06,y-.02,z],.037,'steel');
   cyl(p,x,y,z+.025,.05,.065,'silver','z');
 }
 // A jumbled pegboard: sockets, wire rolls, pliers, hanging spanners and a task lamp.
 for(const x of [-3.76,-.06]) box(props,x,1.97,-1.06,.10,3.52,.12,'iron');
 box(props,-1.91,2.74,-1.12,3.92,1.94,.14,'navy',.09);
 box(props,-1.91,2.74,-1.025,3.75,1.75,.07,'#36565b');
 for(let i=0;i<22;i++)for(let j=0;j<9;j++) cyl(props,-3.64+i*.165,2.04+j*.17,-.978,.026,.008,'dark','z',8);
 for(let i=0;i<3;i++)wrench(props,-3.46+i*.31,2.98,-.88,1-i*.12,-.13+i*.13);
 pliers(props,-2.28,3.08,-.87);
 for(let i=0;i<2;i++){
   const x=-1.72+i*.5;
   for(let j=0;j<3;j++)torus(props,x,3.02,-.90+j*.022,.18+j*.008,.025,i?'orange':'wire');
   tube(props,[[x+.1,2.87,-.87],[x+.13,2.68,-.82],[x+.03,2.55,-.80]],.024,i?'orange':'wire');
 }
 box(props,-2.85,2.16,-.82,1.43,.075,.4,'steel');
 for(let i=0;i<7;i++){cyl(props,-3.39+i*.17,2.3,-.80,.068,.23-i*.012,'silver');cyl(props,-3.39+i*.17,2.421-i*.006,-.80,.035,.012,'dark','y',6);}
 box(props,-1.91,3.73,-.99,4.1,.13,.35,'iron');
 box(props,-1.91,3.65,-.91,3.81,.035,.16,'white');
 // Welding unit on its own trolley, hose, gun, electrode reel and shielding bottle.
 const welder=group(props,-3.27,.56,1.18);
 for(const x of [-.40,.40])for(const z of [-.19,.21])cyl(welder,x,-.18,z,.135,.08,'rubber','z');
 box(welder,0,.15,0,1.1,.66,.66,'ochre',.09);
 box(welder,0,.15,.337,.96,.49,.035,'charcoal');
 box(welder,-.2,.27,.365,.38,.11,.015,'dark');label(welder,'ARC  /  80',-.18,.27,.377,.37,.085,null,'#b8f4c6');
 for(let i=0;i<2;i++)cyl(welder,.19+i*.15,.25,.375,.054,.07,'steel','z');
 for(let i=0;i<5;i++)box(welder,-.23+i*.092,.07,.361,.055,.14,.021,'slate',.015);
 tube(welder,[[-.24,.48,0],[-.24,.62,0],[.23,.62,0],[.23,.48,0]],.042,'rubber');
 tube(props,[[-2.91,.61,1.54],[-2.69,.28,1.7],[-1.95,.225,1.54],[-2.06,.42,1.12],[-2.30,1.26,.98],[-2.43,1.62,.75]],.044,'rubber');
 cyl(props,-3.57,2.04,-.44,.18,.93,'teal');ball(props,-3.57,2.52,-.44,.18,.14,.18,'teal');cyl(props,-3.57,2.7,-.44,.061,.18,'copper');torus(props,-3.57,2.8,-.44,.089,.018,'red','y');
 // Solder station with coiled rest and a hot-end pencil.
 box(props,-3.27,1.65,.26,.79,.19,.56,'navy');
 box(props,-3.27,1.77,.34,.58,.04,.23,'charcoal');
 for(let i=0;i<6;i++){const coil=torus(props,-3.48+i*.056,1.87+i*.033,.13,.112,.019,'steel','x');coil.rotation.z=.43;}
 bar(props,[-3.53,1.84,.13],[-3.05,2.1,.13],.03,'silver');
 bar(props,[-3.10,2.07,.13],[-2.87,2.20,.13],.063,'teal');
 tube(props,[[-2.85,2.21,.13],[-2.72,2.06,.06],[-2.72,1.61,-.17],[-3.16,1.6,-.11]],.022,'rubber');
 // An angle grinder with a scalloped abrasive cutting wheel.
 const grinder=group(props,-2.60,1.67,-.36);grinder.rotation.y=-.45;
 cyl(grinder,0,0,0,.105,.55,'orange','x');cyl(grinder,-.27,0,0,.096,.15,'rubber','x');
 box(grinder,.30,-.01,0,.21,.20,.2,'steel');cyl(grinder,.32,-.095,.10,.20,.045,'charcoal','z');cyl(grinder,.32,-.095,.136,.075,.028,'steel','z');bar(grinder,[.16,.03,.03],[.16,.16,.18],.041,'rubber');
 // Flywheel motor: exposed windings, laminated core, shaft and sprung mounting bed.
 const motor=group(machine,-1.05,2.35,.02);
 box(machine,-1.03,1.64,.02,1.84,.14,1.29,'iron');
 for(const x of [-1.71,-.39])for(const z of [-.42,.48]){cyl(machine,x,1.78,z,.105,.16,'copper');cyl(machine,x,1.86,z,.14,.055,'steel');}
 box(motor,0,-.45,0,1.57,.15,1.04,'teal');
 cyl(motor,0,.03,-.18,.61,.67,'teal','z',48);
 for(let i=0;i<6;i++)cyl(motor,0,.03,-.47+i*.1,.65,.038,'navy','z',48);
 torus(motor,0,.03,.21,.585,.075,'steel');torus(motor,0,.03,.25,.48,.075,'iron');
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6,p=group(motor,.49*Math.cos(a),.03+.49*Math.sin(a),.32);p.rotation.z=a;
   box(p,0,0,0,.19,.15,.22,'copper');
   for(let k=0;k<4;k++)box(p,-.075+k*.05,0,.12,.024,.14,.045,'ochre',.01);
 }
 const rotor=group(motor,0,.03,.47);
 cyl(rotor,0,0,0,.31,.18,'iron','z');
 for(let i=0;i<7;i++){
   const a=i*2*Math.PI/7,p=group(rotor,Math.cos(a)*.24,Math.sin(a)*.24,.11);p.rotation.z=a-.42;
   box(p,0,0,0,.31,.072,.085,'silver');
 }
 cyl(rotor,0,0,.16,.135,.21,'steel','z',8);cyl(rotor,0,0,.27,.067,.04,'ochre','z',6);
 const cover=group(machine,-.71,1.88,.72);
 box(cover,0,0,0,.71,.23,.08,'teal');for(let i=0;i<5;i++)box(cover,-.23+.12*i,0,.047,.04,.13,.015,'dark',.009);
 for(const x of [-.31,.31])bolt(cover,x,0,.058,.027);
 // Connectors above the table edge are deliberately oversized and colour-coded.
 const posts=[V(-.32,2.06,.48),V(.03,1.83,.74)];
 posts.forEach((a,i)=>{box(machine,a.x,a.y-.055,a.z-.09,.24,.19,.22,'iron');cyl(machine,a.x,a.y,a.z+.04,.094,.13,i?'wire':'red','z');});
 const meter=group(props,-2.56,1.86,.74);meter.rotation.x=-.27;meter.rotation.z=-.09;
 box(meter,0,0,0,.51,.78,.19,'yellow',.085);box(meter,0,0,.102,.42,.65,.028,'charcoal');
 box(meter,0,.19,.125,.34,.17,.02,'#adbc9a');
 const digits=label(meter,'24.0',0,.19,.139,.31,.14,null,'#243129','bold 103px monospace');
 cyl(meter,0,-.06,.143,.115,.04,'slate','z');const dial=box(meter,0,-.06,.18,.045,.16,.04,'cream',.012);dial.rotation.z=-.4;
 for(let i=0;i<2;i++)cyl(meter,-.105+i*.21,-.24,.13,.045,.05,i?'red':'rubber','z');
 tube(props,[[-2.46,1.67,.92],[-2.24,1.51,1.11],[-2.04,1.08,1.09],[-1.69,1.11,1.15],[-1.55,1.58,.94],[-1.45,1.61,.76]],.021,'red');
 tube(props,[[-2.67,1.67,.92],[-2.61,1.57,1.08],[-2.23,1.23,1.12],[-1.97,1.61,.88]],.021,'rubber');
 // Salvaged parts and a welding mask under the bench.
 const mask=group(props,-1.29,.75,.35);mask.rotation.z=-.17;mask.rotation.y=.21;
 box(mask,0,0,0,.57,.46,.41,'iron',.12);box(mask,0,.06,.204,.42,.18,.035,'ochre',.017);box(mask,0,.06,.225,.33,.115,.016,'navy',.007);
 const armature=group(props,-.38,.70,.33);armature.rotation.y=.44;cyl(armature,0,0,0,.14,.71,'copper','x');
 for(let i=0;i<6;i++)cyl(armature,-.19+i*.076,0,0,.19,.041,'iron','x');
 cyl(armature,0,0,0,.049,1,'steel','x');
 for(let i=0;i<4;i++)torus(props,-.71,.59+i*.04,-.49,.30,.035,'rubber','y');
 // Scuffed bench top, pencil and a folded electrical drawing.
 const drawing=group(props,-1.95,1.57,.48);drawing.rotation.y=-.31;
 box(drawing,0,0,0,.62,.009,.39,'cream',0);
 for(let i=0;i<4;i++){box(drawing,-.21+i*.108,.010,.01,.004,.003,.19,'teal',0);box(drawing,-.17+i*.104,.010,.07,.079,.003,.004,'teal',0);}
 bar(drawing,[-.21,.025,.16],[.21,.025,.105],.013,'ochre');
 const scratchCanvas=document.createElement('canvas');scratchCanvas.width=768;scratchCanvas.height=350;
 const ink=scratchCanvas.getContext('2d');let seed=127;
 const fraction=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<590;i++){const x=fraction()*768,y=fraction()*350;ink.strokeStyle=i%3?'rgba(69,43,30,.29)':'rgba(255,238,200,.53)';ink.lineWidth=.4+fraction()*1.1;
 ink.beginPath();ink.moveTo(x,y);ink.lineTo(x+fraction()*27,y+fraction()*6-3);ink.stroke();}
 for(let i=0;i<18;i++){const x=85+fraction()*520,y=60+fraction()*205,r=3+fraction()*12;const spot=ink.createRadialGradient(x,y,0,x,y,r);spot.addColorStop(0,'rgba(48,45,33,.22)');spot.addColorStop(1,'rgba(48,45,33,0)');ink.fillStyle=spot;ink.fillRect(x-r,y-r,2*r,2*r);}
 const finish=new T.Mesh(new T.PlaneGeometry(4.52,1.87),new T.MeshBasicMaterial({map:new T.CanvasTexture(scratchCanvas),transparent:true,depthWrite:false}));
 finish.rotation.x=-Math.PI/2;finish.position.set(-1.65,1.565,0);props.add(finish);
 const tool=wrench(props,.14,1.60,.08,.76,.1);tool.rotation.x=-Math.PI/2;tool.rotation.z=-.56;
 // Floor parts bin, loose fasteners, tissue roll and oily cloth.
 box(props,2.89,.35,-.83,1.12,.32,.62,'teal');box(props,2.89,.52,-.83,1.04,.025,.54,'dark');
 for(let i=0;i<6;i++)cyl(props,2.47+i*.15,.54,-.82+(i%2)*.09,.079,.09,'steel','y',6);
 const spool=group(props,3.33,.45,.04);
 for(const y of [-.19,.19])cyl(spool,0,y,0,.29,.055,'ochre');
 for(let i=0;i<6;i++)torus(spool,0,-.15+i*.057,0,.22,.037,'copper','y');
 for(let i=0;i<8;i++){const x=-2.46+(i*0.231)%1.67,z=.59+Math.sin(i*1.8)*.18;cyl(props,x,1.589,z,.043,.038,'steel','y',6);}
 // Articulated bench lamp.
 const lamp=group(props,.35,1.57,-.80);cyl(lamp,0,.045,0,.21,.09,'iron');
 bar(lamp,[0,.08,0],[.18,.95,-.08],.049,'teal');bar(lamp,[.18,.95,-.08],[-.28,1.37,.12],.046,'teal');
 for(const a of [[0,.11,0],[.18,.95,-.08],[-.28,1.37,.12]])cyl(lamp,...a,.086,.11,'steel','z');
 const bell=group(lamp,-.31,1.31,.13);bell.rotation.z=-.44;cyl(bell,0,0,0,.13,.25,'ochre','y',32,.29);
 cyl(bell,0,-.13,0,.245,.013,'white');
 shade(props,-1.64,.20,.08,5,2.4);shade(props,2.1,.20,.55,2.0,1.32);
 batch(props);
 return {motor,rotor,cover,posts,meter,dial,digits,props,machine,ground};
})();
