'use strict';
const Lab = (() => {
  const T=THREE, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-6,6,4,-4,.1,70);
  const stage=document.querySelector('#stage'), canvas=document.querySelector('#view');
  let renderer;
  try { renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true}); }
  catch { return null; }
  renderer.setClearColor(0x000000,0);
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=1.04;
  const palette={
    iron:'#242e34', charcoal:'#39444a', slate:'#566367', steel:'#a9b7b6', silver:'#d8ded6',
    dark:'#142126', navy:'#234452', teal:'#427c7e', mint:'#8ed8bd', cream:'#eee4ce',
    ochre:'#d59041', yellow:'#ffc04f', orange:'#e37638', red:'#d44936', wire:'#227fbd', copper:'#cb7647',
    wood:'#916341', rubber:'#1f2629', led:'#80ffe0', flame:'#ffb94d', white:'#ffedc7'
  };
  const mats=new Map(),geos=new Map();
  function material(color) {
    if(typeof color==='object')return color;
    if(!mats.has(color)){
      const metal=['steel','silver','iron','copper','charcoal'].includes(color);
      const mat=new T.MeshStandardMaterial({color:palette[color]||color,metalness:metal?.58:.13,roughness:metal?.38:.48});
      if(['led','flame','white'].includes(color)){mat.emissive.copy(mat.color);mat.emissiveIntensity=color==='led'?1.3:.75;}
      mats.set(color,mat);
    }return mats.get(color);
  }
  function geom(k,make){if(!geos.has(k))geos.set(k,make());return geos.get(k);}
  function group(parent=scene,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;}
  function mesh(parent,g,m,x,y,z){const o=new T.Mesh(g,material(m));parent.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o;}
  function rounded(w,h,d,r){
    if(!r)return new T.BoxGeometry(w,h,d);
    r=Math.min(r,w/2-.0001,h/2-.0001,d/2-.0001);
    const g=new T.BoxGeometry(2,2,2,7,7,7),p=g.attributes.position,n=g.attributes.normal;
    for(let i=0;i<p.count;i++){
      const coords=[p.getX(i),p.getY(i),p.getZ(i)],dims=[w/2,h/2,d/2];
      const delta=coords.map(c=>Math.sign(c)*Math.max(0,(Math.abs(c)-1/7)*7/6));
      const len=Math.hypot(...delta)||1;
      const q=coords.map((c,j)=>Math.sign(c)*(dims[j]-r)+r*delta[j]/len);
      p.setXYZ(i,...q);n.setXYZ(i,...delta.map(a=>a/len));
    }return g;
  }
  function box(p,x,y,z,w,h,d,m,r=.04){return mesh(p,geom(['b',w,h,d,r].join(),()=>rounded(w,h,d,r)),m,x,y,z);}
  function ball(p,x,y,z,rx,ry,rz,m){const o=mesh(p,geom('sphere',()=>new T.SphereGeometry(1,24,16)),m,x,y,z);o.scale.set(rx,ry,rz);return o;}
  function cyl(p,x,y,z,r,h,m,axis='y',sides=32,r2=r){
    const o=mesh(p,geom(['c',r,r2,h,sides].join(),()=>new T.CylinderGeometry(r,r2,h,sides)),m,x,y,z);
    if(axis==='z')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.z=Math.PI/2;return o;
  }
  function torus(p,x,y,z,r,t,m,axis='z',arc=Math.PI*2){
    const o=mesh(p,geom(['t',r,t,arc].join(),()=>new T.TorusGeometry(r,t,8,40,arc)),m,x,y,z);
    if(axis==='y')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.y=Math.PI/2;return o;
  }
  function tube(p,pts,r,m){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),Math.max(10,pts.length*6),r,7,false),m,0,0,0);}
  const up=V(0,1,0),tmp=V();
  function span(o,a,b){tmp.subVectors(b,a);o.position.copy(a).lerp(b,.5);o.scale.y=tmp.length();o.quaternion.setFromUnitVectors(up,tmp.normalize());}
  function bar(p,a,b,r,m){const o=cyl(p,0,0,0,r,1,m);span(o,V(...a),V(...b));return o;}
  function label(p,text,x,y,z,w,h,bg,fg='#f4eee1',font='bold 88px Arial'){
    const c=document.createElement('canvas');c.width=640;c.height=160;const g=c.getContext('2d');
    if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);}g.font=font;g.fillStyle=fg;g.textBaseline='middle';g.textAlign='center';g.fillText(text,320,85,590);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    const o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z);o.castShadow=false;return o;
  }
  function bolt(p,x,y,z,r=.047){return cyl(p,x,y,z,r,.036,'steel','z',6);}
  function batch(p){
    // Batch repeated fasteners, cooling fins and pegboard perforations into instanced draws.
    p.updateWorldMatrix(true,true);
    const sets=new Map(),inv=p.matrixWorld.clone().invert();
    p.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const key=o.geometry.uuid+o.material.uuid;if(!sets.has(key))sets.set(key,[]);sets.get(key).push(o);});
    for(const list of sets.values()){if(list.length<3)continue;
      const first=list[0], inst=new T.InstancedMesh(first.geometry,first.material,list.length);
      inst.castShadow=first.castShadow;inst.receiveShadow=true;
      list.forEach((o,i)=>{inst.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));o.removeFromParent();});p.add(inst);
    }
  }
  scene.add(new T.HemisphereLight(0xfff2d4,0x698192,1.22));
  function sun(color,intensity,x,y,z){const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l);return l;}
  const key=sun(0xffdbad,3.3,-4,8,5);key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.2,far:26});key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.022;key.shadow.bias=-.0003;
  sun(0x85d7ef,2.8,3,5,-4);sun(0xff9456,.9,-5,3,-3);
  const studio=document.createElement('canvas');studio.width=256;studio.height=128;const g=studio.getContext('2d');
  g.fillStyle='#465152';g.fillRect(0,0,256,128);g.fillStyle='#e8dfcc';g.fillRect(19,18,76,54);g.fillStyle='#a0c6d0';g.fillRect(155,22,52,47);
  const env=new T.CanvasTexture(studio);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;
  const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(env).texture;pm.dispose();env.dispose();
  const shadeCanvas=document.createElement('canvas');shadeCanvas.width=shadeCanvas.height=128;const sg=shadeCanvas.getContext('2d');
  const grad=sg.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'rgba(0,0,0,.76)');grad.addColorStop(.5,'rgba(0,0,0,.38)');grad.addColorStop(1,'rgba(0,0,0,0)');sg.fillStyle=grad;sg.fillRect(0,0,128,128);
  const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadeCanvas),transparent:true,depthWrite:false});
  function shade(p,x,y,z,w,d){const o=mesh(p,new T.PlaneGeometry(w,d),shadowMat,x,y,z);o.rotation.x=-Math.PI/2;o.castShadow=o.receiveShadow=false;}
  return {T,V,scene,camera,stage,renderer,material,group,box,ball,cyl,torus,tube,bar,span,bolt,label,batch,shade,mesh,geom};
})();
