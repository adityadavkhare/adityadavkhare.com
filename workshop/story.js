'use strict';
if(Lab) (() => {
 const {T,V,scene,camera,stage,renderer,group,cyl,torus,box,ball,span,material}=Lab;
 const {torso,head,eyes,mouth,arms,legs,stain,cloth}=mechanic;
 const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),smooth=n=>{n=clamp(n);return n*n*(3-2*n);};
 const mix=(a,b,t)=>a+(b-a)*t;
 const envelope=(t,a,b,c,d)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)));
 const TAU=Math.PI*2, duration=80, contact=V(.58,2.27,1.10);
 const dock=[V(.02,2.02,.85),V(.58,1.79,1.01)];
 const standby=[1.65,1.23,-.09,-.08,.29,2.17,.83,1.31,1.71,1.07];
 const grasp=[1.36,1.22,.08,-.16,...dock[0].toArray(),...dock[1].toArray()];
 const meet=[1.25,1.29,.16,-.07,contact.x-.23,contact.y,contact.z,contact.x+.23,contact.y,contact.z];
 // Each shot carries on from the previous physical pose. The end and start share
 // the same pose, motor phase, illumination, cable positions and camera framing.
 const poses=[
 [0,...standby],[3,1.60,1.24,.03,-.11,.23,2.22,.78,1.22,1.68,1.04],
 [6.2,1.30,1.26,.16,-.15,-.04,2.15,.60,.76,1.93,.72],
 [10,1.30,1.26,.16,-.15,-.04,2.15,.60,.76,1.93,.72],
 [12.6,...grasp],[15.1,1.32,1.26,.12,-.10,.19,2.23,1.04,.98,2.16,1.11],
 [17.95,...meet],[18,...meet],
 [18.50,1.88,1.46,-.29,.30,1.30,2.68,1.02,2.09,2.51,1.05],
 [19.7,1.84,1.19,-.13,.26,1.34,2.38,1.04,1.97,2.23,1.08],
 [22.5,1.70,1.17,.03,-.15,1.38,1.94,1.11,1.71,2.04,1.08],
 [25,1.63,1.25,-.04,.02,1.31,1.92,.97,1.82,1.74,1.08],
 [29,1.20,1.23,.21,-.14,-.18,2.09,.72,.69,1.87,.90],
 [36,1.20,1.23,.21,-.14,-.18,2.09,.72,.69,1.87,.90],
 [39,1.64,1.27,-.08,.08,.65,2.25,.89,1.63,1.83,1.10],
 [42,...grasp],[44.8,1.40,1.30,.01,.12,.17,2.20,1.05,1.06,2.21,1.09],
 [47.1,1.34,1.27,.13,-.12,.28,2.25,1.08,.91,2.24,1.10],
 [48.6,1.40,1.28,-.03,.13,.15,2.21,1.08,1.06,2.23,1.12],
 [51.95,...meet],[52,...meet],
 [52.46,2.43,1.55,-.55,.48,1.81,2.83,1.26,2.73,2.72,1.20],
 [53.3,2.68,.82,-.45,.32,2.04,1.25,1.49,3.14,1.04,.98],
 [55.8,2.60,.87,-.32,-.22,2.11,1.19,1.45,2.87,1.22,1.18],
 [58.8,2.30,1.12,-.11,-.24,1.93,1.53,1.22,2.51,1.25,.98],
 [61.5,2.05,1.19,-.04,-.08,1.83,1.62,1.10,2.02,2.47,1.11],
 [66.4,2.05,1.19,-.04,-.08,1.83,1.62,1.10,2.02,2.47,1.11],
 [68.0,2.18,1.11,-.12,-.25,1.69,1.37,1.23,2.18,1.45,1.16],
 [70.7,1.58,.89,.36,-.33,1.15,.56,1.54,1.44,.71,1.40],
 [72,1.49,.98,.28,-.13,1.09,.77,1.48,1.31,.84,1.38],
 [75.4,1.02,1.22,.24,-.08,-.30,1.95,.82,.14,1.92,.90],
 [77.2,1.08,1.23,.17,-.02,-.29,1.95,.83,.28,1.86,.98],
 [79.7,...standby],[80,...standby]];
 function pose(t){
   let i=1;while(i<poses.length-1&&poses[i][0]<t)i++;
   const a=poses[i-1],b=poses[i],f=smooth((t-a[0])/(b[0]-a[0]));
   return a.slice(1).map((v,k)=>mix(v,b[k+1],f));
 }
 const chapters=[
 [0,'A little torque. A little optimism.'],[11,'Two loose leads. How hard could it be?'],
 [18,'Ow. Okay. Take it slowly.'],[27,'Back to work. That bearing still needs seating.'],
 [40,'One more try. Steady hands.'],[52,'Well. That was louder.'],
 [59,'A quick wipe. A deep breath.'],[69,'Pick up the pieces. Give it another go.'],[78,'A little torque. A little optimism.']];
 const line=document.querySelector('#line');
 // A deformable tube with preallocated vertices for each heavy, hanging lead.
 function flexCable(anchor,color,i){
   const rings=25,sides=8,geo=new T.BufferGeometry(),positions=new Float32Array(rings*sides*3);
   const normals=new Float32Array(positions.length),indices=[];
   for(let j=0;j<rings-1;j++)for(let k=0;k<sides;k++){const a=j*sides+k,b=j*sides+(k+1)%sides;indices.push(a,b,a+sides,b,b+sides,a+sides);}
   geo.setIndex(indices);geo.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('normal',new T.BufferAttribute(normals,3).setUsage(T.DynamicDrawUsage));
   const cable=new T.Mesh(geo,new T.MeshStandardMaterial({color:color==='red'?0xd92c1d:0x0874bc,roughness:.62,side:T.DoubleSide}));scene.add(cable);cable.frustumCulled=false;cable.castShadow=true;
   const plug=group();cyl(plug,0,0,0,.072,.24,color,'x');
   for(let j=0;j<3;j++)torus(plug,-.087+j*.059,0,0,.073,.012,'rubber','x');
   cyl(plug,.14,0,0,.05,.09,'rubber','x');cyl(plug,.202,0,0,.034,.058,'copper','x');
   const curve=new T.CubicBezierCurve3(anchor.clone(),V(),V(),V());
   const center=V(),tangent=V(),u=V(),v=V(),normal=V(),up=V(0,0,1);
   return (end,t)=>{
     plug.position.copy(end);plug.rotation.y=i?Math.PI:0;
     curve.v1.copy(anchor).add(V(i?.04:.13,-.26,.89));curve.v3.copy(end);curve.v3.x+=i?.11:-.11;
     curve.v2.copy(curve.v3).add(V(i?.19:-.20,-.56,.52+.028*Math.sin(t*TAU/4)));
     for(let j=0;j<rings;j++){
       curve.getPoint(j/(rings-1),center);curve.getTangent(j/(rings-1),tangent);
       u.crossVectors(tangent,up).normalize();v.crossVectors(tangent,u);
       for(let k=0;k<sides;k++){normal.copy(u).multiplyScalar(Math.cos(k*TAU/sides)).addScaledVector(v,Math.sin(k*TAU/sides));
         const idx=(j*sides+k)*3;normal.toArray(normals,idx);positions[idx]=center.x+.046*normal.x;positions[idx+1]=center.y+.046*normal.y;positions[idx+2]=center.z+.046*normal.z;}
     }geo.attributes.position.needsUpdate=geo.attributes.normal.needsUpdate=true;
   };
 }
 const cables=shop.posts.map((a,i)=>flexCable(a,i?'wire':'red',i));
 const driver=group();box(driver,0,0,0,.35,.13,.15,'teal');cyl(driver,-.23,0,0,.051,.16,'steel','x');cyl(driver,-.36,0,0,.021,.16,'silver','x');
 box(driver,.08,-.1,0,.11,.18,.103,'rubber');torus(driver,-.075,0,0,.081,.018,'ochre','x');
 const dust=Array.from({length:9},(_,i)=>{
   const m=new T.MeshBasicMaterial({color:i%2?0x7e8787:0x9c928b,transparent:true,depthWrite:false});
   const o=ball(scene,0,0,0,1,1,1,m);o.castShadow=false;return o;
 });
 const sparkColors=[0xffdc86,0xffa32d,0xfff1b3].map(c=>new T.MeshBasicMaterial({color:c}));
 const sparks=Array.from({length:48},(_,i)=>cyl(scene,0,0,0,.012+(i%3)*.003,1,sparkColors[i%3], 'y',5));
 const arc=Array.from({length:6},()=>cyl(scene,0,0,0,.018,1,sparkColors[2],'y',6));
 const glowMap=document.createElement('canvas');glowMap.width=glowMap.height=96;
 const brush=glowMap.getContext('2d'),halo=brush.createRadialGradient(48,48,0,48,48,48);
 halo.addColorStop(0,'#fff');halo.addColorStop(.11,'#fff1b0');halo.addColorStop(.32,'rgba(255,181,62,.72)');halo.addColorStop(1,'rgba(255,122,24,0)');brush.fillStyle=halo;brush.fillRect(0,0,96,96);
 const flash=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(glowMap),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));scene.add(flash);flash.position.copy(contact);flash.position.z+=.06;
 const glow=new T.PointLight(0xffae43,0,5);glow.position.copy(contact);scene.add(glow);
 const speed=t=>1.2+2.8*envelope(t,5,12,16,18)-1.05*envelope(t,18,19,23,29)+3.8*envelope(t,28,35,48,52)-1.2*envelope(t,52,54,73,77);
 const phases=[0];for(let i=1;i<=duration*30;i++) phases.push(phases[i-1]+speed(i/30)/30);
 const phaseScale=Math.round(phases.at(-1)/TAU)*TAU/phases.at(-1);
 let reading='24.0';
 function setMeter(value){if(value===reading)return;reading=value;const tex=shop.digits.material.map,c=tex.image,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.font='bold 103px monospace';g.textBaseline='middle';g.textAlign='center';g.fillStyle='#243129';g.fillText(value,320,85,590);tex.needsUpdate=true;}
 let test=0,zoomTarget=0,zoom=0,yaw=0,pitch=0,yawTarget=0,pitchTarget=0;
 const hand=[V(),V()],temp=V(),fore=V(),after=V();
 function effects(t){
   const big=t>=52,age=t-(big?52:18),max=big?1.7:.91;
   const power=age>=0&&age<max?1-age/max:0;
   glow.intensity=power*power*(big?19:6);
   flash.visible=age>=0&&age<(big?.65:.38);flash.scale.setScalar((big?1.35:.72)*power);flash.material.opacity=flash.visible?Math.exp(-age*5):0;
   sparks.forEach((s,i)=>{
     s.visible=power>0&&(big||i<18);if(!s.visible)return;
     const a=i*2.39996,velocity=(big?2.9:1.3)*(.47+(i%11)/15),vx=Math.cos(a)*velocity,vy=(Math.sin(a)*.78+.45)*velocity,vz=Math.cos(i*1.71)*.77;
     fore.set(contact.x+vx*age,contact.y+vy*age-1.65*age*age,contact.z+vz*age);
     after.copy(fore).addScaledVector(temp.set(vx,vy-3.3*age,vz),(.052+(big?.06:.01))*power);
     s.visible=fore.y>.20;span(s,fore,after);
   });
   arc.forEach((o,i)=>{o.visible=age>=0&&age<.28;if(!o.visible)return;
     function vertex(k){return V(contact.x+(k-3)*.13*(big?1.7:1),contact.y+Math.sin(k*4.3)*.18*power,contact.z+.04*k);}
     span(o,vertex(i),vertex(i+1));});
   dust.forEach((o,i)=>{const a=age-i*.095,f=clamp(a/(big?5.9:2.5));o.visible=a>0&&f<1&&(big||i<4);if(!o.visible)return;
     o.position.set(contact.x+f*(.45+Math.sin(i*1.6)*.4),contact.y+f*(big?1.25:.65),contact.z+f*.16);
     o.scale.setScalar((big?.11:.05)+f*.26);o.material.opacity=Math.sin(f*Math.PI)*(big?.28:.16);});
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function draw(t){
   const [x,y,lean,nod,lx,ly,lz,rx,ry,rz]=pose(t),breath=.025*Math.sin(t*TAU/4);
   torso.position.set(x,y+breath,.66);torso.rotation.set(.035,-.51,lean);
   const wipe=envelope(t,60.7,61.7,66.4,67.1),drill=envelope(t,5.8,6.5,9.6,10.4)+envelope(t,28.7,29.4,35.8,36.5);
   const bang=envelope(t,17.97,18.13,20.1,22)+envelope(t,51.97,52.18,55.4,57.9);
   head.rotation.set(nod+.028*Math.cos(t*TAU/5),-.15+.08*Math.sin(t*TAU/8),-.05+bang*.20);
   const blink=Math.pow(Math.max(0,Math.cos((t-2)*TAU/4)),112);
   eyes.forEach(({core,brow,p},i)=>{core.scale.y=(1-.86*blink)*(1+bang*.58-wipe*.42);p.rotation.z=(i?1:-1)*(bang*.51+.17*wipe);brow.rotation.z=(i?1:-1)*(.15+bang*.45);});
   mouth.scale.x=1+bang*.7;mouth.scale.y=1+bang*2.5;stain.scale.setScalar(.001+.60*envelope(t,18,18.3,62,66)+.59*envelope(t,52,52.4,61.5,65.6));
   torso.updateMatrixWorld(true);
   hand[0].set(lx,ly+drill*.024*Math.sin(t*22),lz);
   hand[1].set(rx+wipe*.21*Math.sin(t*4.4),ry+wipe*.08*Math.cos(t*4.4),rz);
   const hop=.41*envelope(t,52.04,52.45,52.52,53.25)+.12*envelope(t,18,18.3,18.4,18.85);
   for(let i=0;i<2;i++){
     const s=i?1:-1;
     mechanic.arms[i].apply(torso.localToWorld(V(s*.36,.48,.09)),hand[i],V(s*.14,-1,.12),-.78);
     const shuffle=envelope(t,67.7,68.3,70.2,70.8)+envelope(t,76.7,77.3,79.3,79.7);
     const foot=V(x+s*.26+shuffle*.051*Math.sin(t*5+i*Math.PI),.345+hop+shuffle*.075*Math.max(0,Math.sin(t*5+i*Math.PI)),.72+s*.10);
     mechanic.legs[i].apply(torso.localToWorld(V(s*.20,-.075,0)),foot,V(-.26,0,1),-.48);
   }
   cloth.visible=wipe>0;if(cloth.visible){cloth.position.copy(hand[1]).add(V(-.075,.037,.05));cloth.rotation.set(.75,-.2,Math.sin(t*4.4)*.4);}
   const grip=envelope(t,11.5,12.6,18,18.7)+envelope(t,41,42,52,52.8);
   cables.forEach((update,i)=>{
     const tip=temp.copy(dock[i]).lerp(hand[i],grip);
     const impact=t>=52?52:18,age=t-impact;
     if(age>=0&&age<1.45){
       const release=smooth((age-(impact===52?.48:.28))/.83);
       tip.copy(contact);tip.x+=i?.23:-.23;tip.lerp(dock[i],release);
     }
     update(tip,t);
   });
   const held=envelope(t,2,4.7,10,12)+envelope(t,25.5,28.8,36,38.9);
   driver.position.set(-.20,1.65,.51).lerp(temp.copy(hand[0]).add(V(-.14,.10,-.035)),held);driver.rotation.z=mix(.03,.32,held)+drill*.08*Math.sin(t*18);
   const phase=t*30,idx=Math.floor(phase);
   shop.rotor.rotation.z=-phaseScale*mix(phases[idx],phases[Math.min(idx+1,phases.length-1)],phase-idx);
   const impactAge=t-52;
   const shudder=impactAge>=0&&impactAge<1.5?Math.sin(impactAge*33)*Math.exp(-impactAge*3.2):0;
   shop.motor.rotation.z=Math.sin(t*TAU*5)*(.003+drill*.009)+shudder*.13;
   shop.motor.position.y=2.35+Math.abs(shudder)*.13;
   shop.dial.rotation.z=-.5+.45*speed(t)+test*1.9;
   setMeter(t>52.2&&t<75?'0.0':test>.02?'24.1':drill>.4?'23.8':'24.0');
   const cover=shop.cover;
   if(t>=52&&t<75.4){
     const f=clamp((t-52)/1.45),g=smooth((t-70.7)/4.7);
     cover.position.set(mix(mix(-.71,1.14,f),-.71,g),mix(mix(1.88,.30,f)+Math.sin(f*Math.PI)*.94,1.88,g),mix(mix(.72,1.60,f),.72,g));
     cover.rotation.set(mix(-1.13*f,0,g),.16*Math.sin(f*Math.PI),mix(f*TAU,TAU,g));
   }else{cover.position.set(-.71,1.88,.72);cover.rotation.set(0,0,0);}
   effects(t);
   let caption=chapters[0][1];for(const [start,msg] of chapters)if(t>=start)caption=msg;
   if(test>.02)caption=speed(t)<.3?'Meter reads zero. The motor needs a repair.':'Meter check: the drive is getting power.';
   if(line.textContent!==caption)line.textContent=caption;
   const width=stage.clientWidth,height=stage.clientHeight,aspect=width/height;
   const focus=zoom+(1-zoom)*.52*(envelope(t,13,16,19,22)+envelope(t,47,50,53.4,56));
   const portrait=clamp((1.25-aspect)/.5);
   const closeShot=envelope(t,13,16,19,22)+envelope(t,47,50,53.4,56);
   const recovery=envelope(t,58,61,66.4,69);
   const push=portrait*(closeShot*.97+recovery*.76)*(1-zoom);
   const aim=V(mix(-.12,.46,focus)+push*(recovery>0?1.95:.35),mix(1.68,2.03,focus)+push*.16,mix(.06,.83,focus)+push*.16);
   const angle=.22+yaw,elev=.32+pitch;
   camera.position.copy(aim).add(V(Math.sin(angle)*Math.cos(elev),Math.sin(elev),Math.cos(angle)*Math.cos(elev)).multiplyScalar(16));
   camera.lookAt(aim);
   const spanH=Math.max(5.37,10.08/aspect)*(1-.35*focus-.35*push);
   camera.left=-spanH*aspect/2;camera.right=-camera.left;camera.top=spanH/2;camera.bottom=-camera.top;camera.updateProjectionMatrix();
   renderer.render(scene,camera);
 }
 let time=0,last=null,raf=0;
 function frame(now){
   const dt=last===null?0:Math.min((now-last)/1000,.12);last=now;
   if(!reduced.matches)time=(time+dt)%duration;
   test=Math.max(0,test-dt*.37);
   const damping=reduced.matches?1:1-Math.exp(-dt*9);
   zoom=mix(zoom,zoomTarget,damping);yaw=mix(yaw,yawTarget,damping);pitch=mix(pitch,pitchTarget,damping);
   draw(reduced.matches?15:time);
   if(!document.hidden&&(!reduced.matches||test>0))raf=requestAnimationFrame(frame);
 }
 function wake(){cancelAnimationFrame(raf);last=null;if(!document.hidden)raf=requestAnimationFrame(frame);}
 function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.setSize(stage.clientWidth,stage.clientHeight,false);wake();}
 function meterTest(){test=1;wake();}
 const controls=document.querySelector('.controls');
 document.querySelector('#meter').addEventListener('click',meterTest);
 document.querySelector('#inspect').addEventListener('click',e=>{zoomTarget=1-zoomTarget;e.currentTarget.setAttribute('aria-pressed',String(!!zoomTarget));e.currentTarget.textContent=zoomTarget?'Wide view':'Closer look';wake();});
 let drag=null;
 stage.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:yawTarget,pitch:pitchTarget};stage.setPointerCapture(e.pointerId);});
 stage.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;
   yawTarget=clamp(drag.yaw-(e.clientX-drag.x)*.004,-.55,.55);pitchTarget=clamp(drag.pitch+(e.clientY-drag.y)*.002,-.11,.26);
   if(reduced.matches)wake();});
 stage.addEventListener('pointerup',e=>{if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8){
   const rect=stage.getBoundingClientRect(),pos=shop.meter.getWorldPosition(V()).project(camera);
   if(Math.hypot((pos.x+1)*rect.width/2-(e.clientX-rect.left),(1-pos.y)*rect.height/2-(e.clientY-rect.top))<40)meterTest();
 }drag=null;});
 stage.addEventListener('pointercancel',()=>{drag=null;});
 document.addEventListener('visibilitychange',wake);reduced.addEventListener('change',wake);
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);stage.classList.remove('ready');controls.hidden=true;});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{stage.classList.add('ready');controls.hidden=false;wake();});
 new ResizeObserver(resize).observe(stage);resize();draw(0);stage.classList.add('ready');controls.hidden=false;
})();
