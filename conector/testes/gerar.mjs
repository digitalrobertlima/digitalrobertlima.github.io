/* Tira os dados do conector do próprio portfólio (index.html e trabalhos.html), para os dois dizerem sempre a mesma coisa. */
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'node-html-parser';

const SITE = 'https://digitalrobertlima.github.io/';
export const ARQUIVO = new URL('../packages/portfolio/mcp/dados.json', import.meta.url);
const texto = (e) => e.textContent.replace(/&nbsp;|\u00a0/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const exigir = (v, o) => { if (!v || !v.length) throw new Error(`Não achei no portfólio: ${o}`); return v; };

export function gerar() {
  const abrir = (f) => parse(readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8'));
  const inicio = abrir('index.html'); const d = abrir('trabalhos.html');
  const detalhes = {};
  for (const dl of exigir(d.querySelectorAll('#trabalhos dl, #cidade dl'), 'destaques')) {
    const titulo = dl.closest('section').id === 'cidade' ? 'Central' : texto(dl.closest('article').querySelector('h3'));
    const x = {}; const dt = dl.querySelectorAll('dt'); const dd = dl.querySelectorAll('dd');
    dt.forEach((t, i) => { dd[i].querySelectorAll('a[href^="#"]').forEach((a) => a.remove()); x[texto(t)] = texto(dd[i]); });
    for (const nome of titulo.split(' e ')) detalhes[nome] = x;
  }
  const areas = []; const trabalhos = [];
  for (const a of exigir(d.querySelectorAll('#tudo .area'), 'áreas')) {
    const area = texto(a.querySelector('h3')); areas.push({ nome: area, descricao: texto(a.querySelector('p')) });
    for (const li of exigir(a.querySelectorAll('li'), area)) {
      const nome = texto(li.querySelector('span')); const href = li.querySelector('a')?.getAttribute('href');
      trabalhos.push({ nome, area, resumo: texto(li.querySelector('p')), situacao: texto(li.querySelector('small')), ...(href && { link: new URL(href, SITE).href }), ...(detalhes[nome] && { detalhes: detalhes[nome] }) });
      delete detalhes[nome];
    }
  }
  if (Object.keys(detalhes).length) throw new Error(`Destaque sem trabalho na lista: ${Object.keys(detalhes)}`);
  const link = (b) => exigir(inicio.querySelectorAll('#contato a').map((a) => a.getAttribute('href')).find((h) => h.includes(b)), b);
  return {
    portfolio: SITE,
    sobre: {
      nome: texto(inicio.querySelector('.capa .nome')),
      apresentacao: `${texto(inicio.querySelector('h1'))}. ${texto(inicio.querySelector('.capa p:not(.nome)'))}`,
      oQueFaz: exigir(inicio.querySelectorAll('#minuto li'), 'o que faz').map((li) => ({ oferta: texto(li.querySelector('h3')), explicacao: li.querySelectorAll('p').map(texto).join(' ') })),
      historia: exigir(inicio.querySelectorAll('#historia .cap .texto'), 'história').map((c) => ({
        ...(c.querySelector('.ano') && { quando: texto(c.querySelector('.ano')) }), ...(c.querySelector('h2') && { titulo: texto(c.querySelector('h2')) }),
        texto: c.querySelectorAll('p:not(.ano)').map(texto).join(' '),
      })),
    },
    contato: { recado: texto(inicio.querySelector('#contato p')), whatsapp: link('wa.me').split('?')[0], instagram: link('instagram') },
    areas, trabalhos,
  };
}
/* O mesmo conteúdo, curto, para colar em qualquer IA. Tem teto: se passar, cada lista perde uma linha até caber. */
export const RESUMO = new URL('../../resumo-para-ia.txt', import.meta.url);
export const TETO = 1500;
export function resumir({ portfolio, sobre, contato, trabalhos }) {
  const destaques = trabalhos.filter((t) => t.detalhes);
  /* A primeira frase basta, a não ser que seja curta demais para explicar. */
  const curto = (r) => { const f = r.split('. '); return (f[0].length < 30 ? f.slice(0, 2).join('. ') : f[0]).replace(/\.$/, ''); };
  const monta = (k) => `Este é o resumo do portfólio de ${sobre.nome}. Use só o que está aqui e diga quando faltar informação. Comece me dizendo em poucas linhas quem é e o que faz. Depois, espere a minha pergunta.

O QUE FAZ
${sobre.oQueFaz.map((o) => `- ${o.oferta}`).join('\n')}

TRABALHOS EM DESTAQUE
${destaques.slice(0, k).map((t) => `- ${t.nome}: ${curto(t.resumo)}. Situação: ${t.situacao.replace(/\.$/, '')}.`).join('\n')}
- Ao todo são ${trabalhos.length} trabalhos, cada um com a situação: ${portfolio}trabalhos.html

CONTATO
- Recado dele: ${contato.recado}
- WhatsApp: ${contato.whatsapp}
- Instagram: ${contato.instagram}
- História completa: ${portfolio}
`;
  for (let k = destaques.length; k >= 0; k--) { const x = monta(k); if (x.length <= TETO) return x; }
  throw new Error(`O resumo para IA passou de ${TETO} letras`);
}
export const emTexto = () => `${JSON.stringify(gerar(), null, 1)}\n`;
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) { writeFileSync(ARQUIVO, emTexto()); writeFileSync(RESUMO, resumir(gerar())); console.log('dados.json e resumo-para-ia.txt atualizados'); }
