import * as THREE from './assets/three.module.min.js';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(pointer: fine)').matches;
const colors={ original:0x171b16, ultra:0xd9dfe1,mango:0x209cbe,pipeline:0xf04572,paradise:0x81b331,strawberry:0xd57595 };
const active=new WeakMap();
function createModel(stage) {
 if(active.has(stage)||!stage.offsetWidth)return;
 active.set(stage,true);
 const mount=stage.querySelector('.model-canvas');
 const key=stage.dataset.model;
 let renderer;
 try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch(e){return;}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.8));
 renderer.setClearColor(0,0);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.38;
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(29,1,.1,100);
 camera.position.set(0,.35,7.9);camera.lookAt(0,0,0);
 scene.add(new THREE.AmbientLight(0xffffff,2.1));
 const keyLight=new THREE.DirectionalLight(0xffffff,3.8);keyLight.position.set(-4,7,5);scene.add(keyLight);
 const fill=new THREE.DirectionalLight(0xe4f6ff,2.4);fill.position.set(5,2,4);scene.add(fill);
 const rim=new THREE.DirectionalLight(new THREE.Color(stage.dataset.color),4);rim.position.set(3,2,-3);scene.add(rim);
 const group=new THREE.Group();scene.add(group);
 const metal=new THREE.MeshStandardMaterial({color:0xbac2c5,roughness:.27,metalness:.65});
 const bodyColor=new THREE.MeshStandardMaterial({color:colors[key]??0x333333,roughness:.58,metalness:.23});
 const dark=new THREE.MeshStandardMaterial({color:0x252a29,roughness:.45,metalness:.45});
 function mesh(geo,mat,y=0){const m=new THREE.Mesh(geo,mat);m.position.y=y;group.add(m);return m;}
 function ring(radius,tube,y,mat){const m=mesh(new THREE.TorusGeometry(radius,tube,10,64),mat,y);m.rotation.x=-Math.PI/2;return m;}
 const texture=new THREE.TextureLoader().load('assets/'+key+'-wrap.webp',()=>{
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const label=new THREE.MeshStandardMaterial({map:texture,roughness:.72,metalness:.08});
  mesh(new THREE.CylinderGeometry(.565,.565,2.42,72,1,true,-Math.PI,Math.PI*2),label);
  // Tapered shoulder and foot, rolled aluminum edges, raised lid and pull-tab.
  mesh(new THREE.CylinderGeometry(.48,.565,.20,72,1,false),bodyColor,1.31);
  mesh(new THREE.CylinderGeometry(.565,.49,.15,72,1,false),bodyColor,-1.285);
  mesh(new THREE.CylinderGeometry(.485,.49,.07,64),metal,1.435);
  mesh(new THREE.CylinderGeometry(.493,.495,.06,64),metal,-1.385);
  ring(.48,.026,1.47,metal);ring(.485,.023,-1.425,metal);
  mesh(new THREE.CylinderGeometry(.445,.445,.012,64),dark,1.477);
  mesh(new THREE.CylinderGeometry(.425,.425,.012,64),metal,1.485);
  const tab=ring(.093,.029,1.51,metal);tab.scale.set(.72,1.53,1);tab.position.z=.06;
  const hole=mesh(new THREE.CylinderGeometry(.099,.099,.009,30),dark,1.495);hole.scale.z=.63;hole.position.z=-.22;
  group.rotation.set(-.04,-.15,stage.classList.contains('hero-model')?-.19:-.07);
  mount.appendChild(renderer.domElement);
  resize();render();stage.classList.add('is-3d');
 },undefined,()=>{renderer.dispose();});
 function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.position.z=camera.aspect<.68?9.0:7.9;camera.updateProjectionMatrix();renderer.setSize(w,h,false);render();}
 function render(){renderer.render(scene,camera);}
 let targetX=-.04,targetY=-.15,targetZ=stage.classList.contains('hero-model')?-.19:-.07,raf=0;
 function step(){group.rotation.x+=(targetX-group.rotation.x)*.18;group.rotation.y+=(targetY-group.rotation.y)*.18;group.rotation.z+=(targetZ-group.rotation.z)*.18;render();if(Math.abs(targetX-group.rotation.x)+Math.abs(targetY-group.rotation.y)+Math.abs(targetZ-group.rotation.z)>.002)raf=requestAnimationFrame(step);else raf=0;}
 function animate(){if(reduce){group.rotation.set(targetX,targetY,targetZ);render();}else if(!raf)raf=requestAnimationFrame(step);}
 stage.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&!e.buttons)return;const b=stage.getBoundingClientRect();const x=(e.clientX-b.left)/b.width-.5;const y=(e.clientY-b.top)/b.height-.5;targetX=-.06-y*.45;targetY=-.15+x*.95;targetZ=(stage.classList.contains('hero-model')?-.16:-.055)+x*.19;animate();});
 stage.addEventListener('pointerleave',()=>{targetX=-.04;targetY=-.15;targetZ=stage.classList.contains('hero-model')?-.19:-.07;animate();});
 new ResizeObserver(resize).observe(stage);
}
// Full 3D on the hero and product detail; catalog models are initialized on hover.
// The isolated packaging render remains a robust fallback on mobile and unsupported GPUs.
document.querySelectorAll('.hero-model,.detail-model').forEach(createModel);
if(fine)document.querySelectorAll('.product-card').forEach(card=>{card.addEventListener('pointerenter',()=>createModel(card.querySelector('.model-stage')),{once:true});});
