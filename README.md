# digitalrobertlima.github.io

- `index.html`, `assets/jornada.css`: a página inicial. Capa com a oferta, "O que eu posso fazer por você" para quem tem um minuto, e a história do Robert em capítulos, ligados por uma costura.
- `trabalhos.html`, `assets/perfil.css`: todos os trabalhos, com os destaques, a Central e a lista por área. Tudo em português, em HTML e CSS puros, sem build.
- `store-finder/`: página em inglês do Store Finder (era a página inicial até dezembro de 2026). As oito lojas em `store-finder/street.js` são resultados reais de testes. Não inventar lojas.
- `churrasco/`: vitrine 3D do kit Churrasco da Virada, com pedido pelo WhatsApp. Preço, número e limite ficam em `churrasco/config.js`. A cena 3D vem de `churrasco/fonte/cena.js`; o comando que gera `cena.min.js` está no topo dele.
- `soberania/`: página antiga em português, sem mudanças.
- `conector/`: conector de IA do portfólio, ainda não publicado. Os dados saem do `index.html` e do `trabalhos.html`: ao mudar os trabalhos, a história ou o contato, rode `npm run gerar` em `conector/testes`. Imagens e detalhes em [conector/README.md](conector/README.md).

## Letras

Títulos em Sansita Swashed 800, com jeito de letreiro pintado à mão, e texto em Bricolage Grotesque. Siglas em maiúsculas nos títulos (BRLS, RDESK, SOS, IA) levam `<b class="sigla">`, que usa a Sansita sem floreio, porque os floreios atrapalham a leitura. As letras são livres (licença OFL) e ficam em `assets/`. `newsreader.woff2` e `figtree.woff2` continuam lá porque outras páginas usam.

## Página inicial

| Computador | Tablet | Celular |
|---|---|---|
| <img src="docs/telas/jornada-computador.jpg" width="480" alt="Página inicial no computador: capa com a oferta e três cartões do que o Robert pode fazer"> | <img src="docs/telas/jornada-tablet.jpg" width="260" alt="A mesma página no tablet"> | <img src="docs/telas/jornada-celular.jpg" width="150" alt="A mesma página no celular"> |

No capítulo da Focinhos Amados, a pessoa rola o formulário antigo e toca no novo. No celular, as duas telas ficam uma embaixo da outra, em tamanho de usar com o dedo.

| Computador | Celular, antes | Celular, agora |
|---|---|---|
| <img src="docs/telas/antes-agora-computador.jpg" width="480" alt="Formulário antigo, com 24 campos, ao lado do novo, com uma pergunta por vez"> | <img src="docs/telas/antes-celular.jpg" width="170" alt="Formulário antigo no celular, com rolagem"> | <img src="docs/telas/agora-celular.jpg" width="170" alt="Formulário novo no celular, na pergunta: Thor é cachorro ou gato?"> |

A página termina com uma foto de verdade do Robert (`assets/robert-sorrindo.jpg`, 400 x 400) e os contatos.

| Computador | Tablet | Celular |
|---|---|---|
| <img src="docs/telas/fim-computador.jpg" width="480" alt="Fim da página no computador: contatos e a foto redonda do Robert sorrindo, com costura em volta"> | <img src="docs/telas/fim-tablet.jpg" width="260" alt="O mesmo fim de página no tablet"> | <img src="docs/telas/fim-celular.jpg" width="130" alt="O mesmo fim de página no celular, com a foto em cima"> |

### Pergunte à sua IA sobre mim

Um link na página inicial e em `trabalhos.html` mostra um resumo curto, pronto para colar em qualquer IA, mesmo sem conector. O texto é o arquivo `resumo-para-ia.txt`, tirado das próprias páginas por `npm run gerar` (em `conector/testes`). Nunca passa de 1.500 letras: se os trabalhos crescerem, saem os últimos destaques, e o link para a lista completa continua.

<img src="docs/telas/resumo-ia-link.jpg" width="480" alt="O link Pergunte à sua IA sobre mim, embaixo dos três cartões da página inicial">

| Computador | Tablet | Celular |
|---|---|---|
| <img src="docs/telas/resumo-ia-computador.jpg" width="480" alt="Janela com o resumo e o botão Copiar o resumo, no computador"> | <img src="docs/telas/resumo-ia-tablet.jpg" width="260" alt="A mesma janela no tablet"> | <img src="docs/telas/resumo-ia-celular.jpg" width="150" alt="A mesma janela no celular"> |

Os capítulos são poucos, com decisões e situação real. Projeto novo entra em `trabalhos.html`; só vira capítulo se mudar a história.

## Todos os trabalhos

Projeto novo entra na lista "Todos os trabalhos", na área certa, com três coisas em palavras simples: o que é, para quem serve e em que pé está. O primeiro destaque é o site em uso real (Focinhos Amados). Projeto ainda não testado fica só na lista, marcado "Em teste"; o Puxa Mesa é a exceção, porque continua a história do Pedido na Fila, e diz que está em construção. Os destaques são no máximo cinco, cada um com a cor do projeto, telas de celular flutuando e situação real. Não escrever resultado nem cliente que não dê para comprovar.

| Computador | Tablet | Celular |
|---|---|---|
| <img src="docs/telas/destaques-computador.jpg" width="480" alt="Destaques no computador: cada projeto num painel da sua cor, com celulares flutuando"> | <img src="docs/telas/destaques-tablet.jpg" width="260" alt="Os mesmos destaques no tablet"> | <img src="docs/telas/destaques-celular.jpg" width="110" alt="Os mesmos destaques no celular, um embaixo do outro"> |

A Central tem um espaço só dela, depois dos destaques: um dia inteiro na cidade, em quatro cenas, e depois as telas de verdade. As cenas e as telas vêm de `docs/telas/` do repositório `central`, só com dados inventados.

| Computador | Tablet | Celular |
|---|---|---|
| <img src="docs/telas/cidade-computador.jpg" width="480" alt="Espaço da Central no computador: quatro cenas da cidade, da manhã à noite, e as telas do aplicativo"> | <img src="docs/telas/cidade-tablet.jpg" width="260" alt="O mesmo espaço no tablet"> | <img src="docs/telas/cidade-celular.jpg" width="130" alt="O mesmo espaço no celular, com as cenas de duas em duas"> |

<sub>Telas de 29/12/2026.</sub>
