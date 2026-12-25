(() => {
  const K = window.KIT, $ = i => document.getElementById(i), raiz = document.documentElement;
  const telas = [...document.querySelectorAll('.tela')], canvas = $('cena'), ULT = telas.length - 1;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reais = v => 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d),)/g, '.').replace(',00', '');
  const tem = typeof K.preco === 'number' && K.preco > 0;
  const guardar = { ler(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, por(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

  // De onde a pessoa veio: ?o=folha está no QR code da folha A4.
  const origem = /[?&]o=folha\b/.test(location.search) ? 'folha' : '';

  const $$ = q => [...document.querySelectorAll(q)], por = (q, t) => { const e = document.querySelector(q); if (e) e.textContent = t; };
  $$('[data-pessoas]').forEach(e => e.textContent = K.pessoas);
  por('[data-sobre]', !K.aberto ? (K.aviso || 'Kits esgotados') : tem ? 'O kit completo' : 'O preço sai em breve');
  por('[data-cada]', tem ? `Dá ${reais(K.preco / K.pessoas)} por pessoa` : `Serve ${K.pessoas} pessoas`);
  const TX = K.entrega || [], LIMITE = TX.length ? TX[TX.length - 1][0] : 0, faixa = TX.length ? `${reais(TX[0][1])} a ${reais(TX[TX.length - 1][1])}` : '';
  por('[data-taxas]', faixa ? `Entrega de ${faixa}.` : '');
  por('[data-barra]', !K.aberto ? '' : tem ? reais(K.preco) : `${K.pessoas} pessoas`);
  if (!K.aberto) { $('pedir').disabled = true; $('pedir').firstChild.textContent = K.aviso || 'Kits esgotados'; }
  const slots = $$('.slot'), gigas = $$('.giga');
  gigas[ULT].firstChild.textContent = tem ? reais(K.preco) : '31/12';

  // ---------- posição na vitrine ----------
  const CEU = ['#1f6fb5', '#1b6bb8', '#1a68b8', '#2269b4', '#2f69aa', '#3f5c9c', '#2a2358', '#101a48', '#040a24'], tema = document.querySelector('meta[name=theme-color]');
  let cena = null, aberto = false, atual = -1;
  const pos = () => Math.min(ULT, Math.max(0, scrollY / telas[0].offsetHeight));
  const suave = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
  const pintar = () => {
    if (aberto) return;
    const p = pos(), n = Math.round(p);
    slots.forEach((s, i) => { const d = p - i, o = suave((.5 - Math.abs(d)) / .32); s.style.opacity = o; s.style.visibility = o ? 'visible' : 'hidden'; s.style.setProperty('--d', (-d * 40).toFixed(1) + 'px'); });
    if (n !== atual) { atual = n; tema.content = CEU[n]; document.body.style.backgroundColor = CEU[n]; foto(n); }
    if (cena) { cena.ir(p); vidrosDaTela(p); }
  };
  // O cartão de vidro some e volta junto com o texto.
  const vidrosDaTela = p => { vidros(); cena.forca(suave((.5 - Math.abs(p - Math.round(p))) / .32)); };
  let marcado = false;
  addEventListener('scroll', () => { if (!marcado) { marcado = true; requestAnimationFrame(() => { marcado = false; pintar(); }); } }, { passive: true });

  // ---------- medidas: o vidro é desenhado no 3D exatamente atrás de cada caixa da página ----------
  const caixa = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const solto = e => ({ x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight });
  const retGiga = () => solto(gigas[0]);
  // A comida cobre a parte de baixo das letras e entra um pouco atrás do cartão de vidro.
  const areas = () => slots.map((s, i) => { const g = solto(s.querySelector('.giga')), c = solto(s.querySelector('.aviso')), mesa = i === 0 || i === ULT, y = g.y + g.h * (mesa ? 1.03 : .55), w = Math.min(innerWidth, 620); return { x: (innerWidth - w) / 2, y, w, h: c.y + (mesa ? -2 : c.h * .3) - y }; });
  const areaPedido = () => { const p = caixa($('palco')), a = { x: (innerWidth - Math.min(innerWidth, 560)) / 2, y: p.y, w: Math.min(innerWidth, 560), h: Math.max(1, p.h + 14) }; return telas.map(() => a); };
  const ESCURO = [.03, .07, .12, .46], FOLHA = [.02, .05, .12, .6];
  const vidros = () => {
    if (!cena) return;
    if (aberto) { const f = caixa($('folha')); cena.vidros([{ ...f, raio: 34, cor: FOLHA, lod: 4 }, { ...caixa($('volta')), raio: 30, cor: ESCURO, lod: 2.4 }]); return; }
    const c = solto(slots[Math.max(0, atual)].querySelector('.aviso')); cena.vidros([{ ...c, raio: 28, cor: ESCURO, lod: 3.2 }]);
  };
  const ajustar = () => { const a = aberto ? areaPedido() : areas(); if (cena) { cena.areas(a); cena.lugarLetras(retGiga()); if (!aberto) cena.ir(pos()); vidros(); } else posFotos(a); gigaCss(); };
  // Sem 3D, as letras gigantes são texto comum esticado para a mesma caixa.
  const gigaCss = () => gigas.forEach(g => { const s = g.firstChild; s.style.transform = 'none'; const w = s.offsetWidth, h = s.offsetHeight * .7; if (!w) return; let x = g.offsetWidth / w, y = g.offsetHeight / h; x = Math.min(x, y * .95); y = Math.min(y, x * 2.3); s.style.transform = `translate(-50%,-50%) scale(${x},${y})`; });
  let esp, larg = innerWidth; addEventListener('resize', () => { clearTimeout(esp); esp = setTimeout(() => { if (cena && Math.abs(innerWidth - larg) > 40) letras(); larg = innerWidth; ajustar(); pintar(); }, 120); });
  const letras = () => cena.letras(gigas.map(g => g.textContent), 'Giga', retGiga());

  // ---------- fotos: aparecem antes do 3D e ficam no lugar dele em celular sem suporte ----------
  const fotos = {}; let semCena = false;
  const foto = n => {
    if (cena) return;
    $('fundo').dataset.hora = n < 5 ? 'dia' : n < 7 ? 'tarde' : 'noite';
    const k = n === ULT ? 0 : n;
    if (!fotos[k] && (k === 0 || semCena)) { const im = new Image(); im.alt = ''; im.src = `img/p${k}.webp`; $('fotos').append(im); fotos[k] = im; posFotos(aberto ? areaPedido() : areas()); }
    Object.keys(fotos).forEach(q => fotos[q].classList.toggle('on', +q === k));
  };
  const posFotos = a => Object.keys(fotos).forEach(q => { const r = { ...a[q] }, s = fotos[q].style, d = aberto || +q === 0 ? 0 : retGiga().h * .4; r.y += d; r.h -= d; s.left = r.x + 'px'; s.top = r.y + 'px'; s.width = r.w + 'px'; s.height = r.h + 'px'; });

  const ligar3D = () => {
    let ok = false; try { ok = !!document.createElement('canvas').getContext('webgl2'); } catch (e) {}
    const eco = navigator.connection && navigator.connection.saveData;
    if (!ok || eco) { semCena = true; foto(Math.max(0, atual)); return; }
    const s = document.createElement('script'); s.src = 'cena.min.js?v=5';
    const falha = () => { cena = null; semCena = true; document.body.classList.remove('com3d'); $('fotos').hidden = false; foto(Math.max(0, atual)); };
    s.onerror = falha;
    s.onload = async () => {
      try {
        const c = window.Cena3D.criar(canvas, { parado: calmo }); await c.montar();
        if (document.fonts) await document.fonts.load('800 100px Giga', '31/12 kg').catch(() => {});
        cena = c; ajustar(); letras(); c.mostrarLetras(!aberto); c.ir(aberto ? ULT : pos()); vidros(); c.ligar(); document.body.classList.add('com3d'); $('fotos').hidden = true;
        canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); c.desligar(); falha(); });
        document.addEventListener('visibilitychange', () => { if (cena) document.hidden ? c.desligar() : c.ligar(); });
      } catch (e) { console.error(e); falha(); }
    };
    document.body.append(s);
  };

  // Arrastar para o lado gira a peça. Para cima e para baixo continua rolando a tela.
  let px = null; 
  $('vitrine').addEventListener('pointerdown', e => px = e.clientX);
  addEventListener('pointermove', e => { if (px === null || !cena) return; cena.girar((e.clientX - px) * .011); px = e.clientX; });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => px = null));

  // ---------- pedido: uma pergunta por tela ----------
  const P = Object.assign({ q: 1, nome: '', rua: '', compl: '', bairro: '', ponto: null, hora: '' }, guardar.ler('churrasco-pedido'));
  P.q = Math.min(K.maximo, Math.max(1, P.q | 0));
  const PASSOS = ['q', 'nome', 'rua', 'bairro', ...(K.mapa ? ['mapa'] : []), 'hora', 'fim', 'foi'], FIM = PASSOS.indexOf('fim'); let passo = 0;
  const kits = () => P.q === 1 ? '1 kit' : P.q + ' kits', gente = () => P.q * K.pessoas + ' pessoas';
  const temPonto = () => !!K.mapa && Array.isArray(P.ponto) && P.ponto.length === 2;
  // Distância estimada: linha reta entre os dois pontos, aumentada porque ninguém anda em linha reta.
  const km = p => { if (!K.origem || !p) return null; const r = Math.PI / 180, [a, b] = K.origem, s = Math.sin((p[0] - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(p[0] * r) * Math.sin((p[1] - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(s)) * (K.voltas || 1); };
  const taxaDe = d => { const f = d === null ? null : TX.find(t => d <= t[0]); return f ? f[1] : null; };
  const diz = d => 'cerca de ' + (d < .975 ? Math.max(50, Math.round(d * 20) * 50) + ' m' : d.toFixed(1).replace('.', ',') + ' km');
  const entrega = () => { const d = temPonto() ? km(P.ponto) : null, v = taxaDe(d); return { v, txt: v === null ? 'a confirmar' + (faixa ? `, de ${faixa}` : '') : `${reais(v)} (${diz(d)})` }; };
  const valorKits = () => tem ? reais(K.preco * P.q) : 'a confirmar';
  const total = () => { const e = entrega(); return !tem ? 'a confirmar' : e.v === null ? `${reais(K.preco * P.q)} + entrega` : reais(K.preco * P.q + e.v); };
  const endereco = () => P.rua + (P.compl ? ', ' + P.compl : '');
  const mensagem = () => [
    'Oi! Quero o *Churrasco da Virada* 🔥', '',
    `*Pedido:* ${kits()} (${gente()})`, `*Nome:* ${P.nome}`, `*Endereço:* ${endereco()}`, `*Bairro:* ${P.bairro}`, ...(temPonto() ? [`*Ponto no mapa:* https://www.google.com/maps?q=${P.ponto.join(',')}`] : []), `*Melhor horário em 31/12:* ${P.hora}`,
    `*${P.q > 1 ? 'Kits' : 'Kit'}:* ${valorKits()}`, `*Entrega:* ${entrega().txt}`, `*Total:* ${total()}`, '', 'Sei que nada vai pronto: recebo os ingredientes e preparo em casa.', ...(origem ? ['', 'Vi na folha com QR code.'] : []),
  ].join('\n');
  const link = () => `https://wa.me/${K.whatsapp}?text=${encodeURIComponent(mensagem())}`;
  const entrada = (id, rot, ac, dica) => `<label for="c-${id}">${rot}</label><input type="text" id="c-${id}" name="${id}" autocomplete="${ac}" autocapitalize="words" enterkeyhint="next" maxlength="90" placeholder="${dica}">`;
  const campo = (id, rot, ac, dica, mais = '') => entrada(id, rot, ac, dica) + mais + `<p class="erro" id="erro" role="alert"></p><button class="vai">Continuar</button>`;
  const T = {
    q: () => `<h2 id="pergunta" tabindex="-1">Quantos kits?</h2><div class="conta"><button type="button" data-m="-1" aria-label="Menos um kit">−</button><output aria-live="polite" id="nq"></output><button type="button" data-m="1" aria-label="Mais um kit">+</button></div><p class="cru">Vão os ingredientes, nada pronto. Você tempera, corta e assa.</p><button class="vai">Continuar</button>`,
    nome: () => `<h2 id="pergunta" tabindex="-1">Qual é o seu nome?</h2>` + campo('nome', 'Nome', 'name', 'Como te chamam'),
    rua: () => `<h2 id="pergunta" tabindex="-1">Onde você mora?</h2>` + campo('rua', 'Rua e número', 'address-line1', 'Rua e número da casa', entrada('compl', 'Complemento, se tiver', 'address-line2', 'Apartamento, bloco, casa dos fundos')),
    bairro: () => `<h2 id="pergunta" tabindex="-1">Qual é o bairro?</h2>` + campo('bairro', 'Bairro', 'address-level3', 'Nome do bairro'),
    mapa: () => `<h2 id="pergunta" tabindex="-1">Marque sua casa</h2><div id="caixamapa"><div id="mapa"></div><svg id="pino" viewBox="0 0 40 52" width="40" height="52" aria-hidden="true"><path d="M20 1C9.5 1 1.5 9 1.5 19.3 1.5 32 20 51 20 51s18.5-19 18.5-31.700C38.5 9 30.5 1 20 1z" fill="#e6321f" stroke="#fff" stroke-width="2.5"/><circle cx="20" cy="19" r="7" fill="#fff"/></svg></div><p id="dica" role="status"></p><button type="button" class="meio" id="gps">Usar onde estou agora</button><button class="vai" id="okmapa">Minha casa é aqui</button><button type="button" class="leve" id="pular">Pular o mapa</button>`,
    hora: () => `<h2 id="pergunta" tabindex="-1">Melhor horário no dia 31?</h2><div class="op">${['De manhã', 'No começo da tarde', 'Qualquer horário'].map(h => `<button type="button" data-h="${h}" aria-pressed="${P.hora === h}">${h}</button>`).join('')}</div>`,
    fim: () => `<h2 id="pergunta" tabindex="-1">Confere o pedido</h2><dl>${[['Kit', `${kits()}, ${gente()}`], ['Nome', P.nome], ['Endereço', ''], ['Horário', ''], ['Valor', ''], ['Entrega', ''], ['Total', '']].map(([a]) => `<div><dt>${a}</dt><dd></dd></div>`).join('')}</dl><p>Nada vai pronto: você prepara em casa. O pedido e a entrega só valem depois que eu confirmar no WhatsApp.</p><a class="vai zap" id="zap" target="_blank" rel="noopener">Enviar no WhatsApp</a>`,
    foi: () => `<h2 id="pergunta" tabindex="-1">Falta tocar em enviar</h2><p>Seu pedido está escrito no WhatsApp. Toque em enviar lá para ele chegar.</p><a class="vai zap" id="zap" target="_blank" rel="noopener">Abrir o WhatsApp de novo</a><button type="button" class="leve" id="copiar">Copiar o pedido</button>`,
  };
  const conta = () => { $('nq').innerHTML = `<b>${P.q}</b>serve ${gente()}${tem ? `<br>${reais(K.preco * P.q)}` : ''}`; document.querySelectorAll('[data-m]').forEach(b => b.disabled = +b.dataset.m < 0 ? P.q <= 1 : P.q >= K.maximo); };
  const desenhar = foco => {
    const n = PASSOS[passo], f = $('folha'); f.innerHTML = T[n](); f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; f.scrollTop = 0;
    $('trilho').innerHTML = PASSOS.slice(0, FIM + 1).map((_, i) => `<i class="${i <= passo ? 'f' : ''}"></i>`).join('');
    if (n === 'q') conta();
    const c = $('c-' + n); if (c) c.value = P[n]; if ($('c-compl')) $('c-compl').value = P.compl;
    if (n === 'fim') { const d = f.querySelectorAll('dd'); [`${kits()}, ${gente()}`, P.nome, `${endereco()}, ${P.bairro}`, P.hora, tem ? valorKits() : 'Preço sai em breve', entrega().txt, total()].forEach((t, i) => d[i].textContent = t); }
    if ($('zap')) $('zap').href = link();
    if (n === 'mapa') abrirMapa(); else fecharMapa();
    ajustar(); if (cena) { cena.ir(ULT); cena.forca(1); }
    if (foco) (c || $('pergunta')).focus({ preventScroll: true });
  };
  // ---------- mapa: o pino fica parado no meio e a pessoa arrasta o mapa por baixo ----------
  let mapa = null, pedeLeaflet = null, vez = 0;
  const PERTO = 17, dica = t => { if ($('dica')) $('dica').textContent = t; };
  const leaflet = () => pedeLeaflet || (pedeLeaflet = new Promise((ok, nao) => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'leaflet.css';
    const s = document.createElement('script'); s.src = 'leaflet.js'; s.onload = () => ok(window.L); s.onerror = () => { pedeLeaflet = null; s.remove(); nao(new Error('mapa')); };
    l.onload = () => document.body.append(s); l.onerror = s.onerror; document.head.append(l);
  }));
  const fecharMapa = () => { vez++; if (mapa) { mapa.remove(); mapa = null; } };
  const perto = () => {
    if (!mapa) return; const c = mapa.getCenter().wrap(), d = km([c.lat, c.lng]), longe = d !== null && LIMITE && d > LIMITE, ok = mapa.getZoom() >= PERTO;
    $('okmapa').disabled = !ok || longe;
    dica(!ok ? 'Aproxime o mapa até ver a sua rua, ou use o botão abaixo.' : longe ? `Aqui fica a ${diz(d)}. Por enquanto entrego até ${LIMITE} km. Se o pino não está na sua casa, arraste o mapa.`
      : 'Deixe o pino em cima da sua casa.' + (d === null ? '' : ` Fica a ${diz(d)}: entrega de ${reais(taxaDe(d))}.`));
  };
  const abrirMapa = async () => {
    fecharMapa(); const eu = vez; $('okmapa').disabled = true; dica('Abrindo o mapa...');
    try {
      const L = await leaflet(); if (eu !== vez) return;
      const c = temPonto() ? [...P.ponto, 18] : K.centro;
      mapa = L.map('mapa', { zoomControl: false, attributionControl: true, maxZoom: 19, minZoom: 4 }).setView([c[0], c[1]], c[2]);
      mapa.attributionControl.setPrefix(false);
      L.control.zoom({ position: 'topright', zoomInTitle: 'Aproximar', zoomOutTitle: 'Afastar' }).addTo(mapa);
      let ruins = 0, boas = 0;
      L.tileLayer(K.mapa, { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' })
        .on('tileload', () => boas++).on('tileerror', () => { if (++ruins > 3 && !boas) { $('okmapa').disabled = true; dica('O mapa não carregou. Você pode pular esta parte.'); } }).addTo(mapa);
      mapa.on('moveend zoomend', () => { if (boas || ruins < 4) perto(); }); perto(); setTimeout(() => mapa && mapa.invalidateSize(), 350);
    } catch (e) { if (eu === vez) dica('O mapa não carregou. Você pode pular esta parte.'); }
  };
  const usarGps = b => {
    if (!mapa) return; if (!navigator.geolocation) { dica('Este navegador não mostra sua localização. Arraste o mapa até a sua casa.'); return; }
    const eu = vez; b.disabled = true; dica('Procurando você...');
    navigator.geolocation.getCurrentPosition(p => { if (eu !== vez) return; b.disabled = false; mapa.setView([p.coords.latitude, p.coords.longitude], 18, { animate: false }); perto(); },
      e => { if (eu !== vez) return; b.disabled = false; dica(e.code === 1 ? 'A localização está bloqueada. Arraste e aproxime o mapa até a sua casa.' : 'Não consegui achar você. Arraste e aproxime o mapa até a sua casa.'); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
  };

  // Cada pergunta entra no histórico, então o gesto de voltar do celular volta uma pergunta.
  const irPara = n => { passo = n; try { history.pushState({ passo: n }, ''); } catch (e) {} desenhar(true); };
  let guarda = 0;
  const abrir = () => { guarda = scrollY; aberto = true; $('frente').hidden = true; if (cena) cena.mostrarLetras(false); $('pedido').hidden = false; document.body.style.overflow = 'hidden'; raiz.style.scrollSnapType = 'none'; tema.content = CEU[ULT]; document.body.style.backgroundColor = CEU[ULT]; foto(ULT); };
  const fechar = () => { fecharMapa(); aberto = false; $('frente').hidden = false; if (cena) cena.mostrarLetras(true); $('pedido').hidden = true; document.body.style.overflow = ''; scrollTo(0, guarda); raiz.style.scrollSnapType = ''; atual = -1; ajustar(); pintar(); $('pedir').focus({ preventScroll: true }); };
  $('pedir').onclick = () => { abrir(); irPara(0); };
  $('volta').onclick = () => { if (history.state && 'passo' in history.state) history.back(); else if (passo) { passo--; desenhar(true); } else fechar(); };
  addEventListener('popstate', e => { const s = e.state; if (K.aberto && s && 'passo' in s) { if (!aberto) abrir(); passo = s.passo; desenhar(true); } else if (aberto) fechar(); });
  $('folha').addEventListener('submit', e => {
    e.preventDefault(); const n = PASSOS[passo], c = $('c-' + n);
    if (n === 'mapa') { if (!mapa || $('okmapa').disabled) return; const q = mapa.getCenter().wrap(); P.ponto = [+q.lat.toFixed(6), +q.lng.toFixed(6)]; guardar.por('churrasco-pedido', P); }
    if (c) { const t = c.value.trim().replace(/\s+/g, ' '); if (t.length < 2 || (n === 'rua' && !/\d|s\/?n/i.test(t))) { $('erro').textContent = { rua: 'Escreva a rua e o número da casa.', bairro: 'Escreva o bairro.', nome: 'Escreva o seu nome.' }[n]; c.setAttribute('aria-invalid', 'true'); c.focus(); return; } P[n] = t; if (n === 'rua') P.compl = $('c-compl').value.trim().replace(/\s+/g, ' '); guardar.por('churrasco-pedido', P); }
    if (passo < FIM) irPara(passo + 1);
  });
  $('folha').addEventListener('click', e => {
    const b = e.target.closest('button,a'); if (!b) return;
    if (b.dataset.m) { P.q = Math.min(K.maximo, Math.max(1, P.q + +b.dataset.m)); guardar.por('churrasco-pedido', P); conta(); if (cena) cena.girar(.12 * b.dataset.m); }
    else if (b.dataset.h) { P.hora = b.dataset.h; guardar.por('churrasco-pedido', P); irPara(passo + 1); }
    else if (b.id === 'gps') usarGps(b);
    else if (b.id === 'pular') { P.ponto = null; guardar.por('churrasco-pedido', P); irPara(passo + 1); }
    else if (b.id === 'zap' && PASSOS[passo] === 'fim') setTimeout(() => irPara(FIM + 1), 700);
    else if (b.id === 'copiar') { const ok = () => b.textContent = 'Pedido copiado'; const velho = () => { const t = document.createElement('textarea'); t.value = mensagem(); t.style.position = 'fixed'; t.style.opacity = 0; document.body.append(t); t.select(); t.setSelectionRange(0, 9999); let r = false; try { r = document.execCommand('copy'); } catch (x) {} t.remove(); b.textContent = r ? 'Pedido copiado' : 'Não consegui copiar'; }; navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(mensagem()).then(ok, velho) : velho(); }
  });
  // Teclado do iPhone cobre a parte de baixo: o pedido encolhe para o campo ficar à vista.
  if (window.visualViewport) { const vv = visualViewport, t = () => { if (!aberto) return; const tecl = innerHeight - vv.height > 120, p = $('pedido'); p.style.height = tecl ? vv.height + 'px' : ''; p.style.transform = tecl ? `translateY(${vv.offsetTop}px)` : ''; ajustar(); }; vv.addEventListener('resize', t); vv.addEventListener('scroll', t); }

  if (history.state && 'passo' in history.state) { try { history.replaceState(null, ''); } catch (e) {} }
  pintar(); ajustar();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { ajustar(); pintar(); });
  requestAnimationFrame(() => setTimeout(ligar3D, 30));
  window.__v = { get cena() { return cena; } };
})();
