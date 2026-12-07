'use strict';
const mechanic=Lab && (() => {
 const {T,V,scene,group,box,ball,cyl,torus,bar,span,bolt,label,batch}=Lab;
 const torso=group(),shell=group(torso), head=group(torso,-.025,.99,.02);
 // The enamel is chipped at the edges; hinges, bellows and cables stay exposed.
 box(shell,0,.30,0,.74,.72,.54,'ochre',.14);
 box(shell,0,.38,.12,.73,.59,.46,'cream',.15);
 box(shell,0,.50,.367,.44,.22,.048,'navy',.045);
 box(shell,-.12,.51,.399,.11,.035,.016,'led',.007);
 for(let i=0;i<4;i++)box(shell,-.04+i*.055,.49,.398,.029,.05,.015,'teal',.007);
 label(shell,'R / 07',.05,.26,.366,.35,.10,null,'#455451','bold 98px monospace');
 box(shell,0,-.015,0,.60,.22,.48,'iron',.07);
 box(shell,0,-.007,.257,.29,.11,.038,'steel');box(shell,0,-.007,.284,.16,.046,.018,'dark',.009);
 box(shell,.03,.35,-.35,.57,.55,.21,'teal',.06);
 for(let i=0;i<4;i++)box(shell,.30,.17+i*.095,-.38,.19,.04,.22,'slate',.012);
 for(const x of [-.41,.41])cyl(shell,x,.48,0,.17,.17,'iron','x');
 cyl(shell,0,.73,0,.14,.19,'iron');for(let i=0;i<3;i++)torus(shell,0,.68+i*.05,0,.13,.019,'steel','y');
 const helmet=group(head);
 box(helmet,0,.10,0,1.08,.78,.72,'cream',.21);
 box(helmet,0,.10,.292,.999,.585,.235,'charcoal',.113);
 box(helmet,0,.105,.374,.887,.48,.096,'dark',.046);
 // Enamel brow, brushed ear discs, and a split antenna with a lit bead.
 box(helmet,0,.423,.25,.74,.058,.17,'ochre',.025);
 for(const side of [-1,1]){
   cyl(helmet,side*.534,.09,-.015,.213,.096,'ochre','x');
   cyl(helmet,side*.589,.09,-.015,.15,.037,'steel','x');
   cyl(helmet,side*.614,.09,-.015,.079,.022,'iron','x',6);
 }
 for(let i=0;i<3;i++)box(helmet,.23+i*.065,-.213,.27,.032,.04,.06,'slate',.008);
 bar(helmet,[.27,.43,-.1],[.34,.68,-.13],.038,'iron');bar(helmet,[.34,.68,-.13],[.40,.88,-.14],.019,'steel');
 ball(helmet,.405,.90,-.14,.074,.074,.074,'orange');
 const screen=group(head,0,.11,.436);
 const eyes=[-.223,.183].map(x=>{
   const p=group(screen,x,0,0),core=box(p,0,0,0,.116,.176,.029,'led',.014);
   const brow=box(p,0,.136,.003,.159,.023,.023,'teal',.009);
   return {p,core,brow};
 });
 const mouth=box(screen,-.026,-.123,0,.096,.017,.017,'teal',.007);
 const stain=group(head,-.17,.41,.26);
 for(let i=0;i<8;i++)ball(stain,Math.sin(i*2.4)*.16,Math.cos(i*1.6)*.055,Math.sin(i*.8)*.04,.074+i%3*.021,.027,.07,'#45443c');
 const cloth=group();box(cloth,0,.015,0,.40,.061,.27,'#73b7a7',.028);
 for(let i=0;i<3;i++){const f=box(cloth,-.14+i*.12,-.008,.075,.089,.06,.19,'#8ac9b7',.028);f.rotation.z=(i-1)*.23;}
 const eyeShine=ball(helmet,.29,.292,.418,.062,.009,.006,'#496061');eyeShine.rotation.z=.12;
 batch(shell);batch(helmet);
 function limb(arm,side){
   const p=group(),metal=arm?'ochre':'teal';
   const upper=cyl(p,0,0,0,arm?.092:.122,1,'iron'),armor=cyl(p,0,0,0,arm?.122:.16,1,metal);
   const lower=cyl(p,0,0,0,arm?.086:.105,1,'steel'),cuff=cyl(p,0,0,0,arm?.116:.14,1,'cream');
   const joint=ball(p,0,0,0,.145,.145,.145,'iron');
   const axle=cyl(joint,0,0,.7,.62,.55,'steel','z'); // local units on the scaled ball
   cyl(joint,0,0,1,.27,.14,'ochre','z',6);
   const end=group();
   if(arm){
     box(end,0,0,0,.22,.18,.21,'charcoal',.055);
     for(const s of [-1,1]){box(end,s*.092,.024,.09,.061,.10,.18,'steel',.024);box(end,s*.074,.038,.183,.087,.085,.049,'iron',.018);}
     box(end,0,.098,-.012,.12,.027,.12,'ochre',.013);
   } else {
     box(end,0,0,.13,.40,.22,.67,'cream',.10);box(end,0,-.11,.13,.41,.092,.69,'rubber',.042);
     box(end,0,.047,.401,.25,.062,.08,'ochre',.02);cyl(end,0,.13,-.013,.114,.17,'steel','x');
   }
   const j=V(),axis=V(),pole=V(),p1=V(),p2=V();
   function apply(a,b,bias,angle){
     axis.subVectors(b,a);const d=Math.max(.001,axis.length());axis.divideScalar(d);
     pole.copy(bias).addScaledVector(axis,-bias.dot(axis)).normalize();
     const nominal=arm?.55:.50, half=d*.50;
     j.copy(a).lerp(b,.5).addScaledVector(pole,Math.sqrt(Math.max(.012,nominal*nominal-half*half)));
     span(upper,a,j);span(lower,j,b);
     span(armor,p1.copy(a).lerp(j,.20),p2.copy(a).lerp(j,.78));
     span(cuff,p1.copy(j).lerp(b,.28),p2.copy(j).lerp(b,.81));
     joint.position.copy(j);end.position.copy(b);end.rotation.y=angle;
   }
   return {end,apply,side};
 }
 const arms=[limb(true,-1),limb(true,1)],legs=[limb(false,-1),limb(false,1)];
 return {torso,head,screen,eyes,mouth,arms,legs,stain,cloth};
})();
