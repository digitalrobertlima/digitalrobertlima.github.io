/* Tira os dados do conector do próprio portfólio (index.html), para os dois dizerem sempre a mesma coisa. */
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'node-html-parser';

const SITE = 'https://digitalrobertlima.github.io/';
export const ARQUIVO = new URL('../packages/portfolio/mcp/dados.json', import.meta.url);
const texto = (e) => e.textContent.replace(/&nbsp;|\u00a0/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const exigir = (v, o) => { if (!v || !v.length) throw new Error(`Não achei no index.html: ${o}`); return v; };

export function gerar() {
  const d = parse(readFileSync(new URL('../../index.html', import.meta.url), 'utf8'));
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
  const link = (b) => exigir(d.querySelectorAll('#contato a').map((a) => a.getAttribute('href')).find((h) => h.includes(b)), b);
  return {
    portfolio: SITE,
    sobre: { nome: texto(d.querySelector('h1')), apresentacao: texto(d.querySelector('header p')), historia: exigir(d.querySelectorAll('#historia .capitulo > p'), 'história').map(texto) },
    contato: { recado: texto(d.querySelector('#contato p')), whatsapp: link('wa.me').split('?')[0], instagram: link('instagram') },
    areas, trabalhos,
  };
}
export const emTexto = () => `${JSON.stringify(gerar(), null, 1)}\n`;
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) { writeFileSync(ARQUIVO, emTexto()); console.log('dados.json atualizado'); }
