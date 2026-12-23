{
// Real results from the Store Finder test runs of 23 December 2026.
const stores = [
 {domain:'deathwishcoffee.com',platform:'shopify',name:'Death Wish Coffee',place:'Round Lake, US',currency:'USD',products:146,price:20,newest:'2026-12-22',theme:'Dawn',apps:['Gorgias','Klaviyo','Meta Pixel','Rebuy','Smile.io'],wall:'#2742d9',cloth:'#c4183c',top:20,goods:'mug'},
 {domain:'allbirds.com',platform:'shopify',name:'Allbirds',place:'Beverly Hills, US',currency:'USD',products:328,price:50,newest:'2026-12-22',theme:'allbirds-theme',apps:['Attentive','Google Tag Manager','Meta Pixel','Triple Whale'],wall:'#f7f0e6',cloth:'#2a1236',top:58,goods:'shoe'},
 {domain:'shop.penguin.co.uk',platform:'shopify',name:'Penguin Shop',place:'London, GB',currency:'GBP',products:512,price:20,newest:'2026-12-18',theme:'Penguin Random House',apps:['Meta Pixel'],wall:'#ffd24a',cloth:'#d9480f',top:0,goods:'books'},
 {domain:'funkyfidgetsshop.co.uk',platform:'shopify',name:'FunkyFidgetsShop',place:'Darlington, GB',currency:'GBP',products:396,price:8,newest:'2026-12-22',theme:'Studio',apps:['Meta Pixel'],wall:'#8b3fc4',cloth:'#0b8a8f',top:44,goods:'fidget'},
 {domain:'sahomashop.com',platform:'woocommerce',name:'Sahomashop',place:null,currency:'EUR',products:1818,price:37,newest:'2026-12-20',theme:'amely',apps:['Google Tag Manager','Klaviyo','Trustpilot'],wall:'#ffc2d4',cloth:'#a3195b',top:14,goods:'jumper'},
 {domain:'alfawesternwear.com',platform:'woocommerce',name:'Alfa Western Wear',place:null,currency:'USD',products:1542,price:49.99,newest:'2026-12-23',theme:'aww',apps:['Meta Pixel'],wall:'#b4552d',cloth:'#2742d9',top:50,goods:'hat'},
 {domain:'souqeshop.ro',platform:'woocommerce',name:'Souqeshop',place:'RO',currency:'RON',products:1598,price:45.08,newest:'2026-12-22',theme:'besa',apps:['Google Tag Manager','Meta Pixel','TikTok Pixel'],wall:'#19a7b0',cloth:'#2a1236',top:6,goods:'lamp'},
 {domain:'iznikfashions.com',platform:'shopify',name:'Iznik',place:'Lahore, PK',currency:'PKR',products:271,price:11990,newest:'2026-12-21',theme:'Dawn',apps:['Judge.me','Meta Pixel'],wall:'#fff',cloth:'#2742d9',top:36,goods:'dress'},
];
// Each drawing sits on the window sill at y=0 and is centred on x=0.
const goods = {
 mug:'<path d="M14-28h9a8 8 0 0 1 0 18h-9" fill="none" stroke="#2a1236" stroke-width="5"/><path d="M-20-36h36v28a8 8 0 0 1-8 8h-20a8 8 0 0 1-8-8z" fill="#2a1236"/><path d="M-20-36h9V0h-1a8 8 0 0 1-8-8z" fill="#5b3a6b"/><path d="M-8-42q-5-6 0-11t0-10M6-42q-5-6 0-11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
 shoe:'<path d="M-32-8v-24q8 6 16 0l20 15q8 4 22 5 7 1 7 8z" fill="#d9480f"/><path d="M-32-8v-24q4 3 8 3v21z" fill="#a93408"/><path d="M-33-8h67q0 8-6 8h-55q-6 0-6-8z" fill="#fff"/><path d="M-10-26l-6 5M-3-21l-6 5M4-16l-6 5" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>',
 books:'<path d="M-30-46h13V0h-13z" fill="#d9480f"/><path d="M-16-38h10V0h-10z" fill="#2742d9"/><path d="M-5-50h12V0H-5z" fill="#0b8a8f"/><path d="M11-43l11-3L33-1 22 1z" fill="#8b3fc4"/><path d="M-30-37h13v5h-13zM-5-41H7v4H-5z" fill="#fff"/>',
 fidget:'<g transform="translate(0 -27)"><circle cy="-15" r="12" fill="#c4183c"/><circle cx="-14" cy="9" r="12" fill="#2742d9"/><circle cx="14" cy="9" r="12" fill="#ffd24a"/><circle r="9" fill="#2a1236"/><g fill="#fff"><circle cy="-16" r="5"/><circle cx="-15" cy="10" r="5"/><circle cx="15" cy="10" r="5"/><circle r="3"/></g></g><path d="M-14 0q14-8 28 0z" fill="#2a1236"/>',
 jumper:'<path d="M-13-50q13 9 26 0l19 13-7 17-9-4V-2h-32v-22l-9 4-7-17z" fill="#a3195b"/><path d="M-16-30h32v5h-32zM-16-17h32v5h-32z" fill="#ffc2d4"/><path d="M-13-50q13 9 26 0l3 4q-16 11-32 0z" fill="#74103f"/>',
 hat:'<path d="M-17-14q-2-26 7-27 5 0 10 5 5-5 10-5 9 1 7 27z" fill="#8a4a1c"/><path d="M-17-19h34v7h-34z" fill="#2a1236"/><path d="M-36-19q8 8 19 8h34q11 0 19-8-2 19-20 19h-32q-18 0-20-19z" fill="#b8692f"/>',
 lamp:'<path d="M-3-26h6v22h-6z" fill="#2a1236"/><path d="M-13-52h26l12 27h-50z" fill="#ffd24a"/><path d="M-13-52h8l-7 27h-13z" fill="#e0a800"/><path d="M-16 0q0-6 16-6t16 6z" fill="#2a1236"/>',
 dress:'<path d="M-10-54l4 5q6 4 12 0l4-5 5 3-4 17 14 33q-25 6-50 0l14-33-4-17z" fill="#2742d9"/><path d="M-22-10q22 6 44 0l3 9q-25 6-50 0z" fill="#19a7b0"/><path d="M-11-34h22v4h-22z" fill="#fff"/>',
};
const $ = id => document.getElementById(id), street = $('street');
const light = c => ['#f7f0e6','#ffd24a','#ffc2d4','#fff'].includes(c);

street.innerHTML = stores.map((s, i) => {
 const t = s.top, frame = light(s.wall) ? '#2a1236' : '#fff';
 const windows = [28, 62, 96].map(x => `<path d="M${x} ${t+26}h22v${64-t/2.6}h-22z" fill="#2a1236"/><path d="M${x+3} ${t+29}h16v${26-t/5}h-16z" fill="#ffe9a8"/>`).join('');
 const stripes = [0,1,2,3,4,5,6].map(n => `<path d="M${10+n*18} 128h18l${(n-3)*1.4+1} 26a9 9 0 0 1-19 0z" fill="${n%2 ? '#fff' : s.cloth}"/>`).join('');
 return `<button class="shop" type="button" data-i="${i}" aria-pressed="false" aria-label="${s.name}, ${s.domain}"><svg viewBox="0 0 146 262" aria-hidden="true">
 <path d="M4 ${t+8}h138v240H4z" fill="${s.wall}"/><path d="M126 ${t+8}h16v240h-16z" fill="#2a1236" opacity=".13"/><path d="M0 ${t}h146v11H0z" fill="${s.cloth}"/>${windows}
 <path d="M8 103h130v25H8z" fill="${s.cloth}"/><text x="73" y="120">${s.name}</text>
 <path d="M14 140h76v96H14z" fill="${frame}"/><path d="M19 145h66v86H19z" fill="#c9f0f2"/><path d="M19 145h30L19 200z" fill="#fff" opacity=".5"/>
 <g transform="translate(52 231)">${goods[s.goods]}</g>
 <path d="M98 140h34v108H98z" fill="${s.cloth}"/><path d="M103 146h24v58h-24z" fill="#c9f0f2"/><circle cx="104" cy="216" r="3" fill="#fff"/>
 <svg x="14" y="140" width="118" height="108" viewBox="14 140 118 108"><g class="shutter"><path d="M14 140h118v108H14z" fill="#8f8796"/>${[...Array(12)].map((_, n) => `<path d="M14 ${147+n*9}h118v2H14z" fill="#6d6475"/>`).join('')}</g></svg>
 ${stripes}<path class="step" d="M0 248h146v14H0z" fill="#6b4a7a"/></svg></button>`;
}).join('');
const shops = [...street.children];

function show(i) {
 const s = stores[i];
 shops.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
 const day = new Date(s.newest + 'T12:00:00Z').toLocaleDateString('en-GB', {day:'numeric', month:'long', year:'numeric', timeZone:'UTC'});
 const rows = [['Store', s.domain], ['Platform', s.platform === 'shopify' ? 'Shopify' : 'WooCommerce'], ['Location', s.place || 'Not published'], ['Products', s.products.toLocaleString('en-US')],
  ['Median price', s.price.toLocaleString('en-US', {minimumFractionDigits: s.price % 1 ? 2 : 0}) + ' ' + s.currency], ['Newest product', day], ['Theme', s.theme], ['Apps', s.apps.join(', ')]];
 $('record').replaceChildren(...rows.map(([k, v]) => {
  const d = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd');
  a.textContent = k; b.textContent = v; d.append(a, b); return d;
 }));
}
function filter() {
 const p = $('platform').value, a = $('app').value, n = +$('size').value;
 const ok = stores.map(s => (!p || s.platform === p) && (!a || s.apps.includes(a)) && s.products >= n);
 shops.forEach((b, i) => b.classList.toggle('shut', !ok[i]));
 const total = ok.filter(Boolean).length;
 $('count').textContent = total ? `${total} of ${stores.length} stores match.` : 'None of these eight match.';
 const now = shops.findIndex(b => b.getAttribute('aria-pressed') === 'true');
 if (total && !ok[now]) { const i = ok.indexOf(true); show(i); street.scrollLeft = shops[i].offsetLeft - street.offsetLeft - 16; }
}
street.addEventListener('click', e => { const b = e.target.closest('.shop'); if (b) show(+b.dataset.i); });
$('filters').addEventListener('change', filter);
$('filters').addEventListener('submit', e => e.preventDefault());
document.querySelectorAll('article button').forEach(b => b.addEventListener('click', async () => {
 const code = b.parentElement.querySelector('code');
 try { await navigator.clipboard.writeText(code.textContent); b.textContent = 'Copied'; }
 catch { getSelection().selectAllChildren(code); b.textContent = 'Selected, press Ctrl+C'; }
 setTimeout(() => b.textContent = 'Copy', 2500);
}));
show(0); filter();
}
