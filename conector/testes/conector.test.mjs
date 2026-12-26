import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { Client as ClienteAntigo } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport as TransporteAntigo } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { ARQUIVO, RESUMO, TETO, emTexto, gerar, resumir } from './gerar.mjs';

let servidor; let url;
before(async () => {
  servidor = spawn(process.execPath, [new URL('../servidor.mjs', import.meta.url).pathname], { env: { ...process.env, PORT: '0' }, stdio: ['ignore', 'pipe', 'inherit'] });
  url = await new Promise((ok, erro) => { servidor.stdout.once('data', (d) => ok(new URL(String(d).trim()))); servidor.once('exit', () => erro(new Error('o servidor não abriu'))); });
});
after(() => servidor.kill());

test('os dados são os mesmos do portfólio', () => assert.equal(readFileSync(ARQUIVO, 'utf8'), emTexto(), 'Rode: npm run gerar'));

test('o resumo para IA é o mesmo do portfólio e cabe no limite', () => {
  assert.equal(readFileSync(RESUMO, 'utf8'), resumir(gerar()), 'Rode: npm run gerar');
  const d = gerar(); const cheio = resumir({ ...d, trabalhos: Array.from({ length: 40 }, () => d.trabalhos[0]) });
  assert.ok(cheio.length <= TETO && cheio.includes('wa.me'));
});

for (const [tipo, C, T, opcoes] of [
  ['protocolo novo (2026-07-28)', Client, StreamableHTTPClientTransport, { versionNegotiation: { mode: { pin: '2026-07-28' } } }],
  ['protocolo antigo', ClienteAntigo, TransporteAntigo, {}],
]) test(tipo, async () => {
  const c = new C({ name: 'teste', version: '1' }, opcoes); await c.connect(new T(url));
  const usar = async (name, a = {}) => c.callTool({ name, arguments: a });
  const { tools } = await c.listTools();
  assert.deepEqual(tools.map((t) => t.name), ['listar_trabalhos', 'ver_trabalho', 'sobre_robert', 'preparar_contato']);
  assert.ok(tools.every((t) => t.annotations.readOnlyHint));
  const todos = (await usar('listar_trabalhos')).structuredContent; assert.ok(todos.total > 20);
  assert.ok(todos.trabalhos.every((t) => t.nome && t.resumo && t.situacao));
  assert.deepEqual((await usar('listar_trabalhos', { busca: 'bar' })).structuredContent.trabalhos.map((t) => t.nome).includes('Puxa Mesa'), true);
  assert.match((await usar('ver_trabalho', { nome: 'focinhos' })).structuredContent.detalhes['O problema'], /Marcar um banho/);
  assert.equal((await usar('ver_trabalho', { nome: 'não existe' })).isError, true);
  assert.match((await usar('sobre_robert')).structuredContent.contato.whatsapp, /^https:\/\/wa\.me\/\d+$/);
  assert.ok((await usar('sobre_robert')).structuredContent.oQueFaz.some((o) => /site/.test(o.oferta)));
  const m = (await usar('preparar_contato', { assunto: 'Quero um site & um app.', nome: 'Ana' })).structuredContent;
  assert.equal(new URL(m.abrirNoWhatsApp).searchParams.get('text'), m.mensagem); assert.match(m.mensagem, /Aqui é Ana\. .*Quero um site & um app\./);
  await c.close();
});

test('quem abre no navegador vê uma explicação', async () => {
  const r = await fetch(url, { headers: { accept: 'text/html' } }); assert.equal(r.status, 200); assert.match(await r.text(), /Pergunte à sua IA/);
});
test('recusa pedido grande', async () => assert.equal((await fetch(url, { method: 'POST', body: 'x'.repeat(30000) })).status, 413));
test('pedido estragado não derruba', async () => {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: '{' }); assert.equal(r.status, 400);
});
