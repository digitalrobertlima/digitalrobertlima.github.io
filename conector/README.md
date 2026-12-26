# Conector de IA do portfólio

Deixa a inteligência artificial de quem visita consultar os trabalhos do Robert e responder sobre eles. Usa o MCP, o padrão de conectores aceito pelo Claude. **Ainda não está publicado.**

| Computador | Tablet | Celular |
|---|---|---|
| <img src="../docs/telas/conector-computador.jpg" width="480" alt="Página do conector no computador: o convite Pergunte à sua IA sobre o Robert e três passos"> | <img src="../docs/telas/conector-tablet.jpg" width="240" alt="A mesma página no tablet"> | <img src="../docs/telas/conector-celular.jpg" width="130" alt="A mesma página no celular"> |

<sub>O que aparece quando uma pessoa abre o endereço. Telas de 26/12/2026, com o endereço de teste.</sub>

## O que a IA pode fazer

| Ação | O que devolve |
|---|---|
| `listar_trabalhos` | Os trabalhos, por área ou por palavra, com a situação de cada um |
| `ver_trabalho` | O problema, o que foi feito e a situação |
| `sobre_robert` | O que ele faz, a história e o contato |
| `preparar_contato` | Uma mensagem pronta e o link. Quem envia é a pessoa |

Só lê informação que já é pública. Não guarda nada, não envia nada e não usa chave.

## Peças

- `packages/portfolio/mcp/acoes.js`: as ações, em funções simples que a página poderá oferecer também por WebMCP.
- `packages/portfolio/mcp/index.js`: o conector. Atende o protocolo novo (2026-07-28) e o antigo.
- `packages/portfolio/mcp/dados.json`: **não editar à mão**. Sai do `index.html` e do `trabalhos.html` do portfólio.
- `servidor.mjs`: roda o mesmo conector em qualquer computador com Node, sem a DigitalOcean.
- `project.yml` e `.do/deploy.template.yaml`: a publicação na DigitalOcean Functions, ainda não testada lá.

## Mudou o portfólio?

```bash
cd conector/testes && npm ci && npm run gerar && npm test
```

O teste reprova se o conector e o portfólio disserem coisas diferentes. Depois do merge, é preciso publicar de novo na DigitalOcean.
