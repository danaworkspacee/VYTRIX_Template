(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- icons ---------- */
const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  'arrow-right': '<path d="M5 12h14M13 5l7 7-7 7"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  flask: '<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8M16 13H8M16 17H8"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 7L2 7"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  dumbbell: '<path d="M14.4 14.4 9.6 9.6"/><path d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z"/><path d="m21.5 21.5-1.4-1.4"/><path d="M3.9 3.9 2.5 2.5"/><path d="M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z"/>'
};
const ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const I = n => `<span data-ico="${n}"></span>`;
const hydrate = (r = document) => $$('[data-ico]:empty', r).forEach(e => { e.innerHTML = ico(e.dataset.ico); });
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- data ---------- */
const P = window.VYTRIX_PRODUCTS;
const by = Object.fromEntries(P.map(p => [p.handle, p]));
const IMG = f => '../assets/' + f;
const money = n => '$' + n.toFixed(2);
const minP = p => Math.min(...p.variants.map(v => v.p));
const ranged = p => new Set(p.variants.map(v => v.p)).size > 1;
const priceHTML = p => ranged(p) ? `<small>From</small>${money(minP(p))}` : money(minP(p));
const optVals = (p, n) => (p.options.find(o => o.name === n) || { values: [] }).values;
const CATS = ['Protein', 'Performance', 'Pre-workout'];
const variantFor = (p, sel) => p.variants.find(v => v.o.every((x, i) => x === sel[i])) || p.variants[0];

/* ---------- cart ---------- */
const CART_KEY = 'vytrix-preview-cart';
let cart = [];
try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { cart = []; }
cart = cart.filter(l => by[l.h]);
const saveCart = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* storage unavailable */ } };
const lineKey = l => l.h + '|' + l.o.join('|');
const linePrice = l => variantFor(by[l.h], l.o).p;
const subtotal = () => cart.reduce((s, l) => s + linePrice(l) * l.q, 0);
const count = () => cart.reduce((s, l) => s + l.q, 0);

function addToCart(h, o, q) {
  const k = h + '|' + o.join('|');
  const ex = cart.find(l => lineKey(l) === k);
  if (ex) ex.q = Math.min(ex.q + q, 99); else cart.push({ h, o: [...o], q });
  saveCart(); renderCart(true);
}

function cartLines(k) {
  return cart.map(l => {
    const p = by[l.h], key = esc(lineKey(l));
    return `<div class="cline">
      <a href="#/product/${p.handle}" data-act="close-all"><img src="${IMG(p.images[0])}" alt="${esc(p.title)}" width="72" height="72"></a>
      <div><h4>${esc(p.title)}</h4>${l.o.length ? `<small>${esc(l.o.join(' / '))}</small>` : ''}
        <div class="cline__row"><div class="qty" role="group" aria-label="Quantity">
          <button data-act="cart-dec" data-key="${key}" aria-label="Decrease quantity">${I('minus')}</button><span>${l.q}</span>
          <button data-act="cart-inc" data-key="${key}" aria-label="Increase quantity">${I('plus')}</button></div>
          <button class="cline__rm" data-act="cart-rm" data-key="${key}">Remove</button></div></div>
      <div class="cline__price">${money(linePrice(l) * l.q)}</div></div>`;
  }).join('');
}

function renderCart(bump) {
  const n = count(), badge = $('#cartBadge');
  badge.hidden = !n; badge.textContent = n;
  if (bump && n) { badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump'); }
  const body = $('#cartBody'), foot = $('#cartFoot');
  if (!cart.length) {
    body.innerHTML = `<div class="empty">${I('bag')}<p>Your cart is empty.</p><a class="btn" href="#/shop" data-act="close-all">Shop all ${I('arrow-right')}</a></div>`;
    foot.innerHTML = '';
  } else {
    body.innerHTML = cartLines();
    foot.innerHTML = `<div class="cart__sub"><span>Subtotal</span><span>${money(subtotal())}</span></div>
      <p class="cart__note">Shipping and taxes are calculated at checkout.</p>
      <a class="btn btn--block" href="#/checkout" data-act="close-all">Proceed to checkout ${I('arrow-right')}</a>
      <a class="btn btn--ghost btn--block" href="#/cart" data-act="close-all">View cart</a>`;
  }
  hydrate($('#cartDrawer'));
  const pg = $('#cartPageInner');
  if (pg) { pg.innerHTML = cartPageInner(); hydrate(pg); }
}

/* ---------- components ---------- */
const card = (p, d = 0, rv = true) => `<a class="card${rv ? ' rv' : ''}" style="--d:${d}s" href="#/product/${p.handle}">
  <span class="card__media"><img src="${IMG(p.images[0])}" alt="${esc(p.title)}" loading="lazy" width="480" height="480">${p.images[1] ? `<img src="${IMG(p.images[1])}" alt="" loading="lazy" width="480" height="480">` : ''}<span class="card__bar">View product ${I('arrow-right')}</span></span>
  <span class="card__body"><h3>${esc(p.title)}</h3><span class="card__price">${priceHTML(p)}</span></span></a>`;

const crumbs = items => `<nav class="crumbs" aria-label="Breadcrumb">${items.map((x, i) => i < items.length - 1 ? `<a href="${x[1]}">${x[0]}</a><span>/</span>` : `<span aria-current="page">${x[0]}</span>`).join('')}</nav>`;

/* ---------- pages ---------- */
let heroTimer = null;
const FEATURED = ['vytrix-whey-protein', 'vytrix-creatine', 'vytrix-pre-workout'];

const blockBetter = (h1) => `<section class="banner banner--full banner--people">
    <div class="banner__img"><img src="${IMG('about.png')}" alt="" loading="lazy"></div>
    <div class="wrap banner__inner rv">
      ${h1 ? '<h1 class="h-display h-display--md">Built for<br>better humans</h1>' : '<h2 class="h-section h-section--lg">Built for<br>better humans</h2>'}
      <p>We're more than just a supplement brand. We're a community of people who refuse to settle.</p>
      <a class="btn btn--sm" href="${h1 ? '#/shop' : '#/about'}">${h1 ? 'Our products' : 'Our story'} ${I('arrow-right')}</a>
    </div>
  </section>`;
const blockMission = () => `<section class="mission">
    <div class="mission__img"><img src="${IMG('comunity.jpeg')}" alt="VYTRIX shaker bottle" loading="lazy"></div>
    <div class="mission__copy rv"><h2 class="h-section h-section--lg">The VYTRIX<br>mission</h2>
      <p>To empower individuals to achieve their highest potential through science-informed nutrition.</p></div>
  </section>`;
const blockValues = () => `<section class="values"><div class="wrap values__grid">${[['shield', 'Quality<br>first'], ['dumbbell', 'Built for<br>athletes'], ['zap', 'Innovation<br>driven'], ['chat', 'Healthier<br>community']].map((x, i) => `<div class="pillar rv" style="--d:${i * .08}s">${I(x[0])}<span>${x[1]}</span></div>`).join('')}</div></section>`;

function home() {
  const featured = FEATURED.map(h => by[h]);
  return { html: `
  <section class="hero">
    <div class="hero__media"><img src="${IMG('hero.jpeg')}" alt="" fetchpriority="high"><div class="hero__shade"></div></div>
    <div class="wrap hero__inner">
      <h1 class="h-display"><span class="ln"><span>Fuel your</span></span><span class="ln"><span>next level</span></span></h1>
      <p class="lede">Premium supplements for stronger performance, better focus, and a healthier you.</p>
      <div class="hero__cta"><a class="btn" href="#/shop">Shop now ${I('arrow-right')}</a></div>
    </div>
    <div class="trust"><div class="wrap trust__grid">
      <div class="trust__item">${I('zap')}<span>Performance-focused<br>formulas</span></div>
      <div class="trust__item">${I('doc')}<span>Clear product<br>information</span></div>
      <div class="trust__item">${I('lock')}<span>Secure Shopify<br>checkout</span></div>
      <div class="trust__item">${I('chat')}<span>Support when<br>you need it</span></div>
    </div></div>
  </section>

  <section class="section section--tint"><div class="wrap">
    <div class="sec-head rv"><div><h2 class="h-section">Featured products</h2><p>Built for performance.</p></div><a class="link-arrow" href="#/shop">View all ${I('arrow-right')}</a></div>
    <div class="grid grid--3">${featured.map((p, i) => card(p, i * .08)).join('')}</div>
  </div></section>

  <section class="banner banner--full banner--science">
    <div class="banner__img"><img src="${IMG('collections.jpeg')}" alt="" loading="lazy"></div>
    <div class="wrap banner__inner rv">
      <h2 class="h-section h-section--lg">Science-informed<br><span class="lime">performance</span></h2>
      <p>${CP.science}</p>
      <a class="btn btn--sm" href="#/science">Learn more ${I('arrow-right')}</a>
    </div>
    <div class="trust sci-stats"><div class="wrap">
      <h2 class="sci-stats__title">The VYTRIX difference</h2>
      <div class="diff">
        ${[['zap', 'Better<br>performance'], ['doc', 'Transparent<br>labeling'], ['flask', 'Science-<br>informed'], ['shield', 'Secure<br>checkout']].map((d, i) => `<div class="diff__item rv" style="--d:${i * .08}s">${I(d[0])}<h3>${d[1]}</h3></div>`).join('')}
      </div>
    </div></div>
  </section>

  ${blockBetter(false)}
  ${blockMission()}
  ${blockValues()}`, init() {} };
}

/* shop */
const S = { cat: new Set(), flavor: new Set(), price: new Set(), sort: 'featured', page: 1, q: '' };
const PRICES = { u30: ['Under $30', 0, 30], m40: ['$30 – $40', 30, 40], o40: ['$40 and up', 40, Infinity] };
const SORTS = { featured: 'Featured', 'price-asc': 'Price: low to high', 'price-desc': 'Price: high to low', 'name-asc': 'Name: A–Z' };
const PER = 6;
let lastPath = '';

const matches = (p, skip) => {
  if (skip !== 'cat' && S.cat.size && !S.cat.has(p.category)) return false;
  if (skip !== 'flavor' && S.flavor.size && !optVals(p, 'Flavor').some(f => S.flavor.has(f))) return false;
  if (skip !== 'price' && S.price.size && ![...S.price].some(k => minP(p) >= PRICES[k][1] && minP(p) < PRICES[k][2])) return false;
  if (S.q) { const t = (p.title + ' ' + p.category + ' ' + p.options.flatMap(o => o.values).join(' ')).toLowerCase(); if (!S.q.toLowerCase().split(/\s+/).every(w => t.includes(w))) return false; }
  return true;
};
const sorted = list => {
  const l = [...list];
  if (S.sort === 'price-asc') l.sort((a, b) => minP(a) - minP(b));
  if (S.sort === 'price-desc') l.sort((a, b) => minP(b) - minP(a));
  if (S.sort === 'name-asc') l.sort((a, b) => a.title.localeCompare(b.title));
  return l;
};
const ddHTML = (key, label, items) => {
  const on = S[key].size;
  return `<div class="dd" data-dd="${key}"><button class="dd__btn" data-act="dd" aria-expanded="false">${label}${on ? `<span class="cnt">${on}</span>` : ''}${ico('chevron-down')}</button>
  <div class="dd__panel">${items.map(([v, l, c]) => `<label class="chk"><input type="checkbox" data-filter="${key}" value="${esc(v)}"${S[key].has(v) ? ' checked' : ''}>${esc(l)}<small>${c}</small></label>`).join('')}</div></div>`;
};

function shop(_, q) {
  const flavors = [...new Set(P.flatMap(p => optVals(p, 'Flavor')))].sort();
  const html = `
  <section class="phero">
    <div class="phero__img"><img src="${IMG('vytrix-whey-protein-2.webp')}" alt=""></div>
    <div class="wrap phero__inner">${crumbs([['Home', '#/'], ['Shop', '#/shop']])}<h1>Shop all</h1><p class="lede">Premium supplements for your best performance.</p></div>
  </section>
  <div class="wrap">
    <div class="toolbar" id="toolbar"></div>
    <div class="applied" id="applied"></div>
    <div class="shopgrid" id="shopGrid" aria-live="polite"></div>
  </div>`;
  return { html, init() {
    if (q.has('cat') || q.has('q') || lastPath !== '/shop') {
      S.cat = new Set(q.get('cat') ? [q.get('cat')] : []); S.flavor = new Set(); S.price = new Set(); S.q = q.get('q') || ''; S.page = 1;
    }
    drawToolbar(flavors); drawShop();
  } };
}

function drawToolbar(flavors) {
  flavors = flavors || [...new Set(P.flatMap(p => optVals(p, 'Flavor')))].sort();
  const tb = $('#toolbar'); if (!tb) return;
  const open = $('.dd.is-open', tb)?.dataset.dd;
  tb.innerHTML = `<div class="toolbar__l"><span class="t">Filter by:</span>
    ${ddHTML('cat', 'Category', CATS.map(c => [c, c, P.filter(p => p.category === c).length]))}
    ${ddHTML('flavor', 'Flavor', flavors.map(f => [f, f, P.filter(p => optVals(p, 'Flavor').includes(f)).length]))}
    ${ddHTML('price', 'Price', Object.entries(PRICES).map(([k, v]) => [k, v[0], P.filter(p => minP(p) >= v[1] && minP(p) < v[2]).length]))}</div>
    <div class="toolbar__r"><label class="t" for="sort">Sort by:</label><select class="select" id="sort" data-sort>${Object.entries(SORTS).map(([k, v]) => `<option value="${k}"${S.sort === k ? ' selected' : ''}>${v}</option>`).join('')}</select></div>`;
  hydrate(tb);
  if (open) { $(`.dd[data-dd="${open}"]`, tb)?.classList.add('is-open'); }
}

function drawShop() {
  const grid = $('#shopGrid'); if (!grid) return;
  const list = sorted(P.filter(p => matches(p)));
  const pages = Math.max(1, Math.ceil(list.length / PER));
  S.page = Math.min(S.page, pages);
  const slice = list.slice((S.page - 1) * PER, S.page * PER);
  grid.innerHTML = list.length ? `<p class="muted" style="margin-bottom:20px;font-size:13px">${list.length} product${list.length > 1 ? 's' : ''}</p><div class="grid grid--3">${slice.map(p => card(p, 0, false)).join('')}</div>
    ${pages > 1 ? `<div class="pager"><button data-act="page" data-p="${S.page - 1}" aria-label="Previous page"${S.page === 1 ? ' disabled' : ''} style="transform:rotate(180deg)">${I('arrow-right')}</button>
    ${Array.from({ length: pages }, (_, i) => `<button class="${S.page === i + 1 ? 'is-on' : ''}" data-act="page" data-p="${i + 1}" aria-label="Page ${i + 1}">${i + 1}</button>`).join('')}
    <button data-act="page" data-p="${S.page + 1}" aria-label="Next page"${S.page === pages ? ' disabled' : ''}>${I('arrow-right')}</button></div>` : ''}`
    : `<div class="noresult">${I('search')}<h2 class="h-section">No products found</h2><p class="muted">Try removing a filter.</p><button class="btn btn--sm" data-act="clear-filters">Clear all</button></div>`;
  hydrate(grid);
  const chips = [];
  S.cat.forEach(v => chips.push(['cat', v, v])); S.flavor.forEach(v => chips.push(['flavor', v, v]));
  S.price.forEach(v => chips.push(['price', v, PRICES[v][0]]));
  if (S.q) chips.push(['q', S.q, 'Search: ' + S.q]);
  const ap = $('#applied');
  ap.innerHTML = chips.map(c => `<button class="chip" data-act="rm-filter" data-k="${c[0]}" data-v="${esc(c[1])}" aria-label="Remove ${esc(c[2])}">${esc(c[2])} ${I('x')}</button>`).join('') + (chips.length ? `<button class="clear" data-act="clear-filters">Clear all</button>` : '');
  hydrate(ap);
}

/* product */
let D = null, stickyIO = null;
const CP = window.VYTRIX_COPY;
const describe = p => CP.desc[p.handle] || '';
const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
const revStats = p => { const r = CP.reviews[p.handle] || []; return { n: r.length, avg: r.length ? r.reduce((s, x) => s + x[1], 0) / r.length : 0 }; };
const reviewsPane = p => { const r = CP.reviews[p.handle] || [], st = revStats(p);
  return `<div class="rsum"><b>${st.avg.toFixed(1)}</b><div><span class="stars" aria-hidden="true">${stars(Math.round(st.avg))}</span><small>Based on ${st.n} review${st.n === 1 ? '' : 's'}</small></div></div>
  <div class="rlist">${r.map(x => `<article class="rev"><div class="rev__top"><span class="stars" aria-label="${x[1]} out of 5">${stars(x[1])}</span><span class="rev__date">${x[4]}</span></div><h4>${esc(x[2])}</h4><p>${esc(x[3])}</p><span class="rev__by">${esc(x[0])} · Verified buyer</span></article>`).join('')}</div>`; };


function product(h) {
  const p = by[h]; if (!p) return notFound();
  D = { p, sel: p.options.map(o => o.values[0]), qty: 1, img: 0 };
  const rel = [...P.filter(x => x !== p && x.category === p.category), ...P.filter(x => x.category !== p.category)].slice(0, 3);
  const html = `<div class="wrap">
  ${crumbs([['Home', '#/'], ['Shop', '#/shop'], [esc(p.title)]])}
  <div class="pdp">
    <div class="gal">
      <div class="gal__main" id="galMain"><img id="galImg" src="${IMG(p.images[0])}" alt="${esc(p.title)}" width="960" height="960" fetchpriority="high"></div>
      <div class="gal__thumbs">${p.images.map((f, i) => `<button class="${i ? '' : 'is-on'}" data-act="thumb" data-i="${i}" aria-label="Show image ${i + 1}"><img src="${IMG(f)}" alt="" loading="lazy"></button>`).join('')}</div>
    </div>
    <div class="info">
      <span class="eyebrow">${p.category}</span>
      <h1>${esc(p.title)}</h1>
      ${(() => { const st = revStats(p); return `<button class="rating" data-act="goto-reviews" aria-label="${st.avg.toFixed(1)} out of 5, ${st.n} reviews. Read reviews"><span class="stars" aria-hidden="true">${stars(Math.round(st.avg))}</span><span>${st.avg.toFixed(1)} · ${st.n} reviews</span></button>`; })()}
      <div class="info__price"><span id="pdpPrice"></span><small>USD</small></div>
      ${p.options.map((o, i) => `<div class="opt"><div class="opt__label">${o.name}: <b id="optLbl${i}">${esc(D.sel[i])}</b></div>
        <div class="opt__vals" role="group" aria-label="${o.name}">${o.values.map((v, j) => `<button class="pill${j ? '' : ' is-on'}" data-act="opt" data-i="${i}" data-j="${j}" aria-pressed="${j ? 'false' : 'true'}">${esc(v)}</button>`).join('')}</div></div>`).join('')}
      <div class="buy">
        <div class="buy__row">
          <div class="qty" role="group" aria-label="Quantity"><button data-act="pdp-dec" aria-label="Decrease quantity">${I('minus')}</button><span id="pdpQty">1</span><button data-act="pdp-inc" aria-label="Increase quantity">${I('plus')}</button></div>
          <button class="btn" id="pdpAdd" data-act="pdp-add">Add to cart</button>
        </div>
        <button class="btn btn--ghost btn--block" data-act="buy-now">Buy it now</button>
      </div>
      <ul class="checks">
        <li>${I('lock')} Secure checkout powered by Shopify</li>
        <li>${I('doc')} Shipping and taxes calculated at checkout</li>
      </ul>
      <div class="tabs">
        <div class="tabs__nav" role="tablist">${['Description', 'Ingredients', 'Directions', 'Reviews'].map((t, i) => `<button class="${i ? '' : 'is-on'}" data-act="tab" data-t="${i}" role="tab">${t}</button>`).join('')}</div>
        <div class="tabs__pane is-on"><p>${esc(describe(p))}</p><ul class="ticks">${[optVals(p, 'Flavor').length ? 'Flavors: ' + optVals(p, 'Flavor').join(', ') : '', optVals(p, 'Size').length ? 'Sizes: ' + optVals(p, 'Size').join(', ') : '', ...CP.points[p.category]].filter(Boolean).map(t => `<li>${I('check')}${esc(t)}</li>`).join('')}</ul></div>
        <div class="tabs__pane"><p>${esc(CP.ingredients[p.handle])}</p><p class="muted">${esc(CP.allergens[p.category])}</p></div>
        <div class="tabs__pane"><ol class="steps">${CP.directions[p.category].map(t => `<li>${esc(t)}</li>`).join('')}</ol><p class="muted">${esc(CP.note)}</p></div>
        <div class="tabs__pane">${reviewsPane(p)}</div>
      </div>
    </div>
  </div>
  <section class="section--tight" style="padding-bottom:var(--section-y)">
    <div class="sec-head"><h2 class="h-section">You may also like</h2></div>
    <div class="grid grid--3">${rel.map((r, i) => card(r, i * .08)).join('')}</div>
  </section></div>
  <div class="sticky-buy" id="stickyBuy"><div><b>${esc(p.title)}</b><span id="stickyPrice"></span></div><button class="btn btn--sm" data-act="pdp-add">Add to cart</button></div>`;
  return { html, init() {
    updatePDP();
    const main = $('#galMain');
    main.addEventListener('pointermove', e => { const r = main.getBoundingClientRect(); main.firstElementChild.style.setProperty('--zx', (e.clientX - r.left) / r.width * 100 + '%'); main.firstElementChild.style.setProperty('--zy', (e.clientY - r.top) / r.height * 100 + '%'); });
    const add = $('#pdpAdd'), sb = $('#stickyBuy');
    stickyIO = new IntersectionObserver(([e]) => sb.classList.toggle('is-on', !e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    stickyIO.observe(add);
  } };
}

function updatePDP() {
  if (!D) return;
  const v = variantFor(D.p, D.sel), pr = money(v.p);
  $('#pdpPrice').textContent = pr; $('#stickyPrice').textContent = (D.sel.length ? D.sel.join(' / ') + ' · ' : '') + pr;
  D.sel.forEach((s, i) => { $('#optLbl' + i).textContent = s; });
  $$('.pill').forEach(b => { const on = D.p.options[b.dataset.i].values[b.dataset.j] === D.sel[b.dataset.i]; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  $('#pdpQty').textContent = D.qty;
}

/* static pages */
const person = (x, i, featured) => { const p = by[x.handle], ini = x.name.split(' ').map(w => w[0]).join('');
  return `<figure class="tm${featured ? ' tm--feat' : ''} rv" style="--d:${i * .08}s">
    <span class="tm__stars" aria-label="${x.stars} out of 5">${stars(x.stars)}</span>
    <blockquote>${esc(x.quote)}</blockquote>
    <figcaption><span class="tm__av" aria-hidden="true">${ini}</span><span class="tm__who"><b>${esc(x.name)}</b><small>${esc(x.role)}</small></span></figcaption>
    <a class="tm__uses" href="#/product/${p.handle}"><img src="${IMG(p.images[0])}" alt="" loading="lazy"><span><small>${esc(x.since)}</small>${esc(p.title)}</span>${I('arrow-right')}</a>
  </figure>`; };

function about() {
  return { html: `
  <section class="phero phero--about"><div class="phero__img"><img src="${IMG('about.png')}" alt=""></div>
    <div class="wrap phero__inner">${crumbs([['Home', '#/'], ['About', '#/about']])}
      <h1>Made by people<br><span class="lime">who actually train</span></h1>
      <p class="lede">${CP.aboutHero}</p></div></section>

  <section class="section abt-story" id="story"><div class="wrap abt-story__grid">
    <div class="abt-story__copy rv"><span class="eyebrow">Our story</span><h2 class="h-section h-section--lg">Straightforward<br>by design</h2>
      ${CP.story.map(t => `<p>${t}</p>`).join('')}
      <p class="abt-pull">${CP.pull}</p></div>
    <div class="abt-story__media rv" style="--d:.12s"><img src="${IMG('our_story.png')}" alt="VYTRIX Whey Protein tubs" loading="lazy"><div class="abt-story__tag"><b>Est. 2019</b><span>Austin, Texas</span></div></div>
  </div>
    <ul class="abt-values wrap">${[['shield', 'Quality first'], ['dumbbell', 'Built for athletes'], ['zap', 'Innovation driven'], ['chat', 'Healthier community']].map((x, i) => `<li class="rv" style="--d:${i * .08}s">${I(x[0])}<span>${x[1]}</span></li>`).join('')}</ul>
  </section>

  <section class="section section--char abt-tl" id="timeline"><div class="wrap">
    <div class="sec-head rv"><div><span class="eyebrow">Timeline</span><h2 class="h-section">How we got here</h2></div></div>
    <ol class="tl">${CP.timeline.map((t, i) => `<li class="tl__item rv" style="--d:${i * .1}s"><span class="tl__year">${t[0]}</span><i class="tl__dot" aria-hidden="true"></i><h3>${t[1]}</h3><p>${t[2]}</p></li>`).join('')}</ol>
  </div></section>

  <section class="section abt-tm"><div class="wrap">
    <div class="sec-head rv"><div><span class="eyebrow">Testimonials</span><h2 class="h-section">People who train with VYTRIX</h2><p>Real routines, real shakers. Here is what they reach for.</p></div><a class="link-arrow" href="#/shop">Shop the range ${I('arrow-right')}</a></div>
    <div class="tm-grid">${CP.people.map((x, i) => person(x, i, i === 0)).join('')}</div>
  </div></section>`, init() {} };
}

const FAQS = CP.faqs;
function faq() {
  const cnt = k => k === 'all' ? FAQS.length : FAQS.filter(f => f[0] === k).length;
  return { html: `
  <section class="phero phero--faq"><div class="phero__img"><img src="${IMG('vytrix-whey-protein-1.webp')}" alt=""></div>
    <div class="wrap phero__inner">${crumbs([['Home', '#/'], ['FAQ']])}<h1>Frequently asked<br>questions</h1><p class="lede">Quick answers about orders, shipping, returns and our products.</p>
      <form class="faq-search" role="search" data-form="faq-search" novalidate><span data-ico="search" aria-hidden="true"></span><input id="faqSearch" type="search" placeholder="Search questions" aria-label="Search questions" autocomplete="off"></form></div></section>
  <section class="section faq-wrap"><div class="wrap faq-layout">
    <aside class="faq-side">
      <div class="faq-cats" role="group" aria-label="Question categories">${CP.faqCats.map((c, i) => `<button class="faq-cat${i ? '' : ' is-on'}" data-act="faq-cat" data-cat="${c[0]}" aria-pressed="${i ? 'false' : 'true'}">${c[1]}<small>${cnt(c[0])}</small></button>`).join('')}</div>
      <div class="faq-help"><h2>Still need help?</h2><p>Our team replies within one to two business days.</p><a class="btn btn--sm" href="#/contact">Contact support ${I('arrow-right')}</a></div>
    </aside>
    <div class="faq-main">
      <p class="faq-count" id="faqCount" role="status" aria-live="polite"></p>
      <div class="faq" id="faqList">${FAQS.map((f, i) => `<div class="faq__item${i === 0 ? ' is-open' : ''}" data-cat="${f[0]}" data-text="${esc((f[1] + ' ' + f[2].replace(/<[^>]+>/g, '')).toLowerCase())}">
        <h3><button class="faq__q" id="fq${i}" data-act="faq" aria-expanded="${i === 0}" aria-controls="fa${i}"><span>${f[1]}</span>${I('plus')}</button></h3>
        <div class="faq__a" id="fa${i}" role="region" aria-labelledby="fq${i}"><div><p>${f[2]}</p></div></div></div>`).join('')}</div>
      <div class="faq-empty" id="faqEmpty" hidden><h2>No matching questions</h2><p>Try a different word, or ask us directly.</p><div class="faq-empty__cta"><button class="btn btn--sm btn--ghost" data-act="faq-clear">Clear search</button><a class="btn btn--sm" href="#/contact">Contact support</a></div></div>
    </div>
  </div></section>`, init() {
    const items = $$('.faq__item'), inp = $('#faqSearch');
    let cat = 'all';
    const apply = () => {
      const w = inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      let n = 0;
      items.forEach(it => { const ok = (cat === 'all' || it.dataset.cat === cat) && w.every(x => it.dataset.text.includes(x)); it.hidden = !ok; if (ok) n++; });
      $('#faqEmpty').hidden = n > 0;
      $('#faqCount').textContent = n ? (w.length ? `${n} question${n === 1 ? '' : 's'} matching “${inp.value.trim()}”` : `${n} question${n === 1 ? '' : 's'}`) : '';
    };
    faqState.apply = apply; faqState.setCat = c => { cat = c; $$('.faq-cat').forEach(b => { const on = b.dataset.cat === c; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); }); apply(); };
    faqState.clear = () => { inp.value = ''; faqState.setCat('all'); inp.focus(); };
    inp.addEventListener('input', apply);
    $('#faqList').addEventListener('keydown', e => {
      const b = e.target.closest('.faq__q'); if (!b || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
      const qs = $$('.faq__item:not([hidden]) .faq__q'), i = qs.indexOf(b);
      const t = e.key === 'Home' ? 0 : e.key === 'End' ? qs.length - 1 : (i + (e.key === 'ArrowDown' ? 1 : -1) + qs.length) % qs.length;
      e.preventDefault(); qs[t].focus();
    });
    apply();
  } };
}
const faqState = {};

function science() {
  return { html: `
  <section class="phero phero--science"><div class="phero__img"><img src="${IMG('collections.jpeg')}" alt=""></div>
    <div class="wrap phero__inner">${crumbs([['Home', '#/'], ['Science']])}<h1>Science-informed<br><span class="lime">performance</span></h1><p class="lede">${CP.scienceHero}</p>
      <div class="phero__cta"><a class="btn" href="#/shop">Shop the range ${I('arrow-right')}</a><button class="link-arrow" data-act="to-id" data-id="process">How we make it ${I('arrow-right')}</button></div></div></section>

  <section class="section"><div class="wrap">
    <div class="sec-head rv"><div><span class="eyebrow">Our approach</span><h2 class="h-section">What “science-informed” means to us</h2></div></div>
    <div class="sci-pr">${CP.scienceIntro.map((x, i) => `<article class="sci-pr__item rv" style="--d:${i * .1}s"><span>${x[0]}</span><h3>${x[1]}</h3><p>${x[2]}</p></article>`).join('')}</div>
  </div></section>

  <section class="section section--char" id="process"><div class="wrap">
    <div class="sec-head rv"><div><span class="eyebrow">Process</span><h2 class="h-section">From idea to tub</h2></div></div>
    <ol class="tl tl--5">${CP.scienceSteps.map((t, i) => `<li class="tl__item rv" style="--d:${i * .1}s"><span class="tl__year">0${i + 1}</span><i class="tl__dot" aria-hidden="true"></i><h3>${t[0]}</h3><p>${t[1]}</p></li>`).join('')}</ol>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="sec-head rv"><div><span class="eyebrow">Ingredients, explained</span><h2 class="h-section">What is actually in the tub</h2><p>Plain-language notes on the ingredients you will see most often on our labels.</p></div></div>
    <div class="gl">${CP.glossary.map((g, i) => `<article class="gl__item rv" style="--d:${(i % 3) * .08}s"><h3>${g[0]}</h3><p>${g[1]}</p></article>`).join('')}</div>
  </div></section>

  <section class="section section--char"><div class="wrap lbl">
    <div class="lbl__img rv"><img src="${IMG('vytrix-whey-protein-4.webp')}" alt="Example VYTRIX nutrition label" loading="lazy"><span class="lbl__cap">Illustrative label</span></div>
    <div class="lbl__copy rv" style="--d:.1s"><span class="eyebrow">Read the label</span><h2 class="h-section">Four things to check on any supplement</h2>
      <ol class="lbl__list">${CP.labelTips.map(t => `<li><b>${t[0]}</b><span>${t[1]}</span></li>`).join('')}</ol>
      <p class="muted lbl__note">${CP.note}</p></div>
  </div></section>

  <section class="section cta-band"><div class="wrap cta-band__in rv"><div><h2 class="h-section h-section--lg">Ready to find<br>your tub?</h2><p>Browse the range, or read how our batch testing works.</p></div>
    <div class="cta-band__btns"><a class="btn" href="#/shop">Shop now ${I('arrow-right')}</a><a class="btn btn--ghost" href="#/faq">Read the FAQ</a></div></div></section>`, init() {} };
}

function contact() {
  const f = (id, label, type = 'text', area) => `<div class="cfield">${area ? `<textarea id="${id}" rows="5" placeholder="${label}" aria-label="${label}" required></textarea>` : `<input id="${id}" type="${type}" placeholder="${label}" aria-label="${label}" required>`}</div>`;
  return { html: `
  <section class="phero phero--contact"><div class="phero__img"><img src="${IMG('contact.png')}" alt=""></div><div class="wrap phero__inner">${crumbs([['Home', '#/'], ['Contact', '#/contact']])}<h1>Get in touch</h1><p class="lede">We'd love to hear from you. Reach out with any questions, feedback, or just say hello.</p></div></section>
  <section><div class="wrap contact">
    <div class="cinfo rv">
      <div class="cinfo__row">${I('mail')}<div><b>Email</b><span>${CP.contact.email[0]}</span><span class="cinfo__sub">${CP.contact.email[1]}</span></div></div>
      <div class="cinfo__row">${I('phone')}<div><b>Phone</b><span>${CP.contact.phone[0]}</span><span class="cinfo__sub">${CP.contact.phone[1]}</span></div></div>
      <div class="cinfo__row">${I('pin')}<div><b>Address</b><span>${CP.contact.address[0]}<br>${CP.contact.address[1]}</span></div></div>
    </div>
    <form class="form rv" data-form="contact" style="--d:.1s" novalidate><h2>Send us a message</h2>
      ${f('c-name', 'Name')}${f('c-email', 'Email', 'email')}${f('c-msg', 'Message', 'text', true)}
      <button class="btn btn--block" type="submit">Send message</button>
      <p class="form__msg" role="status" hidden></p>
    </form>
  </div></section>`, init() {} };
}

function cartPageInner() {
  if (!cart.length) return `<div class="empty" style="grid-column:1/-1">${I('bag')}<p>Your cart is empty.</p><a class="btn" href="#/shop">Shop all ${I('arrow-right')}</a></div>`;
  return `<div>${cartLines()}</div><div class="summary"><h2>Order summary</h2>
    <div class="summary__row"><span>Subtotal</span><span>${money(subtotal())}</span></div>
    <div class="summary__row muted"><span>Shipping</span><span>Calculated at checkout</span></div>
    <div class="summary__row total"><span>Estimated total</span><span>${money(subtotal())}</span></div>
    <a class="btn btn--block" href="#/checkout">Proceed to checkout ${I('arrow-right')}</a>
    <p class="cart__note">Taxes and shipping are calculated at checkout.</p></div>`;
}
function cartPage() {
  return { html: `<div class="wrap"><div style="padding-top:24px">${crumbs([['Home', '#/'], ['Cart', '#/cart']])}<h1 class="h-section">Your cart</h1></div><div class="cartpage" id="cartPageInner">${cartPageInner()}</div></div>`, init() {} };
}

function checkout() {
  const fld = (ph, cls = '') => `<input class="co__f ${cls}" placeholder="${ph}" aria-label="${ph}">`;
  return { html: `<div class="co">
    <div class="co__bar"><a class="logo" href="#/">VYTRIX</a><span>${I('lock')} Secure checkout</span></div>
    <div class="co__note">Design preview only. The live store uses Shopify's native checkout, configured in Shopify admin.</div>
    <div class="co__grid">
      <div class="co__form">
        <h1 class="co__title">Shipping</h1>
        <div class="co__in"><h2>Contact information</h2>${fld('Email address')}</div>
        <div class="co__in"><h2>Shipping address</h2>
          <div class="co__row">${fld('First name')}${fld('Last name')}</div>
          ${fld('Address')}${fld('Apartment, suite, etc. (optional)')}${fld('City')}
          <div class="co__row">${fld('Country/Region')}${fld('State')}</div>
          ${fld('Postal code')}
          <label class="co__chk"><input type="checkbox"> Save this information for next time</label></div>
        <div class="co__in"><h2>Shipping method</h2><div class="co__ship">Shipping methods appear here after an address is entered, based on the store's Shopify shipping settings.</div></div>
        <button class="btn btn--block" data-act="pay">Continue to payment</button>
      </div>
      <aside class="co__sum"><h2 style="font:700 16px var(--font-b);margin-bottom:18px">Order summary</h2>
        ${cart.length ? cart.map(l => { const p = by[l.h]; return `<div class="co__line"><div class="th"><img src="${IMG(p.images[0])}" alt=""><i>${l.q}</i></div><div><b>${esc(p.title)}</b><div style="color:#667;font-size:12.5px">${esc(l.o.join(' / '))}</div></div><span>${money(linePrice(l) * l.q)}</span></div>`; }).join('') : '<p style="color:#667;font-size:14px;margin-bottom:16px">Your cart is empty.</p>'}
        <div class="co__tot"><div><span>Subtotal</span><span>${money(subtotal())}</span></div><div><span>Shipping</span><span style="color:#667">Calculated next step</span></div><div class="t"><span>Total</span><span>USD ${money(subtotal())}</span></div></div>
      </aside>
    </div></div>`, init() {} };
}

function policy(slug) {
  const t = { shipping: 'Shipping policy', returns: 'Returns & refunds', privacy: 'Privacy policy', terms: 'Terms of service' }[slug];
  if (!t) return notFound();
  return { html: `<section class="phero"><div class="wrap phero__inner">${crumbs([['Home', '#/'], [t]])}<h1>${t}</h1></div></section>
  <section class="section"><div class="wrap policy rv">${CP.policies[slug].map(x => `<h2>${x[0]}</h2><p>${x[1]}</p>`).join('')}<p class="policy__upd">Last updated November 2026</p></div></section>`, init() {} };
}

function notFound() {
  return { html: `<section class="section"><div class="wrap noresult"><span class="eyebrow">404</span><h1 class="h-display">Page not found</h1><p class="muted">The page you're looking for doesn't exist.</p><a class="btn" href="#/">Back home ${I('arrow-right')}</a></div></section>`, init() {} };
}

/* ---------- router ---------- */
const ROUTES = [[/^\/$/, home], [/^\/shop$/, shop], [/^\/product\/([\w-]+)$/, product], [/^\/about$/, about], [/^\/faq$/, faq], [/^\/science$/, science], [/^\/contact$/, contact], [/^\/cart$/, cartPage], [/^\/checkout$/, checkout], [/^\/policy\/(\w+)$/, policy]];
let revealIO;
const observe = (root = document) => {
  const els = $$('.rv:not(.in)', root);
  if (!('IntersectionObserver' in window) || reduced) { els.forEach(e => e.classList.add('in')); return; }
  revealIO = revealIO || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(e => revealIO.observe(e));
};

function route() {
  const [path, qs] = (location.hash.slice(1) || '/').split('?');
  const q = new URLSearchParams(qs || '');
  clearInterval(heroTimer); stickyIO && stickyIO.disconnect(); stickyIO = null;
  closeAll(true);
  let page = null;
  for (const [re, fn] of ROUTES) { const m = path.match(re); if (m) { page = fn(m[1], q); break; } }
  page = page || notFound();
  const main = $('#main');
  main.innerHTML = page.html; hydrate(main);
  main.classList.remove('fade'); void main.offsetWidth; main.classList.add('fade');
  window.scrollTo({ top: 0, behavior: 'instant' });
  document.body.classList.toggle('is-checkout', path === '/checkout');
  $$('.nav__link').forEach(a => { const h = a.getAttribute('href').slice(1); a.classList.toggle('is-active', h === '/' ? path === '/' : path.startsWith(h) || (h === '/shop' && path.startsWith('/product'))); });
  page.init && page.init();
  observe(main);
  lastPath = path;
  document.title = 'VYTRIX Nutrition — Preview';
}

/* ---------- header, panels ---------- */
const hdr = $('#hdr'), scrim = $('#scrim');
let panel = null, lastY = 0, ticking = false;
const setPanel = (name) => {
  panel = name;
  $('#drawer').classList.toggle('is-open', name === 'menu');
  $('#cartDrawer').classList.toggle('is-open', name === 'cart');
  $('#searchPanel').classList.toggle('is-open', name === 'search');
  $('#drawer').setAttribute('aria-hidden', name !== 'menu'); $('#cartDrawer').setAttribute('aria-hidden', name !== 'cart'); $('#searchPanel').setAttribute('aria-hidden', name !== 'search');
  scrim.classList.toggle('is-on', !!name);
  document.body.classList.toggle('locked', name === 'menu' || name === 'cart');
  if (name) hdr.classList.remove('is-hidden');
  if (name === 'search') setTimeout(() => $('#searchInput').focus(), 150);
};
function closeAll(silent) { setPanel(null); closeMega(); if (!silent) { /* keep focus where it is */ } }

function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  hdr.classList.toggle('is-scrolled', y > 8);
  const d = y - lastY;
  if (!panel && !megaOpen) { if (y > 260 && d > 6) hdr.classList.add('is-hidden'); else if (d < -6 || y <= 260) hdr.classList.remove('is-hidden'); }
  if (Math.abs(d) > 6) lastY = y;
  ticking = false;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

/* mega menu */
let megaOpen = false, megaTimer;
const mega = $('#mega'), shopTrigger = $('#shopTrigger');
const megaThumb = { 'All products': 'vytrix-whey-protein-1.webp', Protein: 'vytrix-whey-protein-1.webp', Performance: 'vytrix-creatine-1.webp', 'Pre-workout': 'vytrix-pre-workout-1.webp' };
const megaGroups = [['All products', FEATURED.map(h => by[h]), P.length, '#/shop'], ...CATS.map(c => { const l = P.filter(p => p.category === c); return [c, l.slice(0, 3), l.length, '#/shop?cat=' + c]; })];
$('#megaLinks').innerHTML = megaGroups.map((g, i) => `<li style="--i:${i}"><a href="${g[3]}" data-mega="${i}" class="${i ? '' : 'is-on'}"><img src="${IMG(megaThumb[g[0]])}" alt="" width="40" height="40"><span>${g[0]}</span><small>${g[2]}</small></a></li>`).join('');
$('#megaCards').innerHTML = megaGroups.map((g, i) => `<div class="mega__panel${i ? '' : ' is-on'}" data-panel="${i}">${g[1].map(p => card(p, 0, false)).join('')}</div>`).join('');
hydrate(mega);
function openMega() { clearTimeout(megaTimer); if (panel) return; megaOpen = true; mega.classList.add('is-open'); mega.setAttribute('aria-hidden', 'false'); shopTrigger.setAttribute('aria-expanded', 'true'); }
function closeMega() { clearTimeout(megaIntent); megaOpen = false; mega.classList.remove('is-open'); mega.setAttribute('aria-hidden', 'true'); shopTrigger.setAttribute('aria-expanded', 'false'); }
const delayClose = () => { clearTimeout(megaTimer); megaTimer = setTimeout(closeMega, 260); };
let megaIntent;
$('#navShop').addEventListener('mouseenter', () => { clearTimeout(megaTimer); clearTimeout(megaIntent); megaIntent = setTimeout(openMega, 140); });
$('#navShop').addEventListener('mouseleave', () => { clearTimeout(megaIntent); delayClose(); });
shopTrigger.addEventListener('click', closeMega);
mega.addEventListener('mouseenter', () => clearTimeout(megaTimer));
mega.addEventListener('mouseleave', delayClose);
shopTrigger.addEventListener('focus', () => { if (shopTrigger.matches(':focus-visible')) openMega(); });
mega.addEventListener('focusout', e => { if (!mega.contains(e.relatedTarget) && e.relatedTarget !== shopTrigger) delayClose(); });
$$('[data-mega]').forEach(a => a.addEventListener('mouseenter', () => {
  $$('[data-mega]').forEach(x => x.classList.toggle('is-on', x === a));
  $$('.mega__panel').forEach(x => x.classList.toggle('is-on', x.dataset.panel === a.dataset.mega));
}));
mega.addEventListener('click', e => { if (e.target.closest('a')) closeMega(); });

/* mobile drawer */
$('#drawerNav').innerHTML = `
  <div class="drawer__acc" style="--i:0"><button data-act="acc" aria-expanded="false">Shop ${ico('chevron-down')}</button>
    <div class="drawer__sub"><div><a href="#/shop" data-act="close-all">All products</a>${CATS.map(c => `<a href="#/shop?cat=${c}" data-act="close-all">${c}</a>`).join('')}</div></div></div>
  <a href="#/about" style="--i:1" data-act="close-all">About</a><a href="#/faq" style="--i:2" data-act="close-all">FAQ</a><a href="#/contact" style="--i:3" data-act="close-all">Contact</a>`;

/* search */
const SUGG = ['Protein', 'Creatine', 'Pre-workout', 'Chocolate'];
$('#searchChips').innerHTML = `<span>Browse:</span>` + SUGG.map(s => `<button class="chip" data-act="sugg" data-q="${s}">${s}</button>`).join('');
$('#searchInput').addEventListener('input', e => {
  const v = e.target.value.trim().toLowerCase(), out = $('#searchResults');
  if (v.length < 2) { out.innerHTML = ''; return; }
  const words = v.split(/\s+/);
  const res = P.filter(p => { const t = (p.title + ' ' + p.category + ' ' + p.options.flatMap(o => o.values).join(' ')).toLowerCase(); return words.every(w => t.includes(w)); }).slice(0, 5);
  out.innerHTML = res.length ? res.map(p => `<a class="sres" href="#/product/${p.handle}" data-act="close-all"><img src="${IMG(p.images[0])}" alt=""><div><b>${esc(p.title)}</b><span>${p.category}</span></div><em>${money(minP(p))}</em></a>`).join('') : `<p class="muted" style="padding:10px">No results for “${esc(e.target.value.trim())}”.</p>`;
});

/* ---------- toast ---------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), 3200); }

/* ---------- events ---------- */
const keyOf = el => el.dataset.key;
const acts = {
  'open-menu': () => setPanel('menu'),
  'open-cart': () => setPanel('cart'),
  'open-search': () => setPanel(panel === 'search' ? null : 'search'),
  'close-search': () => setPanel(null),
  'close-all': () => closeAll(),
  acc: el => { const a = el.parentElement; const o = a.classList.toggle('is-open'); el.setAttribute('aria-expanded', o); },
  sugg: el => { const i = $('#searchInput'); i.value = el.dataset.q; i.dispatchEvent(new Event('input')); i.focus(); },
  'cart-inc': el => { const l = cart.find(x => lineKey(x) === keyOf(el)); if (l) { l.q = Math.min(l.q + 1, 99); saveCart(); renderCart(); } },
  'cart-dec': el => { const l = cart.find(x => lineKey(x) === keyOf(el)); if (l) { l.q = Math.max(l.q - 1, 1); saveCart(); renderCart(); } },
  'cart-rm': el => { cart = cart.filter(x => lineKey(x) !== keyOf(el)); saveCart(); renderCart(); },
  thumb: el => {
    const i = +el.dataset.i, img = $('#galImg'); D.img = i;
    $$('.gal__thumbs button').forEach(b => b.classList.toggle('is-on', b === el));
    img.classList.add('swap'); setTimeout(() => { img.src = IMG(D.p.images[i]); img.classList.remove('swap'); }, 220);
  },
  opt: el => { D.sel[+el.dataset.i] = D.p.options[el.dataset.i].values[el.dataset.j]; updatePDP(); },
  'pdp-inc': () => { D.qty = Math.min(D.qty + 1, 10); updatePDP(); },
  'pdp-dec': () => { D.qty = Math.max(D.qty - 1, 1); updatePDP(); },
  'pdp-add': el => {
    addToCart(D.p.handle, D.sel, D.qty);
    const btn = $('#pdpAdd'); btn.classList.add('is-added'); btn.textContent = 'Added ✓';
    setTimeout(() => { btn.classList.remove('is-added'); btn.textContent = 'Add to cart'; }, 1600);
    setPanel('cart');
  },
  'buy-now': () => { addToCart(D.p.handle, D.sel, D.qty); location.hash = '#/checkout'; },
  'to-timeline': () => { const t = $('#timeline'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  'goto-reviews': () => { const b = $('.tabs__nav button[data-t="3"]'); if (b) { acts.tab(b); b.closest('.tabs').scrollIntoView({ behavior: 'smooth', block: 'start' }); } },
  tab: el => { $$('.tabs__nav button').forEach(b => b.classList.toggle('is-on', b === el)); $$('.tabs__pane').forEach((p, i) => p.classList.toggle('is-on', i === +el.dataset.t)); },
  faq: el => { const it = el.closest('.faq__item'), o = it.classList.toggle('is-open'); el.setAttribute('aria-expanded', o); },
  'faq-cat': el => faqState.setCat && faqState.setCat(el.dataset.cat),
  'faq-clear': () => faqState.clear && faqState.clear(),
  'to-id': el => { const t = document.getElementById(el.dataset.id); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  skip: () => { const m = $('#main'); m.focus(); m.scrollIntoView(); },
  account: () => toast('Customer accounts are handled by Shopify and are not part of this design preview.'),
  dd: el => { const d = el.parentElement, o = !d.classList.contains('is-open'); $$('.dd').forEach(x => { x.classList.remove('is-open'); $('.dd__btn', x).setAttribute('aria-expanded', 'false'); }); if (o) { d.classList.add('is-open'); el.setAttribute('aria-expanded', 'true'); } },
  page: el => { S.page = +el.dataset.p; drawShop(); $('#toolbar').scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  'rm-filter': el => { const k = el.dataset.k; if (k === 'q') S.q = ''; else S[k].delete(el.dataset.v); S.page = 1; drawToolbar(); drawShop(); },
  'clear-filters': () => { S.cat.clear(); S.flavor.clear(); S.price.clear(); S.q = ''; S.page = 1; drawToolbar(); drawShop(); },
  pay: () => toast('Preview only — Shopify native checkout takes over here.')
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el && acts[el.dataset.act]) { acts[el.dataset.act](el); }
  if (!e.target.closest('.dd')) $$('.dd.is-open').forEach(x => x.classList.remove('is-open'));
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.matches('[data-filter]')) { const k = t.dataset.filter; t.checked ? S[k].add(t.value) : S[k].delete(t.value); S.page = 1; drawToolbar(); drawShop(); }
  if (t.matches('[data-sort]')) { S.sort = t.value; S.page = 1; drawShop(); }
});
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault();
  if (f.dataset.form === 'search') { const v = $('#searchInput').value.trim(); if (v) { location.hash = '#/shop?q=' + encodeURIComponent(v); closeAll(); } return; }
  const valid = $$('input,textarea', f).every(i => i.checkValidity());
  if (f.dataset.form === 'contact') { const m = $('.form__msg', f); if (!valid) { $$('input,textarea', f).find(i => !i.checkValidity()).focus(); return; } m.hidden = false; m.textContent = 'Thanks, your message is in. We will reply within one to two business days.'; f.reset(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeAll(); $$('.dd.is-open').forEach(x => x.classList.remove('is-open')); } });
addEventListener('hashchange', route);

/* ---------- boot ---------- */
$('#year').textContent = new Date().getFullYear();
hydrate();
renderCart();
route();
onScroll();
})();
