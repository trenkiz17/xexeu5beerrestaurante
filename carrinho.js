'use strict';
let lastRemoved = null;
function renderCart(){
  $('restore').hidden = !lastRemoved;
  const summary = summarize(cart);
  $('amounts').textContent = summary.qty + (summary.qty===1?' marmita':' marmitas')+' · '+summary.drinks+(summary.drinks===1?' bebida':' bebidas');
  $('mealCost').textContent = money(summary.meals);
  $('extraCost').textContent = money(summary.extras);
  $('daysNotice').hidden = summary.days <= 1;
  $('orders').replaceChildren();
  $('review').hidden=!cart.length;
  const lines=['Olá, Xexéu 5! Poderiam confirmar a disponibilidade deste pedido?'];
  let total=0;
  cart.forEach((item,i)=>{
    const title=(item.day ? week[item.day] : 'Dia a confirmar')+' · Marmita '+item.size;
    const detail=item.foods.join(', ')+(item.drinks.length?' | Bebidas: '+item.drinks.join(', '):'');
    const price=money(sum(item));
    total+=sum(item);
    lines.push(item.qty+' × '+title+' — '+detail+' — '+price);
    const card=document.createElement('article');
    card.className='panel';
    card.innerHTML='<h2>'+title+'</h2><p>'+detail+'</p>'+
      '<div class="row"><div><button aria-label="Diminuir quantidade">−</button> '+item.qty+
      ' <button aria-label="Aumentar quantidade">+</button></div><strong>'+price+'</strong></div>'+
      '<div class="row"><a href="cardapio.html?editar='+i+'">Editar</a><button class="remove">Remover</button></div>';
    const [less,more,remove]=card.querySelectorAll('button');
    less.disabled=item.qty===1;
    more.disabled=item.qty===99;
    function change(delta){
      const next=cart.slice();
      if(delta) next[i]={...item,qty:item.qty+delta};
      else next.splice(i,1);
      if(save(next)){
        if(!delta) lastRemoved={item,index:i};
        renderCart();
      }
    }
    less.onclick=()=>change(-1);
    more.onclick=()=>change(1);
    remove.onclick=()=>change(0);
    $('orders').append(card);
  });
  $('total').textContent=money(total);
  lines.push('Total dos itens: '+money(total));
  $('whatsapp').href='https://wa.me/5531995956396?text='+encodeURIComponent(lines.join('\n\n'));
}
window.addEventListener('storage',()=>{lastRemoved=null;cart=loadCart();count();renderCart();});
renderCart();

$('restore').onclick = () => {
  if (!lastRemoved) return;
  const next = cart.slice();
  next.splice(lastRemoved.index,0,lastRemoved.item);
  if(save(next)){
    lastRemoved=null;
    renderCart();
  }
};
