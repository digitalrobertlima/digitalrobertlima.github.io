/* O que aparece quando uma pessoa, e não uma IA, abre o endereço do conector. */
export const pagina = ({ portfolio }) => `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pergunte à sua IA sobre o Robert</title>
<meta name="description" content="Conector de IA do portfólio de Robert Macedo Lima. Só lê o que já é público.">
<meta property="og:title" content="Pergunte à sua IA sobre o Robert"><meta property="og:description" content="Conector de IA do portfólio. Só lê o que já é público.">
<style>
@font-face{font-family:Newsreader;src:url(${portfolio}assets/newsreader.woff2) format("woff2");font-weight:200 800;font-display:swap}
@font-face{font-family:Figtree;src:url(${portfolio}assets/figtree.woff2) format("woff2");font-weight:300 900;font-display:swap}
*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;align-items:center;background:#050404;color:#f7ece8;font:18px/1.55 Figtree,system-ui,sans-serif}
main{width:min(100%,1040px);margin:auto;padding:56px 24px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:40px 64px;align-items:center}
h1{font:400 clamp(44px,7vw,76px)/.98 Newsreader,Georgia,serif;letter-spacing:-.025em;margin:0 0 20px;text-wrap:balance}
p{margin:0 0 20px;max-width:30em}ol{margin:0;padding:28px 28px 28px 52px;background:#6d1523;border-radius:24px}li{padding:0 0 18px 6px}li:last-child{padding-bottom:0}li::marker{font-weight:700;color:#f0b3b0}
code{display:block;margin:10px 0;padding:12px;background:#2b060d;border-radius:10px;font-size:15px;overflow-wrap:anywhere}
button{font:600 17px Figtree,system-ui,sans-serif;padding:12px 22px;border:0;background:#f7ece8;color:#3d0a13;cursor:pointer}button:hover{background:#f0b3b0}
a{color:inherit;font-weight:600}:focus-visible{outline:3px solid #f0b3b0;outline-offset:4px}
</style></head><body><main>
<div><h1>Pergunte à sua IA sobre o Robert</h1><p>Este é o conector do meu portfólio. Com ele, a sua inteligência artificial conhece os meus trabalhos e responde por mim.</p><p>Ele só lê o que já é público. Não guarda nada e não envia nada sozinho.</p><p><a href="${portfolio}">Ver o portfólio</a></p></div>
<ol><li>Copie este endereço:<code id="e">o endereço desta página</code><button id="b">Copiar</button></li><li>No Claude, abra os conectores, escolha adicionar um conector personalizado e cole.</li><li>Pergunte: “O que o Robert já fez para o comércio?”</li></ol>
</main><script>const e=document.getElementById('e'),b=document.getElementById('b');e.textContent=location.origin+location.pathname;b.onclick=async()=>{try{await navigator.clipboard.writeText(e.textContent);b.textContent='Copiado'}catch{getSelection().selectAllChildren(e);b.textContent='Selecionado, agora copie'}}</script>
</body></html>`;
