document.querySelectorAll('[data-compare]').forEach(el=>{
  const range=el.querySelector('input[type=range]');
  function update(){el.style.setProperty('--split',range.value+'%');range.setAttribute('aria-valuetext',(100-Number(range.value))+'% чистого кузова')}
  range.addEventListener('input',update);update();
});
const form=document.querySelector('#estimate');
if(form){
  const options=[...form.querySelectorAll('[name=service]')],type=document.querySelector('#car-type');
  const q=new URLSearchParams(location.search).get('service');options.forEach(cb=>{if(cb.value===q)cb.checked=true});
  const full=options.find(cb=>cb.value==='full');
  const rub=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
  function selected(){return options.filter(cb=>cb.checked)}
  function calc(){return Math.round(selected().reduce((s,c)=>s+Number(c.dataset.price),0)*Number(type.value)/100)*100}
  function update(ev){if(ev?.target===full&&full.checked)options.filter(x=>['polish','ceramic','interior','wash'].includes(x.value)).forEach(x=>x.checked=false);
      if(ev?.target?.checked&&['polish','ceramic','interior','wash'].includes(ev.target.value))full.checked=false;
      document.querySelector('#total').textContent=rub(calc())}
  form.addEventListener('change',update);update();
  form.addEventListener('submit',ev=>ev.preventDefault());
}
