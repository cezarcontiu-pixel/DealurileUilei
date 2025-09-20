
const PRICES = {Dulcețuri:25, Siropuri:25, Zacuscă:25, Murături:15, Compoturi:15};
const UNITS  = {"Dulcețuri":"314 ml", "Siropuri":"500 ml", "Zacuscă":"314 ml", "Murături":"720 ml", "Compoturi":"720 ml"};

let DATA = [];
let CART = JSON.parse(localStorage.getItem("dulii_cart")||"[]");

function fmt(n){return new Intl.NumberFormat('ro-RO').format(n);}

async function load(){
  const res = await fetch('products.json');
  const json = await res.json();
  DATA = json.products;
  renderTabs();
  renderCards('Zacuscă');
  renderCart();
}

function renderTabs(){
  const cats = ["Zacuscă","Murături","Dulcețuri","Compoturi","Siropuri"];
  const wrap = document.querySelector('.tabs');
  wrap.innerHTML = '';
  cats.forEach(c=>{
    const b = document.createElement('button');
    b.className = 'tab';
    b.textContent = c;
    b.onclick = ()=>{document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active')); b.classList.add('active'); renderCards(c)};
    wrap.appendChild(b);
  });
  wrap.firstChild.classList.add('active');
}

function renderCards(cat){
  const deck = document.querySelector('.cards');
  deck.innerHTML='';
  const arr = DATA.filter(p=>p.cat===cat);
  arr.forEach(p=>{
    const card = document.createElement('div');
    card.className='card';
    const img = p.img? `assets/${p.img}`:'assets/placeholder.jpg';
    card.innerHTML = `
      <div class="thumb"><img src="${img}" alt="${p.name}"></div>
      <h4>${p.name}</h4>
      <div class="meta">${p.cat} • ${PRICES[p.cat]} lei / ${UNITS[p.cat]}</div>
      <div class="qty">
        <button onclick="dec('${p.name}')">-</button>
        <span id="q_${slug(p.name)}">1</span>
        <button onclick="inc('${p.name}')">+</button>
      </div>
      <button class="primary" onclick="addToCart('${p.name}','${p.cat}','${img}')">Adaugă • ${PRICES[p.cat]} lei</button>
    `;
    deck.appendChild(card);
  });
}

function slug(s){return s.toLowerCase().replace(/[^a-z0-9ăâîșț -]/gi,'').replace(/[ ]+/g,'_');}

function getQ(name){
  const el = document.getElementById('q_'+slug(name));
  return el? parseInt(el.textContent,10) : 1;
}
function setQ(name, val){
  const el = document.getElementById('q_'+slug(name));
  if(el){ el.textContent = String(val); }
}
function inc(name){ setQ(name, getQ(name)+1); }
function dec(name){ setQ(name, Math.max(1,getQ(name)-1)); }

function addToCart(name, cat, img){
  const qty = getQ(name);
  const price = PRICES[cat];
  const unit = UNITS[cat];
  let item = CART.find(i=>i.name===name);
  if(item){ item.qty += qty; } else {
    CART.push({name,cat,price,unit,qty,img});
  }
  persist();
  renderCart();
}

function removeItem(i){
  CART.splice(i,1);
  persist(); renderCart();
}
function changeQty(i,delta){
  CART[i].qty = Math.max(1, CART[i].qty+delta);
  persist(); renderCart();
}
function clearCart(){
  CART = [];
  persist(); renderCart();
}

function persist(){ localStorage.setItem('dulii_cart', JSON.stringify(CART)); }

function renderCart(){
  const list = document.querySelector('.cart-items');
  const totalEl = document.getElementById('total');
  list.innerHTML='';
  let total=0;
  CART.forEach((it,i)=>{
    total += it.qty*it.price;
    const row = document.createElement('div');
    row.className='item';
    row.innerHTML = `
      <img src="${it.img}" alt="">
      <div>
        <h5>${it.name}</h5>
        <div class="small">${it.cat} • ${it.price} lei / ${it.unit}</div>
        <div class="qty">
          <button onclick="changeQty(${i},-1)">-</button>
          <span>${it.qty}</span>
          <button onclick="changeQty(${i},1)">+</button>
        </div>
      </div>
      <div>
        <div class="small" style="text-align:right;margin-bottom:6px">${fmt(it.qty*it.price)} lei</div>
        <button class="btn" onclick="removeItem(${i})">Șterge</button>
      </div>
    `;
    list.appendChild(row);
  });
  totalEl.textContent = fmt(total)+' lei';
}

function whatsapp(){
  if(!CART.length) return;
  const lines = CART.map(i=>`• ${i.name} — ${i.qty} x ${i.price} lei`);
  const total = CART.reduce((s,i)=>s+i.qty*i.price,0);
  const msg = `Bună ziua!\nAș dori să comand:\n${lines.join('\n')}\nTotal: ${total} lei\nNume: \nAdresă: \nTelefon: `;
  const url = 'https://wa.me/40744869436?text='+encodeURIComponent(msg);
  window.open(url, '_blank');
}

function email(){
  if(!CART.length) return;
  const lines = CART.map(i=>`• ${i.name} — ${i.qty} x ${i.price} lei`);
  const total = CART.reduce((s,i)=>s+i.qty*i.price,0);
  const body = `Bună ziua,%0D%0A%0D%0AComand:%0D%0A${lines.join('%0D%0A')}%0D%0ATotal: ${total} lei%0D%0ANume:%0D%0AAdresă:%0D%0ATelefon:`;
  window.location.href = `mailto:dealurileuilei@gmail.com?subject=Comandă%20produse&body=${body}`;
}

document.addEventListener('DOMContentLoaded', load);
