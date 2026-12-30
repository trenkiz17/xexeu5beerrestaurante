const assert = require('node:assert/strict');
const test = require('node:test');
const {normalize, sum, clock} = require('./scrpt.js');

test('Lê a sacola antiga, recalcula o preço e cobra cada bebida uma vez',()=>{
  const item=normalize({tamanho:{nome:'Média',preco:1},quantidade:2,itens:['Feijoada'],bebidas:['Água Mineral']});
  assert.equal(item.day,2);
  assert.equal(sum(item),39);
  assert.equal(normalize({...item,qty:-1}),null);
  assert.equal(normalize({...item,foods:['inexistente']}),null);
});
test('Usa o horário de Brasília e fecha mais cedo no sábado',()=>{
  const at=t=>clock(new Date(t)).status;
  assert.match(at('2026-12-26T16:59Z'),/^Aberto/);
  assert.match(at('2026-12-26T17:00Z'),/^Fechado/);
  assert.match(at('2026-12-27T14:00Z'),/^Fechado/);
  assert.match(at('2026-12-28T11:00Z'),/^Aberto/);
});

test('Resumo separa marmitas, bebidas e dias',()=>{
  const {summarize}=require('./scrpt.js');
  assert.deepEqual(summarize([{size:'Média',qty:2,drinks:['Água Mineral'],day:1},{size:'Pequena',qty:1,drinks:[],day:3}]),{meals:51,extras:3,qty:3,drinks:1,days:2});
});
