# Xexéu 5 Restaurante

[Visitar o site](https://trenkiz17.github.io/xexeu5beerrestaurante/) · [Montar uma marmita](https://trenkiz17.github.io/xexeu5beerrestaurante/cardapio.html)

![Imagem ilustrativa do prato](assets/prato-mineiro.webp)

Aplicação responsiva em HTML, CSS e JavaScript para consultar o cardápio semanal, personalizar marmitas e revisar um pedido no WhatsApp.

## Como funciona

- O cardápio abre no dia atual pelo horário de Brasília. Aos domingos, mostra a segunda-feira.
- Cada linha reúne marmitas iguais e uma unidade de cada bebida marcada. A quantidade multiplica somente o valor das marmitas.
- A sacola usa localStorage e reconhece pedidos da versão anterior. Os preços são recalculados com o catálogo atual.
- O WhatsApp abre com uma mensagem para revisão. Disponibilidade, entrega e pagamento dependem da confirmação do restaurante. O site não processa pagamentos.

## Desenvolvimento

Abra `index.html` com um servidor local, por exemplo `python -m http.server 8000`, e acesse http://localhost:8000. Execute `node --test test.cjs` com Node.js 20 ou superior.

O catálogo, os horários e a lógica da sacola ficam em `scrpt.js`. A página de revisão e o destino do WhatsApp ficam em `carrinho.js`. Ao mudar horários ou o preço inicial, atualize também o texto das páginas HTML.

A ilustração da capa foi gerada por IA para este projeto.

A revisão mostra o total de marmitas e bebidas separadamente. A sacola avisa quando há dias diferentes e permite desfazer a última remoção enquanto a página permanece aberta.
