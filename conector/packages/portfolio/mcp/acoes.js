/* O que a IA pode fazer com o portfólio. São funções puras, sem rede e sem nada da DigitalOcean:
   a própria página poderá oferecer as mesmas ações por WebMCP. */
const simples = (t) => String(t ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const resumo = ({ nome, area, resumo: r, situacao, link }) => ({ nome, area, resumo: r, situacao, ...(link && { link }) });

export function listarTrabalhos(dados, { area, busca } = {}) {
  const palavras = simples(busca).split(' ').filter((p) => p.length > 2);
  const l = dados.trabalhos.filter((t) => (!area || t.area === area)
    && palavras.every((p) => simples(`${t.nome} ${t.area} ${t.resumo} ${Object.values(t.detalhes || {}).join(' ')}`).includes(p)));
  if (l.length || !palavras.length) return { total: l.length, trabalhos: l.map(resumo) };
  return { total: 0, trabalhos: [], aviso: 'Nada encontrado com essas palavras. Chame de novo sem "busca" para ver a lista completa.' };
}

export function verTrabalho(dados, { nome }) {
  const n = simples(nome);
  const t = n && (dados.trabalhos.find((x) => simples(x.nome) === n) || dados.trabalhos.find((x) => simples(x.nome).includes(n)));
  return t ? { ...resumo(t), ...(t.detalhes && { detalhes: t.detalhes }) } : { erro: `Não há trabalho com o nome "${String(nome).slice(0, 80)}".`, nomes: dados.trabalhos.map((x) => x.nome) };
}

export const sobreRobert = (dados) => ({ ...dados.sobre, contato: dados.contato, portfolio: dados.portfolio });

/* Só monta o texto e o link. Nada é enviado nem guardado: quem envia é a pessoa. */
export function prepararContato(dados, { assunto, nome }) {
  const mensagem = `Oi, Robert! ${nome ? `Aqui é ${nome}. ` : ''}Vi o seu portfólio com a ajuda de uma IA. ${assunto}`;
  return {
    mensagem,
    abrirNoWhatsApp: `${dados.contato.whatsapp}?text=${encodeURIComponent(mensagem)}`,
    instagram: dados.contato.instagram,
    aviso: 'A mensagem ainda não foi enviada. A pessoa precisa abrir o link, conferir e enviar, ou copiar o texto e mandar pelo Instagram.',
  };
}
