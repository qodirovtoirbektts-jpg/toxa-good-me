const products = [
  { id: 'yalpiz', name: 'Togʻ yalpizi', tags: ['kun'], taste: 'yangi', weight: '60 g', price: 68000, img: 'yalpiz.jpg', note: 'Yalpiz, melissa, bir chimdim kiyikoʻt', left: 14 },
  { id: 'kech', name: 'Kechki', tags: ['kech'], taste: 'yangi', weight: '60 g', price: 72000, img: 'tog-otlari.jpg', note: 'Melissa, moychechak, lavanda gullari', left: 9 },
  { id: 'namatak', name: 'Namatak va olma', tags: ['kun', 'qish'], taste: 'nordon', weight: '100 g', price: 79000, img: 'namatak.jpg', note: 'Namatak, quritilgan olma, doʻlana', left: 22 },
  { id: 'mevali', name: 'Bogʻ mevalari', tags: ['kech'], taste: 'nordon', weight: '80 g', price: 76000, img: 'mevali.jpg', note: 'Olma, behi, apelsin poʻsti, moychechak', left: 6 },
  { id: 'qishki', name: 'Qishki', tags: ['qish', 'kun'], taste: 'issiq', weight: '80 g', price: 84000, img: 'ziravorli.jpg', note: 'Zanjabil, dolchin, chinnigul, qora choy', left: 17 },
  { id: 'bobo', name: 'Bobo choyi', tags: ['qish', 'kech'], taste: 'issiq', weight: '80 g', price: 81000, img: 'dasturxon.jpg', note: 'Kiyikoʻt, dolchin, namatak — qora choysiz', left: 11 }
];

const STORE = 'yaylov-cart';
const FREE_FROM = 300000;
const SHIP = 25000;

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const som = (n) => n.toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' soʻm';

let cart = {};
try { cart = JSON.parse(localStorage.getItem(STORE)) || {}; } catch { cart = {}; }
const save = () => localStorage.setItem(STORE, JSON.stringify(cart));

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}

function renderProducts(filter = 'all') {
  const list = products.filter((p) => filter === 'all' || p.tags.includes(filter));
  $('#products').innerHTML = list.map((p) => `
    <article class="product">
      <img src="img/${p.img}" alt="${p.name} choyi" loading="lazy" width="960" height="640">
      <div class="product-body">
        <div class="product-top">
          <h3>${p.name}</h3>
          <span class="weight">${p.weight}</span>
        </div>
        <p class="note">${p.note}</p>
        <div class="product-foot">
          <strong>${som(p.price)}</strong>
          <button class="btn btn-small" data-add="${p.id}"><i class="fa-solid fa-plus"></i> Savatga</button>
        </div>
        ${p.left < 10 ? `<p class="left">Bu yilgi partiyadan ${p.left} ta qoldi</p>` : ''}
      </div>
    </article>`).join('');
}

function renderCart() {
  const ids = Object.keys(cart).filter((id) => products.some((p) => p.id === id));
  const count = ids.reduce((s, id) => s + cart[id], 0);
  const sum = ids.reduce((s, id) => s + cart[id] * products.find((p) => p.id === id).price, 0);
  $('#cartCount').textContent = count;
  $('#cartCount').classList.toggle('show', count > 0);

  $('#cartItems').innerHTML = ids.length ? ids.map((id) => {
    const p = products.find((x) => x.id === id);
    return `
      <div class="cart-item">
        <img src="img/${p.img}" alt="" width="64" height="64">
        <div>
          <p class="ci-name">${p.name} <small>${p.weight}</small></p>
          <p class="ci-price">${som(p.price * cart[id])}</p>
        </div>
        <div class="qty">
          <button data-dec="${id}" aria-label="Kamaytirish"><i class="fa-solid fa-minus"></i></button>
          <span>${cart[id]}</span>
          <button data-inc="${id}" aria-label="Koʻpaytirish"><i class="fa-solid fa-plus"></i></button>
        </div>
      </div>`;
  }).join('') : '<p class="empty">Savat boʻsh. Choylar roʻyxatidan tanlang.</p>';

  const ship = sum === 0 || sum >= FREE_FROM ? 0 : SHIP;
  $('#shipNote').textContent = sum === 0 ? '' : sum >= FREE_FROM
    ? 'Yetkazib berish bepul.'
    : `Yetkazib berish ${som(SHIP)}. Yana ${som(FREE_FROM - sum)} qoʻshsangiz — bepul.`;
  $('#cartTotal').textContent = som(sum + ship);
  $('#checkout').disabled = sum === 0;
}

function add(id) {
  cart[id] = (cart[id] || 0) + 1;
  save();
  renderCart();
  toast(`${products.find((p) => p.id === id).name} savatga qoʻshildi`);
}

function setCart(open) {
  $('#cart').classList.toggle('open', open);
  $('#overlay').classList.toggle('show', open);
  $('#cart').setAttribute('aria-hidden', String(!open));
}

function pick() {
  const when = $('input[name="when"]:checked').value;
  const taste = $('input[name="taste"]:checked').value;
  const p = products.find((x) => x.taste === taste && x.tags.includes(when)) || products.find((x) => x.taste === taste);
  $('#pickResult').innerHTML = `
    <img src="img/${p.img}" alt="" width="96" height="96">
    <div>
      <p class="pick-name">${p.name}</p>
      <p class="muted small">${p.note}</p>
      <button class="link" data-add="${p.id}">Savatga qoʻshish — ${som(p.price)}</button>
    </div>`;
}

document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  renderCart();
  pick();

  $('#filters').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    $$('.chip').forEach((c) => c.classList.toggle('active', c === b));
    renderProducts(b.dataset.f);
  });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-add]');
    if (a) add(a.dataset.add);
    const inc = e.target.closest('[data-inc]');
    if (inc) { cart[inc.dataset.inc]++; save(); renderCart(); }
    const dec = e.target.closest('[data-dec]');
    if (dec) {
      const id = dec.dataset.dec;
      cart[id]--;
      if (cart[id] <= 0) delete cart[id];
      save();
      renderCart();
    }
  });

  $('.pick').addEventListener('change', pick);

  $('#cartOpen').addEventListener('click', () => setCart(true));
  $('#cartClose').addEventListener('click', () => setCart(false));
  $('#overlay').addEventListener('click', () => setCart(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setCart(false); });

  $('#checkout').addEventListener('click', () => {
    cart = {};
    save();
    renderCart();
    setCart(false);
    toast('Buyurtma qabul qilindi. Telegram orqali manzilni soʻraymiz.');
  });

  const menuBtn = $('#menuBtn');
  const setMenu = (o) => {
    $('#nav').classList.toggle('open', o);
    menuBtn.setAttribute('aria-expanded', String(o));
    menuBtn.innerHTML = `<i class="fa-solid fa-${o ? 'xmark' : 'bars'}"></i>`;
  };
  menuBtn.addEventListener('click', () => setMenu(!$('#nav').classList.contains('open')));
  $$('#nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  $('#creditsOpen').addEventListener('click', (e) => { e.preventDefault(); $('#credits').hidden = !$('#credits').hidden; });
});
