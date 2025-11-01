(() => {
  
  const PRODUCTS = [
    { id:1, title:"Smartphone", price:599.99, category:"Electronics", img:"images/mobile.webp" },
    { id:2, title:"Ultra-Slim Laptop", price:799.99, category:"Electronics", img:"images/laptop.webp" },
    { id:3, title:"Noise-Cancelling Headphones", price:129.99, category:"Electronics", img:"images/headphone.webp" },
    { id:4, title:"Running Sports Shoes", price:49.99, category:"Fashion", img:"images/sneakers.webp" },
    { id:5, title:"Men’s Classic Watch", price:89.99, category:"Fashion", img:"images/watch.webp" },
    { id:6, title:"Stylish Cotton T-Shirt", price:19.99, category:"Fashion", img:"images/tshirt.webp" },
    { id:7, title:"Modern Table Lamp", price:34.99, category:"Home", img:"images/tablelamp.webp" },
    { id:8, title:"Blender", price:79.99, category:"Home", img:"images/blender.webp" },
    { id:9, title:"Dining Set (4 pcs)", price:24.99, category:"Home", img:"images/dinning set.webp" },
    { id:10, title:"Hydrating Skincare Cream", price:14.99, category:"Beauty", img:"images/sunscream.webp" },
    { id:11, title:"Luxury Perfume", price:59.99, category:"Beauty", img:"images/perfume.webp" },
    { id:12, title:"Cosmetics Kit", price:39.99, category:"Beauty", img:"images/cometics.webp" },
    { id:13, title:"Yoga Mat", price:12.99, category:"Sports", img:"images/yogamat.webp" },
    { id:14, title:"Portable Speaker", price:34.99, category:"Electronics", img:"images/speakers.webp" },
    { id:15, title:"4K TV", price:129.99, category:"Electronics", img:"images/TV.webp" }
  ];
  
  const state = {
    products: PRODUCTS.slice(),
    cart: JSON.parse(localStorage.getItem('skmart_cart') || '{}'),
    cats: []
  };
  
  const productGrid = document.getElementById('product-grid');
  const sidebarCats = document.getElementById('sidebar-cats');
  const categoryFilters = document.getElementById('category-filters');
  const searchInput = document.getElementById('search-input');
  const cartCount = document.getElementById('cart-count');
  const cartBtn = document.getElementById('cart-btn');
  const modal = document.getElementById('modal');
  const modalBody = document.getElementById('modal-body');
  const closeModal = document.getElementById('close-modal');
  const cartTotal = document.getElementById('cart-total');
  const sortSelect = document.getElementById('sort-select');
  const dotsContainer = document.querySelector('.dots');
  const yearEl = document.getElementById('year');
  
  const el = (s, ctx=document) => ctx.querySelector(s);
  const elAll = (s, ctx=document) => Array.from(ctx.querySelectorAll(s));
  const format = n => n.toLocaleString(undefined, {style:'currency',currency:'USD',maximumFractionDigits:2});

 
  function initCategories(){
    const set = new Set(PRODUCTS.map(p=>p.category));
    state.cats = ['All', ...Array.from(set)];
    state.cats.forEach((c,i)=>{
      const b = document.createElement('button');
      b.textContent = c;
      b.dataset.cat = c;
      if (i===0) b.classList.add('active');
      b.addEventListener('click', onCategoryClick);
      categoryFilters.appendChild(b);
      // clone for sidebar
      const sb = b.cloneNode(true);
      sb.addEventListener('click', onCategoryClick);
      sidebarCats.appendChild(sb);
    });
  }
  
  function renderProducts(list = state.products){
    productGrid.innerHTML = '';
    if (!list.length){
      productGrid.innerHTML = '<p class="muted">No products found.</p>';
      return;
    }
    list.forEach(p => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.innerHTML = `
        <img src="${p.img}" alt="${escapeHtml(p.title)}">
        <h3>${escapeHtml(p.title)}</h3>
        <div class="price">${format(p.price)}</div>
        <div class="card-actions">
          <button class="btn small add" data-id="${p.id}">Add to cart</button>
          <button class="btn small view" data-id="${p.id}">View</button>
        </div>
      `;
      productGrid.appendChild(card);
    });
  }
  
  function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  
  function updateCartCount(){
    const qty = Object.values(state.cart).reduce((a,b)=>a+b,0);
    cartCount.textContent = qty;
  }

  function addToCart(id){
    state.cart[id] = (state.cart[id] || 0) + 1;
    localStorage.setItem('skmart_cart', JSON.stringify(state.cart));
    updateCartCount();
  }

  function renderCart(){
    modalBody.innerHTML = '';
    const ids = Object.keys(state.cart);
    if (!ids.length){
      modalBody.innerHTML = '<p class="muted">Your cart is empty.</p>';
      cartTotal.textContent = format(0);
      return;
    }
    let total = 0;
    ids.forEach(id=>{
      const qty = state.cart[id];
      const p = PRODUCTS.find(x=>x.id==id);
      const row = document.createElement('div');
      row.className = 'cart-row';
      row.innerHTML = `
        <div>
          <div><strong>${escapeHtml(p.title)}</strong></div>
          <div class="muted">${format(p.price)} × ${qty}</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="qty minus" data-id="${id}">-</button>
          <span>${qty}</span>
          <button class="qty plus" data-id="${id}">+</button>
        </div>
      `;
      modalBody.appendChild(row);
      total += p.price * qty;
    });
    cartTotal.textContent = format(total);
  }

  function filterAndRender({category, query} = {}){
    const activeCatBtn = el('#category-filters button.active') || el('#category-filters button');
    const activeCat = category || (activeCatBtn && activeCatBtn.dataset.cat) || 'All';
    const q = typeof query === 'string' ? query : (searchInput.value || '').trim().toLowerCase();
    let list = PRODUCTS.filter(p => activeCat === 'All' ? true : p.category === activeCat);
    if (q) list = list.filter(p => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    // sort
    const s = sortSelect.value;
    if (s === 'price-asc') list.sort((a,b)=>a.price-b.price);
    if (s === 'price-desc') list.sort((a,b)=>b.price-a.price);
    renderProducts(list);
  }

  function onDocumentClick(e){
    if (e.target.matches('.add')) {
      addToCart(e.target.dataset.id);
    }
    if (e.target.matches('#cart-btn') || e.target.closest('#cart-btn')) {
      openModal();
    }
    if (e.target.matches('#close-modal')) closeModalFn();
    if (e.target.matches('.qty.plus')) { addToCart(e.target.dataset.id); renderCart(); updateCartCount(); }
    if (e.target.matches('.qty.minus')) {
      const id = e.target.dataset.id;
      if (state.cart[id] > 1) state.cart[id]--;
      else delete state.cart[id];
      localStorage.setItem('skmart_cart', JSON.stringify(state.cart));
      renderCart(); updateCartCount();
    }
  }

  function onCategoryClick(e){
    const cat = e.currentTarget.dataset.cat;
    elAll('#category-filters button').forEach(b => b.classList.toggle('active', b.dataset.cat === cat));
    elAll('#sidebar-cats button').forEach(b => b.classList.toggle('active', b.dataset.cat === cat));
    filterAndRender({category: cat});
  }

  function init(){
    yearEl.textContent = new Date().getFullYear();
    initCategories();
    renderProducts();
    updateCartCount();

    document.addEventListener('click', onDocumentClick);
    searchInput.addEventListener('input', ()=> filterAndRender());
    sortSelect.addEventListener('change', ()=> filterAndRender());
    closeModal.addEventListener('click', closeModalFn);
    document.addEventListener('keydown', (ev)=>{ if (ev.key === 'Escape') closeModalFn(); });

    initSlider();
  }

  function openModal(){ modal.setAttribute('aria-hidden','false'); renderCart(); }
  function closeModalFn(){ modal.setAttribute('aria-hidden','true'); }
 
  function initSlider(){
    const ROOT = document.getElementById('heroSlider');
    if (!ROOT) return;
    const SLIDES = Array.from(ROOT.querySelectorAll('.slide'));
    const DOTS = dotsContainer;
    DOTS.innerHTML = '';
    SLIDES.forEach((s,i)=>{
      const d = document.createElement('button');
      d.className = 'dot';
      d.dataset.index = i;
      d.setAttribute('aria-label', `Go to slide ${i+1}`);
      if (i===0) d.classList.add('active');
      d.addEventListener('click', ()=> goTo(i));
      DOTS.appendChild(d);
    });
    const navPrev = ROOT.querySelector('[data-action="prev"]');
    const navNext = ROOT.querySelector('[data-action="next"]');
    let active = 0;
    let timer = null;
    let paused = false;

    function show(index){
      SLIDES.forEach((s,i)=> s.classList.toggle('active', i===index));
      Array.from(DOTS.children).forEach((d,i)=> d.classList.toggle('active', i===index));
      active = index;
    }
    function next(){ show((active+1)%SLIDES.length); }
    function prev(){ show((active-1+SLIDES.length)%SLIDES.length); }
    function goTo(i){ show(i); restart(); }
    function start(){ timer = setInterval(()=>{ if (!paused) next(); }, 2000); }
    function stop(){ clearInterval(timer); timer = null; }
    function restart(){ stop(); start(); }

    ROOT.addEventListener('mouseenter', ()=> paused = true);
    ROOT.addEventListener('mouseleave', ()=> paused = false);
    ROOT.addEventListener('focusin', ()=> paused = true);
    ROOT.addEventListener('focusout', ()=> paused = false);

    navPrev?.addEventListener('click', ()=> { prev(); restart(); });
    navNext?.addEventListener('click', ()=> { next(); restart(); });

    show(0);
    start();
  }

const checkoutBtn = document.getElementById("checkout");

function showPopup(message) {
  const popup = document.createElement("div");
  popup.className = "popup-message";
  popup.textContent = message;
  document.body.appendChild(popup);

  setTimeout(() => popup.classList.add("show"), 10);
  setTimeout(() => {
    popup.classList.remove("show");
    setTimeout(() => popup.remove(), 300);
  }, 2500);
}

if (checkoutBtn) {
  checkoutBtn.addEventListener("click", () => {
    const cartData = JSON.parse(localStorage.getItem("skmart_cart") || "{}");
    const ids = Object.keys(cartData);

    if (!ids.length) {
      showPopup("🛒 Your cart is empty. Add some items first!");
      return;
    }
    showPopup("✅ Checkout successful! Thank you for shopping with SkMart!");

    localStorage.removeItem("skmart_cart");
    state.cart = {};
    renderCart();
    updateCartCount();
  });
}
 
  init();

  window.__SkMart = { state, addToCart };
})();
