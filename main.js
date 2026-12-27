// main.js - include on all pages
const STORE_NAME = "AeroMart";
// CART utilities
const CART_KEY = "ecom_cart_v1";

function getCart(){
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch(e){ return []; }
}
function saveCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartCount(); }
function updateCartCount(){
  const count = getCart().reduce((s,i)=>s + (i.qty||1),0);
  document.querySelectorAll(".cart-count").forEach(el=> el.textContent = count);
  // Update floating cart button count
  const floatingCartCount = document.getElementById("floating-cart-count");
  if(floatingCartCount) floatingCartCount.textContent = count;
}

function createFloatingCartButton(){
  // Check if button already exists
  if(document.getElementById("floating-cart-btn")) return;
  
  const cartButton = document.createElement("button");
  cartButton.id = "floating-cart-btn";
  cartButton.className = "floating-cart-btn";
  cartButton.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 18C5.9 18 5.01 18.9 5.01 20C5.01 21.1 5.9 22 7 22C8.1 22 9 21.1 9 20C9 18.9 8.1 18 7 18ZM1 2V4H3L6.6 11.59L5.25 14.04C5.09 14.32 5 14.65 5 15C5 16.1 5.9 17 7 17H19V15H7.42C7.28 15 7.17 14.89 7.17 14.75L7.2 14.66L8.1 13H15.55C16.3 13 16.96 12.59 17.3 11.97L20.88 5.5C20.96 5.34 21 5.17 21 5C21 4.45 20.55 4 20 4H5.21L4.27 2H1ZM17 18C15.9 18 15.01 18.9 15.01 20C15.01 21.1 15.9 22 17 22C18.1 22 19 21.1 19 20C19 18.9 18.1 18 17 18Z" fill="currentColor"/>
    </svg>
    <span>View Cart</span>
    <span id="floating-cart-count" class="floating-cart-count">0</span>
  `;
  cartButton.addEventListener("click", ()=> location.href = "cart.html");
  document.body.appendChild(cartButton);
  
  // Update count on load
  updateCartCount();
}
function addToCart(item, qty=1, color=null){
  const cart = getCart();
  const found = cart.find(c=>c.id===item.id && (!color || c.color===color));
  if(found) found.qty += qty; else cart.push({...item, qty, color});
  saveCart(cart);
  showAddedToCartMessage();
}
function removeFromCart(id){
  let cart=getCart(); cart = cart.filter(i=> i.id !== id); saveCart(cart);
}
function changeQty(id, qty){
  let cart = getCart();
  const it = cart.find(i=>i.id===id);
  if(!it) return;
  it.qty = Math.max(0, qty);
  cart = cart.filter(i=> i.qty>0);
  saveCart(cart);
}
function cartTotal(){
  const cart = getCart();
  return cart.reduce((s,i)=> s + (i.price * i.qty), 0);
}
function toast(msg){ // small toast
  let el = document.createElement("div");
  el.textContent=msg; el.style.cssText="position:fixed;right:18px;bottom:18px;background:var(--accent);color:#000;padding:10px 14px;border-radius:8px;font-weight:700;z-index:9999";
  document.body.appendChild(el);
  setTimeout(()=> el.style.opacity=0,1500);
  setTimeout(()=>el.remove(),2100);
}

// simple header render (logo, search, cart)
function renderHeader(){
  const root = document.getElementById("site-header");
  if(!root) return;
  root.innerHTML = `
  <div class="header">
  <div class="brand">
    <div class="logo">
      <img src="AeroMart.png" alt="AeroMart Logo">
    </div>
    <div>
      <div style="font-size:14px;color:var(--muted)">${STORE_NAME}</div>
      
    </div>
  </div>

  <div class="search">
    <svg style="width:18px;height:18px;opacity:.7" viewBox="0 0 24 24">
      <path fill="currentColor" d="M9.5 3A6.5 6.5 0 1 1 3 9.5 6.5 6.5 0 0 1 9.5 3m0-2A8.5 8.5 0 1 0 18 9.5 8.5 8.5 0 0 0 9.5 1z"/>
    </svg>
    <input id="site-search" placeholder="Search products, categories..." />
    <button class="btn btn-ghost" id="clear-search">Clear</button>
  </div>

  <div class="header-actions">
  </div>
</div>

  `;
  // event wiring
  document.getElementById("site-search").addEventListener("input", e=>{
    localStorage.setItem("site_search", e.target.value);
    // trigger event for product pages
    window.dispatchEvent(new CustomEvent("site:search", {detail: e.target.value}));
  });
  document.getElementById("clear-search").addEventListener("click", ()=>{
    document.getElementById("site-search").value = "";
    localStorage.removeItem("site_search");
    window.dispatchEvent(new CustomEvent("site:search", {detail: ""}));
  });
  // init value
  const prev = localStorage.getItem("site_search") || "";
  document.getElementById("site-search").value = prev;
  updateCartCount();
  
  // Create floating cart button
  createFloatingCartButton();
}

// Star rating helper
function renderStars(rating){
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  let html = '';
  let starsAdded = 0;
  
  // Add full stars
  for(let i=0; i<fullStars && starsAdded < 5; i++) {
    html += '<span style="color:#ffa500;font-size:16px">★</span>';
    starsAdded++;
  }
  
  // Add half star if needed
  if(hasHalfStar && starsAdded < 5) {
    html += '<span style="color:#ffa500;font-size:16px;opacity:0.5">★</span>';
    starsAdded++;
  }
  
  // Add empty stars to complete 5 stars
  const emptyStars = 5 - starsAdded;
  for(let i=0; i<emptyStars; i++) {
    html += '<span style="color:#ccc;font-size:16px">★</span>';
  }
  
  return html;
}

// products listing renderer
function renderProducts(list, containerSelector){
  const container = document.querySelector(containerSelector);
  if(!container) return;
  container.innerHTML = "";
  list.forEach(p=>{
    const div = document.createElement("div");
    div.className = "card";
    div.style.cursor = "pointer";
    div.innerHTML = `
      <div class="imgwrap" style="cursor:pointer"><img src="${p.img}" alt="${p.title}" class="zoom"></div>
      <h3>${p.title}</h3>
      <div class="price" style="display:flex;align-items:center;gap:4px">$${p.price.toFixed(2)}</div>
      <div class="muted" style="font-size:12px;margin:2px 0;display:flex;align-items:center;gap:4px">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="2"/>
          <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        ${p.sold || 0} sold
      </div>
      <div style="display:flex;align-items:center;gap:4px;margin:4px 0">
        ${renderStars(p.rating || 0)}
        <span style="font-size:12px;color:#666">(${p.reviews || 0})</span>
      </div>
      <div class="actions" style="margin-top:auto;padding-top:12px">
        <button class="btn add-to-cart-btn" data-id="${p.id}" style="width:100%;display:flex;align-items:center;justify-content:center;gap:6px">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-8 2a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          Add to Cart
        </button>
      </div>
    `;
    // Make entire card clickable (except the button)
    div.addEventListener("click", (e)=>{
      if(!e.target.closest(".add-to-cart-btn")){
        openQuick(p);
      }
    });
    // Add to cart button functionality
    const addBtn = div.querySelector(".add-to-cart-btn");
    if(addBtn){
      addBtn.addEventListener("click", (e)=>{
        e.stopPropagation();
        addToCart(p, 1);
      });
    }
    container.appendChild(div);
  });
}

// quick modal with color selection and quantity
function openQuick(p){
  let modal = document.getElementById("quick-modal");
  let selectedColor = null;
  let quantity = 1;
  
  if(!modal){
    modal = document.createElement("div"); 
    modal.className="modal"; 
    modal.id="quick-modal";
    modal.innerHTML = `
      <div class="quick-view-modal" style="position:relative">
        <button class="modal-close-btn">×</button>
        <div class="quick-view-left">
          <img id="qm-img">
        </div>
        <div class="quick-view-right">
          <h2 id="qm-title" style="margin-top:8px"></h2>
          <div id="qm-cat" class="small muted" style="margin:4px 0;display:flex;align-items:center;gap:4px">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div style="display:flex;align-items:center;gap:8px;margin:8px 0">
            <span class="price" id="qm-price" style="display:flex;align-items:center;gap:4px">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
            <span style="font-size:12px;color:#666">|</span>
            <span style="font-size:12px;color:#666;display:flex;align-items:center;gap:4px" id="qm-sold">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="2"/>
                <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
          </div>
          <div style="display:flex;align-items:center;gap:4px;margin:8px 0" id="qm-rating"></div>
          <div style="margin:10px 0">
            <div style="font-weight:600;margin-bottom:6px;color:#1e3c72;font-size:13px;display:flex;align-items:center;gap:6px">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Description:
            </div>
            <p id="qm-desc" style="margin:0;line-height:1.6;color:#2c3e50;font-size:13px;text-align:left"></p>
          </div>
          <div style="margin:10px 0">
            <div style="font-weight:600;margin-bottom:6px;color:#1e3c72;font-size:13px;display:flex;align-items:center;gap:6px">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M2 12h20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <path d="M12 2v20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
              Color:
            </div>
            <div id="qm-colors" class="color-options"></div>
          </div>
          <div style="margin:10px 0">
            <div style="font-weight:600;margin-bottom:6px;color:#1e3c72;font-size:13px;display:flex;align-items:center;gap:6px">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Quantity:
            </div>
            <div class="qty-selector" style="display:flex;align-items:center;gap:12px">
              <button class="btn btn-ghost" id="qm-qty-dec" style="width:40px;height:40px;padding:0;display:flex;align-items:center;justify-content:center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
              </button>
              <input type="number" id="qm-qty" value="1" min="1" style="width:60px;text-align:center;padding:8px;border:2px solid #ddd;border-radius:8px;font-size:16px">
              <button class="btn btn-ghost" id="qm-qty-inc" style="width:40px;height:40px;padding:0;display:flex;align-items:center;justify-content:center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
              </button>
            </div>
          </div>
          <div style="display:flex;gap:10px;margin-top:12px">
            <button class="btn" id="qm-buy-now" style="flex:1;height:40px;font-size:14px;display:flex;align-items:center;justify-content:center;gap:6px">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Buy Now
            </button>
            <button class="btn btn-ghost" id="qm-add" style="height:40px;font-size:14px;display:flex;align-items:center;justify-content:center;gap:6px">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-8 2a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    
    // Close button
    modal.querySelector(".modal-close-btn").addEventListener("click", (e)=> {
      e.stopPropagation();
      modal.classList.remove("open");
      selectedColor = null;
      quantity = 1;
    });
    
    // Close modal when clicking outside
    modal.addEventListener("click", (e)=> {
      if(e.target === modal) {
        modal.classList.remove("open");
        selectedColor = null;
        quantity = 1;
      }
    });
    
    // Prevent closing when clicking inside modal content
    const modalContent = modal.querySelector(".quick-view-modal");
    if(modalContent) {
      modalContent.addEventListener("click", (e)=> {
        e.stopPropagation();
      });
    }
    
    // Quantity controls
    modal.querySelector("#qm-qty-dec").addEventListener("click", (e)=>{
      e.stopPropagation();
      if(quantity > 1) {
        quantity--;
        modal.querySelector("#qm-qty").value = quantity;
      }
    });
    modal.querySelector("#qm-qty-inc").addEventListener("click", (e)=>{
      e.stopPropagation();
      quantity++;
      modal.querySelector("#qm-qty").value = quantity;
    });
    modal.querySelector("#qm-qty").addEventListener("input", (e)=>{
      e.stopPropagation();
      quantity = Math.max(1, parseInt(e.target.value) || 1);
      e.target.value = quantity;
    });
    
    // Buy Now
    modal.querySelector("#qm-buy-now").addEventListener("click", (e)=>{
      e.stopPropagation();
      addToCart(p, quantity, selectedColor);
      modal.classList.remove("open");
      selectedColor = null;
      quantity = 1;
      setTimeout(()=> location.href = "cart.html", 500);
    });
    
    // Add to Cart
    modal.querySelector("#qm-add").addEventListener("click", (e)=>{
      e.stopPropagation();
      addToCart(p, quantity, selectedColor);
      modal.classList.remove("open");
      selectedColor = null;
      quantity = 1;
    });
  }
  
  // Update modal content
  modal.querySelector("#qm-img").src = p.img;
  modal.querySelector("#qm-title").textContent = p.title;
  // Truncate description to first 250 characters for more detail
  const shortDesc = (p.desc || "").length > 250 ? (p.desc.substring(0, 250) + "...") : (p.desc || "");
  modal.querySelector("#qm-desc").textContent = shortDesc;
  modal.querySelector("#qm-cat").textContent = p.category;
  modal.querySelector("#qm-price").textContent = `$${p.price.toFixed(2)}`;
  modal.querySelector("#qm-sold").textContent = `${p.sold || 0} sold`;
  modal.querySelector("#qm-rating").innerHTML = renderStars(p.rating || 0) + ` <span style="font-size:11px;color:#666">(${p.reviews || 0})</span>`;
  
  // Color options
  const colors = ["Red", "Blue", "White", "Green", "Black"];
  const colorMap = {
    "Red": "#ff0000",
    "Blue": "#0000ff", 
    "White": "#ffffff",
    "Green": "#00ff00",
    "Black": "#000000"
  };
  const colorsContainer = modal.querySelector("#qm-colors");
  colorsContainer.innerHTML = "";
  colors.forEach(color => {
    const btn = document.createElement("button");
    btn.className = "color-option";
    btn.style.cssText = `width:45px;height:45px;border-radius:50%;border:3px solid #ccc;background:${colorMap[color]} !important;cursor:pointer;transition:all 0.3s;box-shadow:none !important`;
    btn.dataset.color = color;
    btn.addEventListener("click", (e)=>{
      e.stopPropagation();
      selectedColor = color;
      colorsContainer.querySelectorAll(".color-option").forEach(b=>{
        b.classList.remove("selected");
        b.style.borderColor = "#ccc";
        b.style.borderWidth = "3px";
        b.style.boxShadow = "none";
      });
      btn.classList.add("selected");
      btn.style.borderColor = "#1e3c72";
      btn.style.borderWidth = "4px";
      btn.style.boxShadow = "0 0 0 3px rgba(30, 60, 114, 0.2)";
    });
    colorsContainer.appendChild(btn);
  });
  
  // Reset quantity
  quantity = 1;
  modal.querySelector("#qm-qty").value = 1;
  selectedColor = null;
  colorsContainer.querySelectorAll(".color-option").forEach(b=>{
    b.classList.remove("selected");
    b.style.borderColor = "#ccc";
    b.style.borderWidth = "3px";
    b.style.boxShadow = "none";
  });
  
  modal.classList.add("open");
}

function showAddedToCartMessage(){
  // Remove existing message if any
  const existing = document.getElementById("added-to-cart-msg");
  if(existing) existing.remove();
  
  const msg = document.createElement("div");
  msg.id = "added-to-cart-msg";
  msg.style.cssText = "position:fixed;bottom:100px;left:50%;transform:translateX(-50%);background:rgba(30,60,114,0.95);color:white;padding:16px 28px;border-radius:12px;z-index:10000;display:flex;align-items:center;gap:12px;box-shadow:0 8px 24px rgba(0,0,0,0.4);backdrop-filter:blur(10px)";
  msg.innerHTML = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="flex-shrink:0">
      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" fill="currentColor"/>
    </svg>
    <span style="font-size:15px;font-weight:600">Added to cart successfully!</span>
    <button onclick="location.href='cart.html'" style="background:white;color:#1e3c72;border:none;padding:8px 16px;border-radius:8px;cursor:pointer;font-weight:600;font-size:13px;display:flex;align-items:center;gap:6px;transition:all 0.2s">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7 18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.15.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12L8.1 13h7.45c.75 0 1.41-.41 1.75-1.03L21.7 4H5.21l-.94-2H1zm16 16c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" fill="currentColor"/>
      </svg>
      View Cart
    </button>
  `;
  document.body.appendChild(msg);
  setTimeout(()=> {
    msg.style.opacity = "0";
    msg.style.transition = "opacity 0.3s ease, transform 0.3s ease";
    msg.style.transform = "translateX(-50%) scale(0.9)";
    setTimeout(()=> msg.remove(), 300);
  }, 2500);
}

// search/filter wiring (pages can listen to "site:search" event)
function wireFilters(catSelector, listRendererSelector){
  const catWrap = document.querySelector(catSelector);
  if(!catWrap) return;
  catWrap.innerHTML = CATEGORIES.map(c=>`<button class="btn btn-ghost cat" data-cat="${c}">${c}</button>`).join(" ");
  catWrap.querySelectorAll(".cat").forEach(b=>{
    b.addEventListener("click", ()=> {
      const cat = b.dataset.cat;
      localStorage.setItem("site_cat", cat);
      window.dispatchEvent(new CustomEvent("site:cat", {detail: cat}));
    });
  });
  // handle global search event
  window.addEventListener("site:search", e=>{
    applyFilters(listRendererSelector);
  });
  window.addEventListener("site:cat", e=>{
    applyFilters(listRendererSelector);
  });
}

function applyFilters(renderSelector){
  const q = (localStorage.getItem("site_search") || "").toLowerCase();
  const cat = (localStorage.getItem("site_cat") || "All");
  let filtered = PRODUCTS.filter(p=>{
    if(cat !== "All" && p.category !== cat) return false;
    if(q && !(p.title + p.desc + p.category).toLowerCase().includes(q)) return false;
    return true;
  });
  renderProducts(filtered, renderSelector);
}

// CART PAGE helpers
function renderCartTable(tableSelector, subtotalSelector){
  const container = document.querySelector(tableSelector);
  if(!container) return;
  const cart = getCart();
  if(cart.length===0){ container.innerHTML = "<div class='center small muted'>Your cart is empty.</div>"; document.querySelector(subtotalSelector).textContent = "$0.00"; return; }
  let html = `<table class="table"><thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th><th></th></tr></thead><tbody>`;
  cart.forEach(i=>{
    html += `<tr>
      <td><div style="display:flex;gap:12px;align-items:center"><img src="${i.img}" style="width:64px;height:64px;object-fit:cover;border-radius:8px"><div><strong>${i.title}</strong><div class="small muted">${i.category}</div></div></div></td>
      <td><div class="qty"><button class="btn btn-ghost dec" data-id="${i.id}">-</button><div>${i.qty}</div><button class="btn btn-ghost inc" data-id="${i.id}">+</button></div></td>
      <td>$${i.price.toFixed(2)}</td>
      <td>$${(i.price * i.qty).toFixed(2)}</td>
      <td><button class="btn btn-ghost rem" data-id="${i.id}">Remove</button></td>
    </tr>`;
  });
  html += `</tbody></table>`;
  container.innerHTML = html;
  document.querySelector(subtotalSelector).textContent = "$" + cartTotal().toFixed(2);

  container.querySelectorAll(".inc").forEach(b=> b.addEventListener("click", ()=>{ changeQty(Number(b.dataset.id), findQty(b.dataset.id)+1); renderCartTable(tableSelector, subtotalSelector); }));
  container.querySelectorAll(".dec").forEach(b=> b.addEventListener("click", ()=>{ changeQty(Number(b.dataset.id), Math.max(1, findQty(b.dataset.id)-1)); renderCartTable(tableSelector, subtotalSelector); }));
  container.querySelectorAll(".rem").forEach(b=> b.addEventListener("click", ()=>{ removeFromCart(Number(b.dataset.id)); renderCartTable(tableSelector, subtotalSelector); }));
}
function findQty(id){
  const cart = getCart(); const it = cart.find(c=>c.id===Number(id)); return it?it.qty:0;
}

// product details page
function renderProductDetails(id, targetSelector){
  const p = PRODUCTS.find(x=> x.id === Number(id));
  if(!p) { document.querySelector(targetSelector).innerHTML = "<div>Product not found</div>"; return; }
  document.querySelector(targetSelector).innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px">
      <div><img src="${p.img}" style="width:100%;height:420px;object-fit:cover;border-radius:12px" class="zoom"></div>
      <div>
        <h2>${p.title}</h2>
        <div class="muted">${p.category}</div>
        <h3 style="margin-top:8px" class="price">$${p.price.toFixed(2)}</h3>
        <p class="small" style="margin-top:12px">${p.desc}</p>
        <div style="margin-top:14px" class="row">
          <button class="btn" id="pd-add">Add to cart</button>
          <a class="btn btn-ghost" href="cart.html">Go to cart</a>
        </div>
      </div>
    </div>
  `;
  document.getElementById("pd-add").addEventListener("click", ()=> addToCart(p,1));
}

// on load
document.addEventListener("DOMContentLoaded", ()=>{
  renderHeader();
  updateCartCount();
});

