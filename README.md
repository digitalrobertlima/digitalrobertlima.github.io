# digitalrobertlima.github.io

- `index.html`, `assets/perfil.css`: portfólio em português: trabalhos em destaque, a história do Robert e a lista de todos os trabalhos. HTML e CSS puros, sem build.
- `store-finder/`: página em inglês do Store Finder (era a página inicial até dezembro de 2026). As oito lojas em `store-finder/street.js` são resultados reais de testes. Não inventar lojas.
- `churrasco/`: vitrine 3D do kit Churrasco da Virada, com pedido pelo WhatsApp. Preço, número e limite ficam em `churrasco/config.js`. A cena 3D vem de `churrasco/fonte/cena.js`; o comando que gera `cena.min.js` está no topo dele.
- `soberania/`: página antiga em português, sem mudanças.
- `conector/`: conector de IA do portfólio, ainda não publicado. Os dados saem do `index.html`: ao mudar os trabalhos, a história ou o contato, rode `npm run gerar` em `conector/testes`. Imagens e detalhes em [conector/README.md](conector/README.md).

Projeto novo entra na lista "Todos os trabalhos", na área certa, com três coisas em palavras simples: o que é, para quem serve e em que pé está; só vai para o texto da história se mudar a história. O primeiro destaque é o site em uso real (Focinhos Amados). Projeto ainda não testado fica só na lista, marcado "Em teste"; o Puxa Mesa é a exceção, porque continua a história do Pedido na Fila, e diz que está em construção. Os destaques são no máximo cinco, cada um com a cor do projeto, telas de celular flutuando e situação real. Não escrever resultado nem cliente que não dê para comprovar.

| Computador | Tablet | Celular |
|---|---|---|
| <img src="docs/telas/destaques-computador.jpg" width="480" alt="Destaques no computador: cada projeto num painel da sua cor, com celulares flutuando"> | <img src="docs/telas/destaques-tablet.jpg" width="260" alt="Os mesmos destaques no tablet"> | <img src="docs/telas/destaques-celular.jpg" width="110" alt="Os mesmos destaques no celular, um embaixo do outro"> |

A Central tem um espaço só dela, entre os destaques e a história: um dia inteiro na cidade, em quatro cenas, e depois as telas de verdade. As cenas e as telas vêm de `docs/telas/` do repositório `central`, só com dados inventados.

| Computador | Tablet | Celular |
|---|---|---|
| <img src="docs/telas/cidade-computador.jpg" width="480" alt="Espaço da Central no computador: quatro cenas da cidade, da manhã à noite, e as telas do aplicativo"> | <img src="docs/telas/cidade-tablet.jpg" width="260" alt="O mesmo espaço no tablet"> | <img src="docs/telas/cidade-celular.jpg" width="130" alt="O mesmo espaço no celular, com as cenas de duas em duas"> |

<sub>Telas de 25/12/2026.</sub>
