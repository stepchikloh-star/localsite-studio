document.querySelectorAll('.model-stage').forEach(stage=>{
 const move=(e)=>{if(e.pointerType==='touch'&&!e.buttons)return;const b=stage.getBoundingClientRect();const x=(e.clientX-b.left)/b.width-.5;const y=(e.clientY-b.top)/b.height-.5;stage.style.setProperty('--rx',(-y*15)+'deg');stage.style.setProperty('--ry',(x*23)+'deg');stage.style.setProperty('--rz',(-6+x*9)+'deg');};
 stage.addEventListener('pointermove',move);stage.addEventListener('pointerleave',()=>{['--rx','--ry','--rz'].forEach(x=>stage.style.removeProperty(x));});
});
const filters=[...document.querySelectorAll('.filter')];const cards=[...document.querySelectorAll('.catalog-grid .product-card')];
if(filters.length){
 function setFilter(value,update=true){let count=0;filters.forEach(b=>{const on=b.dataset.filter===value;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});cards.forEach(c=>{c.hidden=value!=='all'&&c.dataset.line!==value;if(!c.hidden)count++;});document.querySelector('#count').textContent=count+' '+(count===1?'вкус':count>=2&&count<=4?'вкуса':'вкусов');if(update){const u=new URL(location.href);if(value==='all')u.searchParams.delete('line');else u.searchParams.set('line',value);history.replaceState(null,'',u);}}
 filters.forEach(b=>b.addEventListener('click',()=>setFilter(b.dataset.filter)));const init=new URLSearchParams(location.search).get('line');setFilter(filters.some(x=>x.dataset.filter===init)?init:'all',false);
}
