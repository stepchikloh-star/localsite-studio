const viewer=document.querySelector('#car'),swatches=[...document.querySelectorAll('.swatch')],status=document.querySelector('#viewer-status'),rotate=document.querySelector('#rotate'),reset=document.querySelector('#reset-camera');
let color='#617583',fallback=false,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,angle=0,frameTimer,dragStart=null,frameImage;
const frameColors={'#617583':'steel','#1a2229':'black','#d5353e':'red','#d69c5c':'bronze'};
const srgb=h=>{const s=parseInt(h,16)/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4};
function paint(){
 const paints=viewer.model?.materials?.filter(x=>x.name?.startsWith('Paint '));if(!paints?.length)return false;
 for(const m of paints){const factor=[srgb(color.slice(1,3)),srgb(color.slice(3,5)),srgb(color.slice(5,7)),1];m.pbrMetallicRoughness.setBaseColorFactor(factor);m.pbrMetallicRoughness.setMetallicFactor(.74);m.pbrMetallicRoughness.setRoughnessFactor(.17)}return true;
}
function spinFrame(i){return 'assets/spin/'+frameColors[color]+'-'+String((i%16+16)%16).padStart(2,'0')+'.webp'}
function preload(){for(let i=0;i<16;i++){const im=new Image();im.src=spinFrame(i)}}
function showFrame(){if(frameImage)frameImage.src=spinFrame(angle)}
function setAuto(on){auto=on;rotate.setAttribute('aria-pressed',String(on));clearInterval(frameTimer);
 if(fallback){if(on)frameTimer=setInterval(()=>{if(!dragStart){angle++;showFrame()}},440)}
 else viewer.toggleAttribute('auto-rotate',on);
}
function makeFallback(){
 if(fallback)return;fallback=true;
 const replacement=document.createElement('div');replacement.id='spin-viewer';replacement.className='spin-viewer';replacement.tabIndex=0;
 replacement.setAttribute('role','group');replacement.setAttribute('aria-label','Поворот автомобиля на 360 градусов. Используйте стрелки влево и вправо.');
 frameImage=new Image();frameImage.alt='Визуализация концепт-кара';frameImage.draggable=false;replacement.append(frameImage);
 viewer.replaceWith(replacement);preload();showFrame();
 status.textContent='Вращайте автомобиль мышкой, пальцем или клавишами ← →';
 let last=0;
 replacement.addEventListener('pointerdown',e=>{dragStart={x:e.clientX,angle};last=e.clientX;replacement.setPointerCapture?.(e.pointerId);setAuto(false)});
 replacement.addEventListener('pointermove',e=>{if(!dragStart)return;const delta=e.clientX-dragStart.x;const next=dragStart.angle-Math.round(delta/23);if(next!==angle){angle=next;showFrame()}last=e.clientX});
 const end=()=>{dragStart=null};replacement.addEventListener('pointerup',end);replacement.addEventListener('pointercancel',end);
 replacement.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();setAuto(false);angle+=e.key==='ArrowLeft'?-1:1;showFrame()});
 setAuto(auto);
}
viewer.addEventListener('load',()=>{paint();status.textContent='Вращайте автомобиль мышкой или пальцем'});
viewer.addEventListener('error',makeFallback);
swatches.forEach(b=>b.addEventListener('click',()=>{color=b.dataset.color;swatches.forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});if(fallback){preload();showFrame()}else if(!paint())status.textContent='Выбран цвет. Загружается 3D-модель…'}));
rotate.addEventListener('click',()=>setAuto(!auto));
reset.addEventListener('click',()=>{if(fallback){angle=0;showFrame()}else{viewer.cameraOrbit='40deg 73deg 6.4m';viewer.fieldOfView='34deg';viewer.jumpCameraToGoal?.()}});
let hasWebgl=false;try{const c=document.createElement('canvas'),gl=c.getContext('webgl2');hasWebgl=!!gl;gl?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
if(hasWebgl){setAuto(auto);import('https://cdn.jsdelivr.net/npm/@google/model-viewer@4.0.0/dist/model-viewer.min.js').catch(makeFallback);setTimeout(()=>{if(!viewer.loaded&&!fallback)makeFallback()},14000)}else makeFallback();
