'use strict';
const menu = {
    1: ["Bife acebolado", "Frango grelhado", "Arroz", "Feijão", "Purê de batata", "Salada"],
    2: ["Feijoada", "Lombo suíno", "Arroz", "Couve", "Laranja"],
    3: ["Strogonoff", "Carne de panela", "Arroz", "Batata palha", "Salada"],
    4: ["Macarronada", "Frango assado", "Arroz", "Salada"],
    5: ["Peixe frito", "Arroz", "Feijão", "Salada"],
    6: ["Churrasco", "Arroz", "Farofa", "Vinagrete"],
};
const drinks = {
    "Coca-Cola 2L": 12,
    "Coca-Cola Lata": 5,
    "Guaraná Antarctica 2L": 10,
    "Guaraná Lata": 5,
    "Água Mineral": 3
  };
const sizes = {Pequena:15, Média:18, Grande:22};
const week = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const money = value => value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const sum = item => sizes[item.size]*item.qty + item.drinks.reduce((s,key)=>s+drinks[key],0);

function summarize(items){
  const meals=items.reduce((n,item)=>n+sizes[item.size]*item.qty,0);
  return {
    meals, extras:items.reduce((n,item)=>n+sum(item),0)-meals,
    qty:items.reduce((n,item)=>n+item.qty,0),
    drinks:items.reduce((n,item)=>n+item.drinks.length,0),
    days:new Set(items.map(item=>item.day)).size
  };
}

function clock(now = new Date()){
  const parts = new Intl.DateTimeFormat('en-US',{
    timeZone:'America/Sao_Paulo', weekday:'short', hour:'2-digit', hourCycle:'h23'
  }).formatToParts(now);
  const day = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(parts.find(p=>p.type==='weekday').value);
  const hour = Number(parts.find(p=>p.type==='hour').value);
  const close = day===6 ? 14 : 18;
  return {day, status: day>0 && hour>=8 && hour<close ? 'Aberto até as '+close+'h' :
    'Fechado · '+(day>0 && hour<8 ? 'abre hoje às 8h' : day===6 || day===0 ? 'abre segunda às 8h' : 'abre amanhã às 8h')};
}

// Only keep known menu entries, including items from the original cart.
function normalize(raw){
  if(!raw) return null;
  const size = raw.size ?? raw.tamanho?.nome;
  const qty = raw.qty ?? raw.quantidade;
  const foods = raw.foods ?? raw.itens;
  const extras = raw.drinks ?? raw.bebidas;
  if(!Object.hasOwn(sizes,size) || typeof size!=='string' || !Number.isInteger(qty) ||
     qty<1 || qty>99 || !Array.isArray(foods) || !foods.length || !Array.isArray(extras)) return null;
  const choices = Object.keys(menu).map(Number).filter(d=>foods.every(x=>menu[d].includes(x)));
  const day = raw.day ?? (choices.length===1 ? choices[0] : 0);
  if(!choices.length || (day!==0 && !choices.includes(day))) return null;
  return {day,size,qty,foods:[...new Set(foods)],drinks:Object.keys(drinks).filter(x=>extras.includes(x))};
}

const $ = id => document.getElementById(id);
const key = 'xexeu5.cart.v2';
let cart = [];
function loadCart(){
  try{
    const data = JSON.parse(localStorage.getItem(key) ?? localStorage.getItem('pedidos') ?? '[]');
    return Array.isArray(data) ? data.map(normalize).filter(Boolean) : [];
  }catch{ return []; }
}
function count(){
  $('count').textContent = cart.reduce((n,item)=>n+item.qty,0);
}
function save(next){
  try{ localStorage.setItem(key,JSON.stringify(next)); }
  catch{ $('error').textContent='Não foi possível salvar. Libere o armazenamento do navegador.'; return false; }
  cart=next;
  count();
  return true;
}
function init(){
  cart=loadCart();
  count();
  const update=()=> $('status').textContent=clock().status;
  update();
  setInterval(update,60000);
  window.addEventListener('pageshow',()=>{
    cart=loadCart();
    count();
    if($('orders')) renderCart();
  });
  if(!$('days')) return;
  const params = new URLSearchParams(location.search);
  const index = params.has('editar') ? Number(params.get('editar')) : -1;
  const old = $('menu') && cart[index];
  let day = old?.day || (Object.hasOwn(menu,Number(params.get('dia'))) ? Number(params.get('dia')) : clock().day || 1);
  const options=(items,name,selected)=>items.map(([label,price])=>
    '<label><input type="'+(name==='size'?'radio':'checkbox')+'" name="'+name+'" value="'+label+'" '+
    (selected.includes(label)?'checked':'')+'>'+label+(price?' <b>'+money(price)+'</b>':'')+'</label>').join('');

  function selectDay(d,selected=[]){
    day=d;
    Array.from($('days').children).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i+1===day)));
    if($('special')){
      $('special').innerHTML='<div><strong>'+menu[d][0]+'</strong><p>'+menu[d].slice(1).join(' · ')+
        '</p></div><a class="cta" href="cardapio.html?dia='+d+'">Escolher itens →</a>';
    }else{
      $('day').textContent='2. Cardápio de '+week[d].toLowerCase();
      $('foods').innerHTML=options(menu[d].map(x=>[x]),'food',selected);
      preview();
    }
  }
  week.slice(1).forEach((name,i)=>{
    const button=document.createElement('button');
    button.textContent=name;
    button.onclick=()=>{if(day!==i+1) selectDay(i+1);};
    $('days').append(button);
  });
  function read(){
    const data=new FormData($('menu'));
    return {day,size:data.get('size'),qty:Number($('qty').value),foods:data.getAll('food'),drinks:data.getAll('drink')};
  }
  function preview(){
    const item=read();
    $('error').textContent='';
    $('preview').textContent=[week[day],item.size,...item.foods,...item.drinks].join(' · ');
    $('subtotal').textContent=$('qty').validity.valid ? money(sum(item)) : '—';
  }
  if($('menu')){
    $('sizes').innerHTML=options(Object.entries(sizes),'size',[old?.size || 'Pequena']);
    $('drinks').innerHTML=options(Object.entries(drinks),'drink',old?.drinks || []);
    $('qty').value=old?.qty || 1;
    if(old) $('add').textContent='Salvar alterações →';
    $('menu').oninput=preview;
    $('menu').onsubmit=event=>{
      event.preventDefault();
      const item=read();
      if(!item.foods.length){ $('error').textContent='Escolha pelo menos um item do cardápio.'; return; }
      const next=loadCart();
      if(old && JSON.stringify(next[index])!==JSON.stringify(old)){
        $('error').textContent='A sacola mudou. Abra a sacola e edite novamente.'; return;
      }
      if(old) next[index]=item;
      else next.push(item);
      if(save(next)) location.href='carrinho.html';
    };
  }
  selectDay(day,old?.foods || []);
}
if(typeof document!=='undefined') init();
if(typeof module!=='undefined') module.exports={normalize,sum,clock,summarize};
