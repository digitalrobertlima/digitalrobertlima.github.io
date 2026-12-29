/* Mostra o resumo-para-ia.txt e copia. Sem JavaScript, ou se algo falhar, o link abre o próprio texto. */
{
  let janela;
  const montar = (texto) => {
    janela = document.createElement('dialog');
    janela.className = 'ia';
    janela.setAttribute('aria-labelledby', 'ia-titulo');
    janela.innerHTML = `<h2 id="ia-titulo">Pergunte à sua <b class="sigla">IA</b> sobre mim</h2>
      <p>Copie este resumo e cole no ChatGPT, no Gemini, no Claude ou em outra. Depois, pergunte o que quiser.</p>
      <div class="acoes"><button type="button" class="copiar">Copiar o resumo</button><button type="button" class="fechar">Fechar</button></div>
      <p class="recado" role="status"></p><pre tabindex="0" aria-label="Texto do resumo"></pre>`;
    const pre = janela.querySelector('pre'), recado = janela.querySelector('.recado');
    pre.textContent = texto;
    janela.querySelector('.fechar').addEventListener('click', () => janela.close());
    janela.querySelector('.copiar').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(texto);
        recado.textContent = 'Copiado. Agora abra a sua IA e cole.';
      } catch {
        getSelection().selectAllChildren(pre);
        recado.textContent = 'Não deu para copiar sozinho. O texto já está marcado: segure nele e toque em Copiar.';
      }
    });
    janela.addEventListener('close', () => { recado.textContent = ''; });
    document.body.append(janela);
  };
  document.querySelectorAll('[data-resumo-ia]').forEach((link) => link.addEventListener('click', async (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || !window.HTMLDialogElement) return;
    e.preventDefault();
    try {
      if (!janela) {
        const r = await fetch(link.href);
        if (!r.ok) throw new Error(r.status);
        const texto = await r.text();
        if (!janela) montar(texto);
      }
      if (!janela.open) janela.showModal();
    } catch { location.href = link.href; }
  }));
}
