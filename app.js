
let cart=[];const CART_KEY='cart_v1';let PRODUCTS=[];
function saveCart(){localStorage.setItem(CART_KEY,JSON.stringify(cart));updateCart();}
function addToCart(p){let f=cart.find(x=>x.id==p.id);if(f){f.qty++;}else{cart.push({...p,qty:1});}saveCart();}
function renderProducts(){let grid=document.getElementById('productGrid');grid.innerHTML='';PRODUCTS.forEach(p=>{let el=document.createElement('div');el.className='card';el.innerHTML=`<img src="${p.image}"><h3>${p.name}</h3><div>${p.price} RON</div><button onclick='addToCart(${JSON.stringify(p)})'>Adaugă</button>`;grid.appendChild(el);});}
function updateCart(){document.getElementById('cartCount').textContent=cart.reduce((s,x)=>s+x.qty,0);let items=document.getElementById('cartItems');items.innerHTML='';let tot=0;cart.forEach(x=>{tot+=x.price*x.qty;let d=document.createElement('div');d.textContent=`${x.name} x${x.qty}`;items.appendChild(d);});document.getElementById('cartTotal').textContent=tot+' RON';let txt=encodeURIComponent('Bună ziua! Aș vrea să comand:\n'+cart.map(x=>`${x.name} x${x.qty}`).join('\n')+`\nTotal: ${tot} RON`);document.getElementById('checkoutWA').href='https://wa.me/40744869436?text='+txt;}
document.getElementById('openCart').onclick=()=>document.getElementById('cartDrawer').classList.add('open');
document.getElementById('closeCart').onclick=()=>document.getElementById('cartDrawer').classList.remove('open');
fetch('products.json').then(r=>r.json()).then(d=>{PRODUCTS=d.products;renderProducts();updateCart();});
