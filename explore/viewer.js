import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const $=id=>document.getElementById(id);
const maxBytes=8*1024*1024;

// Place 44px hit areas without overlapping. Number bubbles are intentionally smaller.
// Displaced labels receive a leader back to the true model projection.
export function placeNodePins(pins,width,height){
 const occupied=[],result=new Map(),edge=23,minSep=44;
 if(width<edge*2||height<edge*2)return result;
 const offsets=[[0,0]];
 for(const radius of [24,45,68,88])for(let i=0;i<16;i++){
  const angle=i*Math.PI/8;offsets.push([Math.round(Math.cos(angle)*radius),Math.round(Math.sin(angle)*radius)]);
 }
 const sorted=[...pins].sort((a,b)=>Number(b.priority||0)-Number(a.priority||0)||(a.order||0)-(b.order||0));
 for(const p of sorted){
  for(const [dx,dy] of offsets){
   const x=p.x+dx,y=p.y+dy;
   if(x<edge||x>width-edge||y<edge||y>height-edge||occupied.some(q=>Math.hypot(q.x-x,q.y-y)<minSep))continue;
   const pos={x,y,anchorX:p.x,anchorY:p.y,offset:Math.hypot(dx,dy)};result.set(p.id,pos);occupied.push(pos);break;
  }
 }
 return result;
}
const nodeNumbers=new Set(Array.from({length:10},(_,i)=>String(i+1).padStart(2,'0')));
const legacyNodeMap={'05':'water_mark_look','06':'mountain_open','07':'listening_low_water','08':'reed_high_p'};
// Numeric node ids come from verified total-plan marks, not guessed screen coordinates.
export function readExplorePoints(meta,bounds){
 const valid=p=>Boolean(p?.id&&Array.isArray(p.position)&&p.position.length===3&&p.position.every(Number.isFinite)&&bounds.containsPoint(new THREE.Vector3(...p.position)));
 const seen=new Set(),unique=items=>items.filter(p=>{const key=String(p.id);if(!valid(p)||seen.has(key))return false;seen.add(key);return true});
 const nodes=unique((Array.isArray(meta.nodes)?meta.nodes:[]).filter(p=>nodeNumbers.has(String(p?.id)))).sort((a,b)=>Number(a.id)-Number(b.id)).map(p=>({...p,id:String(p.id),node:true}));
 const views=unique(Array.isArray(meta.points)?meta.points:[]).map(p=>({...p,id:String(p.id),node:false}));
 const pins=nodes.length?nodes:views.slice(0,10);
 return {nodes,views,points:[...nodes,...views],pins};
}
export function resolveInitialPoint(initialPoint,points){
 if(points.some(p=>p.id===initialPoint))return initialPoint;
 const legacy=legacyNodeMap[initialPoint];return points.some(p=>p.id===legacy)?legacy:null;
}

export async function openViewer({signal,onStatus,initialPoint=null}){
 let renderer,root,scene,camera,controls,observer,sun,disposed=false;
 const host=$('exploreCanvas'),buttons=$('exploreControls'),picker=$('explorePoint'),pointLabel=$('explorePointLabel');
 let center=new THREE.Vector3(),span=1,bounds,homeFitActive=false,nodeFitActive=null,points=[],markers=[],pointHint=$('explorePointHint');
 const homeDirection=new THREE.Vector3(.72,1.05,.95).normalize();
 function draw(){
  if(!renderer||disposed)return;renderer.render(scene,camera);
  const width=host.clientWidth,height=host.clientHeight,projected=[];
  for(const [order,m] of markers.entries()){
   const v=new THREE.Vector3(...m.data.position).project(camera);
   if(v.z>=-1&&v.z<=1&&Math.abs(v.x)<.98&&Math.abs(v.y)<.98){
    const priority=(m.el===document.activeElement?4:0)+(m.el.getAttribute('aria-pressed')==='true'?2:0);
    projected.push({id:m.data.id,x:(v.x+1)*.5*width,y:(1-v.y)*.5*height,priority,order});
   }
  }
  const positioned=placeNodePins(projected,width,height);
  for(const m of markers){
   const pos=positioned.get(m.data.id);m.el.hidden=!pos;
   if(!pos){m.leader.hidden=true;m.tip.hidden=true;continue}
   m.el.style.left=pos.x+'px';m.el.style.top=pos.y+'px';
   m.leader.hidden=m.tip.hidden=pos.offset<1;
   if(pos.offset>=1){
    m.leader.style.left=pos.anchorX+'px';m.leader.style.top=pos.anchorY+'px';m.leader.style.width=pos.offset+'px';
    m.leader.style.transform='rotate('+Math.atan2(pos.y-pos.anchorY,pos.x-pos.anchorX)+'rad)';
    m.tip.style.left=pos.anchorX+'px';m.tip.style.top=pos.anchorY+'px';
   }
  }
 }
 function releaseRoot(obj){if(!obj)return;const gs=new Set(),ms=new Set(),ts=new Set();obj.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of [].concat(o.material||[])){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v)}});gs.forEach(g=>g.dispose());ts.forEach(t=>t.dispose());ms.forEach(m=>m.dispose())}
 function dispose(){if(disposed)return;disposed=true;observer?.disconnect();controls?.dispose();releaseRoot(root);root=null;if(renderer){sun?.shadow?.map?.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()}markers.forEach(m=>{m.el.remove();m.leader.remove();m.tip.remove()});markers=[];host.hidden=true;buttons.hidden=true;pointLabel.hidden=true;picker.replaceChildren(new Option('全园鸟瞰',''));signal.removeEventListener('abort',dispose)}
 // Fit all eight real geometry bounds corners within the viewport, including the near shoreline.
 function applyHome(){
  const halfY=Math.tan(THREE.MathUtils.degToRad(camera.fov*.5)),halfX=halfY*Math.max(camera.aspect||1,.001),margin=.86;
  const right=new THREE.Vector3().crossVectors(camera.up,homeDirection).normalize(),up=new THREE.Vector3().crossVectors(homeDirection,right).normalize();
  let distance=controls.minDistance;
  for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
   const p=new THREE.Vector3(x,y,z).sub(center),depth=p.dot(homeDirection);
   distance=Math.max(distance,depth+Math.max(Math.abs(p.dot(right))/(halfX*margin),Math.abs(p.dot(up))/(halfY*margin)));
  }
  controls.maxDistance=Math.max(span*3.2,distance*1.25);
  const far=Math.max(span*8,controls.maxDistance*2);if(camera.far!==far){camera.far=far;camera.updateProjectionMatrix()}
  controls.target.copy(center);camera.position.copy(center).addScaledVector(homeDirection,distance);if(!controls.update())draw();
 }
 function syncPoint(){for(const m of markers){m.el.setAttribute('aria-pressed',String(m.data.id===picker.value||(m.data.node&&(m.data.anchorId||legacyNodeMap[m.data.id])===picker.value)))}}
 function reset(){homeFitActive=true;nodeFitActive=null;picker.value='';syncPoint();applyHome()}
 function fitNode(p){
  const radius=Number.isFinite(p.focusRadius)&&p.focusRadius>0?THREE.MathUtils.clamp(p.focusRadius,span*.012,span*.18):span*.07;
  const vFov=THREE.MathUtils.degToRad(camera.fov*.5),hFov=Math.atan(Math.tan(vFov)*camera.aspect);
  const distance=THREE.MathUtils.clamp(radius/Math.sin(Math.min(vFov,hFov))/.84,controls.minDistance,controls.maxDistance);
  controls.target.set(...p.position);camera.position.copy(controls.target).addScaledVector(homeDirection,distance);if(!controls.update())draw();
 }
 function act(action){if(disposed||!controls)return;if(action==='shadows'){const active=!renderer.shadowMap.enabled;renderer.shadowMap.enabled=active;sun.castShadow=active;buttons.querySelector('[data-explore-action=shadows]').setAttribute('aria-pressed',String(active));root.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material||[]))m.needsUpdate=true});renderer.shadowMap.needsUpdate=true;draw();return}if(action==='reset'){reset();return}homeFitActive=false;nodeFitActive=null;const v=camera.position.clone().sub(controls.target);const s=new THREE.Spherical().setFromVector3(v);if(action==='left')s.theta-=Math.PI/12;if(action==='right')s.theta+=Math.PI/12;if(action==='up')s.phi=Math.max(.1,s.phi-.13);if(action==='down')s.phi=Math.min(1.45,s.phi+.13);if(action==='in')s.radius*=.82;if(action==='out')s.radius/= .82;s.radius=THREE.MathUtils.clamp(s.radius,controls.minDistance,controls.maxDistance);camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(s));if(!controls.update())draw()}
 try{
  signal.throwIfAborted();signal.addEventListener('abort',dispose,{once:true});
  const canvas=document.createElement('canvas');const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});if(!context)throw new Error('WebGL2 unavailable');
  renderer=new THREE.WebGLRenderer({canvas,context,antialias:true,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0xd5e0e1);renderer.toneMapping=THREE.ACESFilmicToneMapping;
  scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(46,1,.1,5000);
  // Both static assets are independent; start their requests together.
  const loadController=new AbortController(),abortLoad=()=>loadController.abort();
  signal.addEventListener('abort',abortLoad,{once:true});
  let meta,array;
  try{
   signal.throwIfAborted();
   [meta,array]=await Promise.all([
    fetch('./explore/manifest.json?v=r249ten',{signal:loadController.signal}).then(async res=>{if(!res.ok)throw new Error('manifest unavailable');return res.json()}),
    fetch('./explore/model.glb?v=r249ten',{signal:loadController.signal}).then(async res=>{if(!res.ok)throw new Error('model unavailable');const len=Number(res.headers.get('Content-Length')||0);if(len>maxBytes)throw new Error('model too large');const bytes=await res.arrayBuffer();if(bytes.byteLength>maxBytes)throw new Error('model too large');return bytes})
   ]);
  }catch(e){loadController.abort();throw e}finally{signal.removeEventListener('abort',abortLoad)}
  signal.throwIfAborted();onStatus('正在解析轻量模型…');
  const gltf=await new GLTFLoader().parseAsync(array,'./explore/');
  if(signal.aborted||disposed){releaseRoot(gltf.scene);throw new Error('cancelled')}root=gltf.scene;
  scene.add(root);const b=bounds=new THREE.Box3().setFromObject(root);if(b.isEmpty()||![...b.min,...b.max].every(Number.isFinite))throw new Error('empty model');
  b.getCenter(center);const dims=b.getSize(new THREE.Vector3());span=Math.max(dims.x,dims.y,dims.z);if(span<=0)throw new Error('invalid bounds');
  camera.near=Math.max(.25,span/450);camera.far=span*8;camera.updateProjectionMatrix();scene.add(new THREE.HemisphereLight(0xe6f5ff,0x81917c,2.1));sun=new THREE.DirectionalLight(0xfff1db,1.65);sun.position.copy(center).add(new THREE.Vector3(span*.5,span,span*.3));sun.target.position.copy(center);scene.add(sun,sun.target);
  // Optional only: bounded 1024px directional shadow for spatial reading; default remains low-power.
  renderer.shadowMap.enabled=false;renderer.shadowMap.type=THREE.PCFSoftShadowMap;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-span*.85;sun.shadow.camera.right=span*.85;sun.shadow.camera.top=span*.85;sun.shadow.camera.bottom=-span*.85;sun.shadow.camera.near=span*.015;sun.shadow.camera.far=span*3.2;sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00008;sun.shadow.normalBias=span*.00012;
  root.traverse(o=>{if(o.isMesh){o.castShadow=[].concat(o.material||[]).some(m=>/^(architecture|concrete|wood|trunk|reed|crown_atlas_\d+|R249 solid node-detail materials)$/.test(m.name));o.receiveShadow=true}});
  buttons.querySelector('[data-explore-action=shadows]').setAttribute('aria-pressed','false');
  controls=new OrbitControls(camera,canvas);controls.enableDamping=false;controls.minDistance=span*.045;controls.maxDistance=span*3.2;controls.cursor.copy(center);controls.maxTargetRadius=span*.75;controls.addEventListener('start',()=>{homeFitActive=false;nodeFitActive=null});controls.touches.ONE=THREE.TOUCH.ROTATE;controls.touches.TWO=THREE.TOUCH.DOLLY_PAN;controls.maxPolarAngle=1.48;controls.addEventListener('change',draw);
  canvas.tabIndex=0;canvas.setAttribute('aria-label','可交互轻量空间模型');
  host.append(canvas);host.hidden=false;buttons.hidden=false;
  const resize=()=>{if(disposed||!host.clientWidth||!host.clientHeight)return;renderer.setSize(host.clientWidth,host.clientHeight,false);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();if(homeFitActive)applyHome();else if(nodeFitActive)fitNode(nodeFitActive);else draw()};observer=new ResizeObserver(resize);observer.observe(host);
  const parsed=readExplorePoints(meta,b);points=parsed.points;
  function addOptions(items,groupLabel,numbered){
   const group=document.createElement('optgroup');group.label=groupLabel;
   for(const [i,p] of items.entries()){
    const label=String(p.label||p.id).slice(0,60),n=p.node?p.id:String(i+1);
    group.append(new Option((numbered?n+' · ':'')+label,p.id));
   }
   if(items.length)picker.append(group);
  }
  addOptions(parsed.nodes,'总平景观节点',true);
  addOptions(parsed.views,'原有观景视角',!parsed.nodes.length);
  for(const [i,p] of parsed.pins.entries()){
   const label=String(p.label||p.id).slice(0,60),n=p.node?p.id:String(i+1);
   const el=document.createElement('button'),badge=document.createElement('span'),leader=document.createElement('span'),tip=document.createElement('span');
   el.type='button';el.className='explore-pin';badge.className='explore-pin-badge';badge.textContent=n;el.append(badge);el.title=label;
   leader.className='explore-pin-leader';tip.className='explore-pin-tip';leader.hidden=tip.hidden=true;leader.setAttribute('aria-hidden','true');tip.setAttribute('aria-hidden','true');
   el.setAttribute('aria-label','定位 '+n+' '+label);el.setAttribute('aria-pressed','false');el.onclick=()=>{picker.value=p.id;picker.onchange()};
   host.append(leader,tip,el);markers.push({el,data:p,leader,tip});
  }
  if(pointHint)pointHint.textContent=parsed.nodes.length===10?'十景定位 · 点按编号或下拉选择，标记自动避让。单指旋转，双指移动或缩放。轻量沙盘，非实地自由行走。':(parsed.nodes.length?'已定位 '+parsed.nodes.length+'/10 个总平节点。':'已有 '+parsed.views.length+' 个观景点。')+'其余通过总平查看。单指旋转，双指移动或缩放。轻量沙盘，非实地自由行走。';
  pointLabel.hidden=points.length<1;picker.onchange=()=>{
   const p=points.find(p=>p.id===picker.value);if(!p){reset();return}homeFitActive=false;syncPoint();
   controls.target.set(...p.position);
   nodeFitActive=p.node?p:null;
   if(nodeFitActive){fitNode(p);return}
   // Legacy observation views keep their original camera offset.
   camera.position.copy(controls.target).add(new THREE.Vector3(span*.17,span*.22,span*.17));
   if(!controls.update())draw();
  };
  buttons.querySelectorAll('[data-explore-action]').forEach(b=>b.onclick=()=>act(b.dataset.exploreAction));
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(disposed)return;dispose();$('exploreFallback').hidden=false;onStatus('图形上下文中断 · 返回原总平地图')},{once:true});
  resize();reset();const start=resolveInitialPoint(initialPoint,points);if(start){picker.value=start;picker.onchange();}onStatus((meta.scope||'轻量设计模型')+' · '+(array.byteLength/1000000).toFixed(2)+' MB'+(parsed.nodes.length?' · '+parsed.nodes.length+' 景定位':' · 可探索视角'));
  return {dispose,act};
 }catch(e){dispose();throw e}
}
