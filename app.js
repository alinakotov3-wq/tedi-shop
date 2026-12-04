const products = [
  {id:1,name:"Runner One",category:"Обувь",price:2890,tag:"NEW",symbol:"01",desc:"Кроссовки / графит"},
  {id:2,name:"Urban High",category:"Обувь",price:3490,tag:"BEST",symbol:"02",desc:"Кеды / чёрный"},
  {id:3,name:"Cargo Motion",category:"Штаны",price:2190,tag:"",symbol:"03",desc:"Карго / оливковый"},
  {id:4,name:"Wide Denim",category:"Штаны",price:1990,tag:"NEW",symbol:"04",desc:"Джинсы / washed black"},
  {id:5,name:"Core Jacket",category:"Куртки",price:4290,tag:"LIMITED",symbol:"05",desc:"Куртка / чёрный"},
  {id:6,name:"Puffer North",category:"Куртки",price:4990,tag:"",symbol:"06",desc:"Пуховик / графит"},
  {id:7,name:"Essential Hoodie",category:"Худи",price:1790,tag:"BEST",symbol:"07",desc:"Худи / charcoal"},
  {id:8,name:"Heavy Oversize",category:"Худи",price:1890,tag:"NEW",symbol:"08",desc:"Худи / stone"},
  {id:9,name:"Daily Tee",category:"Футболки",price:890,tag:"",symbol:"09",desc:"Футболка / white"},
  {id:10,name:"Logo Cap",category:"Аксессуары",price:690,tag:"",symbol:"10",desc:"Кепка / black"},
  {id:11,name:"Cross Bag",category:"Аксессуары",price:1190,tag:"NEW",symbol:"11",desc:"Сумка / black"},
  {id:12,name:"Basic Tee",category:"Футболки",price:790,tag:"",symbol:"12",desc:"Футболка / black"}
];
const $ = s => document.querySelector(s);
let cart = JSON.parse(localStorage.getItem("tediCart") || "[]");
let currentCategory = "Все";
let authMode = "login";
let currentUser = null;
const money = n => new Intl.NumberFormat("uk-UA").format(n) + " ₴";
function saveCart(){localStorage.setItem("tediCart",JSON.stringify(cart));renderCart()}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function renderProducts(){
  const shown=products.filter(p=>currentCategory==="Все"||p.category===currentCategory);
  $("#catalogTitle").textContent=currentCategory.toUpperCase();
  $("#productCount").textContent=shown.length+" ПОЗИЦИЙ";
  $("#products").innerHTML=shown.map(p=>`<article class="product-card"><div class="product-image"><span class="product-symbol">${p.symbol}</span>${p.tag?`<span class="product-tag">${p.tag}</span>`:""}<button class="add-btn" data-add="${p.id}" aria-label="Добавить ${p.name}">+</button></div><div class="product-info"><div><h3>${p.name}</h3><p>${p.category} · ${p.desc}</p></div><span class="price">${money(p.price)}</span></div></article>`).join("");
}
function renderCart(){
  const count=cart.reduce((s,i)=>s+i.qty,0), total=cart.reduce((s,i)=>s+i.price*i.qty,0);
  $("#cartCount").textContent=count;$("#drawerCount").textContent=`(${count})`;$("#cartTotal").textContent=money(total);$("#checkoutTotal").textContent=money(total);
  $("#cartItems").innerHTML=cart.length?cart.map(i=>`<div class="cart-row"><div><h4>${i.name}</h4><p>${i.category} · ${money(i.price)}</p><div class="quantity"><button data-qty="${i.id}" data-delta="-1">−</button><span>${i.qty}</span><button data-qty="${i.id}" data-delta="1">+</button></div></div><div><strong>${money(i.price*i.qty)}</strong><br><button class="remove" data-remove="${i.id}">Удалить</button></div></div>`).join(""):`<p class="muted" style="padding:35px 0">Корзина пока пуста. Добавь что-нибудь из каталога.</p>`;
  $("#checkoutBtn").disabled=!cart.length;$("#checkoutBtn").style.opacity=cart.length?1:.45;
}
function openPanel(el){$("#overlay").classList.add("show");el.classList.add("open")}
function closePanels(){$("#overlay").classList.remove("show");document.querySelectorAll(".drawer,.modal").forEach(x=>x.classList.remove("open"))}
$("#products").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(!b)return;const p=products.find(x=>x.id===+b.dataset.add);const old=cart.find(x=>x.id===p.id);old?old.qty++:cart.push({...p,qty:1});saveCart();toast("Добавлено в корзину")});
$("#categories").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;currentCategory=b.dataset.category;document.querySelectorAll(".category").forEach(x=>x.classList.toggle("active",x===b));renderProducts()});
$("#cartItems").addEventListener("click",e=>{const q=e.target.closest("[data-qty]"),r=e.target.closest("[data-remove]");if(q){const item=cart.find(x=>x.id===+q.dataset.qty);item.qty+=+q.dataset.delta;if(item.qty<=0)cart=cart.filter(x=>x.id!==item.id);saveCart()}if(r){cart=cart.filter(x=>x.id!==+r.dataset.remove);saveCart()}});
$("#cartBtn").onclick=()=>openPanel($("#cartDrawer"));
$("#accountBtn").onclick=()=>{openPanel($("#accountModal"));refreshAccount()};
$("#menuBtn").onclick=()=>$("#nav").classList.toggle("open");
$("#overlay").onclick=closePanels;document.querySelectorAll("[data-close]").forEach(b=>b.onclick=closePanels);
$("#checkoutBtn").onclick=()=>{if(!cart.length)return;$("#checkoutMessage").textContent="";openPanel($("#checkoutModal"))};
document.querySelectorAll("[data-auth]").forEach(b=>b.onclick=()=>{authMode=b.dataset.auth;document.querySelectorAll("[data-auth]").forEach(x=>x.classList.toggle("active",x===b));$("#nameLabel").classList.toggle("hidden",authMode!=="register");$("#authSubmit").textContent=authMode==="login"?"Войти":"Создать аккаунт";$("#authMessage").textContent=""});
async function api(path,options={}){const res=await fetch("/api/"+path,{...options,headers:{"Content-Type":"application/json",...(options.headers||{})},credentials:"same-origin"});const data=await res.json().catch(()=>({error:"Ошибка ответа сервера"}));if(!res.ok)throw new Error(data.error||"Ошибка запроса");return data}
async function refreshAccount(){try{const d=await api("me");currentUser=d.user;showAccount()}catch{currentUser=null;showAuth()}}
function showAuth(){$("#authForms").classList.remove("hidden");$("#accountInfo").classList.add("hidden");$("#authTitle").textContent="Твой аккаунт"}
function showAccount(){$("#authForms").classList.add("hidden");$("#accountInfo").classList.remove("hidden");$("#authTitle").textContent="Привет, "+currentUser.name;$("#accountInfo").innerHTML=`<p class="muted">${currentUser.email}</p><h3>Твои заказы</h3><div id="ordersList" class="muted">Загружаем...</div><button class="button button-light full" id="logoutBtn">Выйти</button>`;api("orders").then(d=>{$("#ordersList").innerHTML=d.orders.length?d.orders.map(o=>`<p>Заказ #${o.id} · ${money(o.total)} · ${o.status}</p>`).join(""):"Пока заказов нет"}).catch(()=>{$("#ordersList").textContent="Не удалось загрузить заказы"});$("#logoutBtn").onclick=async()=>{await api("logout",{method:"POST",body:"{}"});currentUser=null;showAuth()}}
$("#authForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);const payload={email:f.get("email"),password:f.get("password"),name:f.get("name")};try{const d=await api(authMode,{method:"POST",body:JSON.stringify(payload)});currentUser=d.user;showAccount();toast(authMode==="login"?"Вход выполнен":"Аккаунт создан")}catch(err){$("#authMessage").textContent=err.message}};
$("#checkoutForm").onsubmit=async e=>{e.preventDefault();if(!cart.length)return;const f=new FormData(e.target);const payload={customer:{fullName:f.get("fullName"),phone:f.get("phone"),email:f.get("email"),address:f.get("address"),payment:f.get("payment")},items:cart.map(i=>({id:i.id,qty:i.qty}))};try{const d=await api("orders",{method:"POST",body:JSON.stringify(payload)});cart=[];saveCart();$("#checkoutMessage").textContent=`Заказ №${d.orderId} принят! Мы свяжемся с вами для подтверждения.`;e.target.reset();toast("Заказ отправлен")}catch(err){$("#checkoutMessage").textContent=err.message}};
renderProducts();renderCart();refreshAccount();
