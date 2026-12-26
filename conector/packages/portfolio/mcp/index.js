/* Conector de IA (MCP) do portfólio. Só lê informação que já é pública, não guarda nada e não usa chave.
   `atender` recebe um Request comum e roda em qualquer lugar; `main` é só o encaixe da DigitalOcean Functions. */
import { readFileSync } from 'node:fs';
import { McpServer, createMcpHandler } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { listarTrabalhos, prepararContato, sobreRobert, verTrabalho } from './acoes.js';
import { pagina } from './pagina.js';

const dados = JSON.parse(readFileSync(new URL('./dados.json', import.meta.url), 'utf8'));
const LIMITE = 20000;
const resposta = (o) => ({ content: [{ type: 'text', text: JSON.stringify(o, null, 1) }], structuredContent: o, ...(o.erro && { isError: true }) });
const SO_LE = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

function criar() {
  const s = new McpServer({ name: 'portfolio-robert-macedo-lima', title: 'Portfólio de Robert Macedo Lima', version: '1.0.0', websiteUrl: dados.portfolio }, {
    instructions: 'Trabalhos de Robert Macedo Lima, que cria sites e apps para o comércio e estuda design de ambientes. Diga sempre a situação de cada trabalho (em uso, em teste, em construção) e não invente resultado, preço, prazo ou cliente: o que não estiver aqui, a pessoa pergunta ao Robert.',
  });
  s.registerTool('listar_trabalhos', {
    title: 'Listar trabalhos', annotations: SO_LE,
    description: 'Lista os trabalhos do Robert, com o que cada um é, para quem serve e em que situação está. Sem filtro, traz todos.',
    inputSchema: z.object({
      area: z.enum(dados.areas.map((a) => a.nome)).optional().describe('Mostrar só uma área'),
      busca: z.string().max(100).optional().describe('Uma ou duas palavras, como "bar" ou "pix"'),
    }),
  }, async (a) => resposta(listarTrabalhos(dados, a)));
  s.registerTool('ver_trabalho', {
    title: 'Ver um trabalho', annotations: SO_LE,
    description: 'Conta mais sobre um trabalho: o problema, o que foi feito e a situação, quando houver.',
    inputSchema: z.object({ nome: z.string().min(1).max(100).describe('Nome do trabalho, como em listar_trabalhos') }),
  }, async (a) => resposta(verTrabalho(dados, a)));
  s.registerTool('sobre_robert', {
    title: 'Sobre o Robert', annotations: SO_LE,
    description: 'Quem é o Robert, o que ele pode fazer por alguém, a história dele e como falar com ele.',
    inputSchema: z.object({}),
  }, async () => resposta(sobreRobert(dados)));
  s.registerTool('preparar_contato', {
    title: 'Preparar uma mensagem', annotations: SO_LE,
    description: 'Monta uma mensagem para o Robert e devolve o link para a própria pessoa conferir e enviar. Não envia nada.',
    inputSchema: z.object({
      assunto: z.string().min(3).max(600).describe('O que a pessoa quer dizer ou pedir, nas palavras dela'),
      nome: z.string().max(60).optional().describe('Nome da pessoa, só se ela quiser informar'),
    }),
  }, async (a) => resposta(prepararContato(dados, a)));
  return s;
}

const conector = createMcpHandler(criar);

export async function atender(pedido) {
  if (pedido.method === 'GET' && (pedido.headers.get('accept') || '').includes('text/html')) return new Response(pagina(dados), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  return conector.fetch(pedido);
}

export async function main({ http }) {
  const corpo = http.isBase64Encoded ? Buffer.from(http.body || '', 'base64').toString('utf8') : http.body || '';
  if (corpo.length > LIMITE) return { statusCode: 413, body: '' };
  const comCorpo = !['GET', 'HEAD'].includes(http.method);
  const r = await atender(new Request('https://conector.invalid/mcp', { method: http.method, headers: http.headers, ...(comCorpo && { body: corpo }) }));
  return { statusCode: r.status, headers: Object.fromEntries(r.headers), body: await r.text() };
}
