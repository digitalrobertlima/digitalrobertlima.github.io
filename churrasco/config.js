// Só este arquivo muda no dia a dia.
window.KIT = {
  preco: null,                 // valor de 1 kit em reais. Exemplo: 349 ou 349.90. Com null, a página diz "preço sai em breve".
  whatsapp: '5531982313684',   // 55 + DDD + número, só dígitos
  maximo: 3,                   // quantos kits uma pessoa pode pedir de uma vez
  pessoas: 10,                 // quantas pessoas 1 kit serve
  mapa: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', // imagens do mapa. Com '' o pedido não mostra a tela do mapa.
  centro: [-19.92, -43.94, 12], // onde o mapa abre: latitude, longitude, aproximação. Hoje é o centro de Belo Horizonte.
  aberto: true                 // false = para de receber pedidos e mostra "Kits esgotados"
};
