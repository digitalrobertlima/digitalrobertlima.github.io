// Só este arquivo muda no dia a dia.
window.KIT = {
  preco: null,                 // valor de 1 kit em reais. Exemplo: 349 ou 349.90. Com null, a página diz "preço sai em breve".
  whatsapp: '5531982313684',   // 55 + DDD + número, só dígitos
  maximo: 3,                   // quantos kits uma pessoa pode pedir de uma vez
  pessoas: 10,                 // quantas pessoas 1 kit serve
  mapa: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', // imagens do mapa. Com '' o pedido não mostra a tela do mapa.
  centro: [-19.92, -43.94, 12], // onde o mapa abre: latitude, longitude, aproximação. Hoje é o centro de Belo Horizonte.
  origem: null,                // ponto de partida da entrega: [latitude, longitude]. Com null, a taxa vai "a confirmar". O arquivo é público: use um ponto conhecido da rua, nunca a sua casa.
  entrega: [[1, 15], [3, 20], [5, 25]], // [até quantos km, valor em reais]. Depois do último, não entrega.
  voltas: 1.3,                 // o caminho a pé é maior que a linha reta no mapa: multiplica a distância por isto
  aberto: false,               // false = para de receber pedidos e mostra o aviso abaixo
  aviso: 'Pedidos fechados'     // use 'Kits esgotados' quando acabarem
};
