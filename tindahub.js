'use strict';

var SUPABASE_URL = 'https://qojnmnplzoybzwhxgryq.supabase.co';
var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFvam5tbnBsem95Ynp3aHhncnlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4MjkxMjAsImV4cCI6MjA5NDQwNTEyMH0.wLmLr45Zj5QG9kawhbKWhKLdIkwJX924dR0AQDqc2E8';
var _supabaseReady = false;

window.addEventListener('error', function(e) {
  console.warn('GLOBAL ERROR:', e.error ? e.error.stack : e.message);
  if (e.message && e.message.indexOf('clipboard') >= 0) {
    toast('Browser extension conflict. Please disable extensions and reload.');
  }
});

function sb() {
  return window.supabaseClient;
}

function initSupabase() {
  if (window.supabaseClient) return Promise.resolve();
  try {
    window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: false, flowType: 'implicit' },
      realtime: { params: { eventsPerSecond: 10 } }
    });
    _supabaseReady = true;
  } catch (e) {
    console.warn('Supabase init failed:', e);
  }
  return Promise.resolve();
}



var LOCATIONS = [
  'Tagbilaran City','Rajah Sikatuna Ave Cor H Zamora St, Cor Alfonso L. Uy St, Dampas Dist, Tagbilaran City, 6300 Bohol','Cogon, Tagbilaran',
  'Dampas, Tagbilaran','Manga, Tagbilaran','Poblacion I, Tagbilaran',
  'Poblacion II, Tagbilaran','Dao, Tagbilaran','Booy, Tagbilaran'
];

var TAGBILARAN_MARKETS = [
  { name:'Tagbilaran City Central Public Market', address:'Rajah Sikatuna Ave Cor H Zamora St, Cor Alfonso L. Uy St, Dampas Dist, Tagbilaran City, 6300 Bohol', area:'Dampas Dist', lat:9.6572, lng:123.8545, type:'Main Market', stalls:120, distance:'0.2 km', img:'https://lh3.googleusercontent.com/gps-cs-s/APNQkAFIP6mCizKtI01FAx1BPdepBrdLOIXAHcGw1HH4vUjOI_Cmrr_26V5YJoYs3ukntj9gkTEY3pDcYfuBHafR6lFp5eIse4acfVgZ0rzMLFh5-hna0jIWcO7e2e59fvXie4uvg0gVLmL_YDdW=s680-w680-h510-rw', accent:'#1a5c2a', desc:'Tagbilaran\'s largest market - fish, meat, vegetables, rice & dry goods all under one roof.', badge:'Main Market' },
  { name:'Causeway Seafood Market', address:'Causeway Rd, Tagbilaran City', area:'Bool', lat:9.6505, lng:123.8605, type:'Fish & Seafood', stalls:45, distance:'0.8 km', img:'https://media.philstar.com/photos/2024/07/02/8-2_2024-07-02_21-34-33.jpg', accent:'#0e5a8c', desc:'Fresh bangus, tilapia, hipon, and squid straight from Bohol Strait - restocked every morning.', badge:'Seafood Hub' },
  { name:'Cogon Market', address:'Cogon, Tagbilaran City', area:'Cogon', lat:9.6620, lng:123.8480, type:'Vegetables', stalls:60, distance:'1.2 km', img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT9WMtWBSbJo-L-phSRvMmxljfSOYNtYYrOUQ&s', accent:'#226622', desc:'The go-to spot for farm-fresh pechay, sitaw, kamatis, and seasonal Bohol vegetables.', badge:'Vegetables' },
  { name:'Manga Public Market', address:'Manga, Tagbilaran City', area:'Manga', lat:9.6710, lng:123.8580, type:'Night Market', stalls:55, distance:'2.1 km', img:'https://lh3.googleusercontent.com/gps-cs-s/APNQkAGGfo2r1BFF5Shy_Dq6YMNnzi6nApfWuwpi25GW1vYGZDiD7ZEAiGRwHZiLzWeNvjffGOOfia0GaW-39DXKEl4r0lEaKHP7vicM1xW08x2vJlUQ0x-tQeaal-q5wpSsi3B1yKXn=s680-w680-h510-rw', accent:'#2a1a5c', desc:'Tagbilaran\'s most popular evening market - street food, kakanin, snacks & local delicacies.', badge:'Night Market' }
];

var CATEGORY_IMAGE_MAP = {
  fish: 'https://www.mosaicnorthafrica.com/wp-content/uploads/2022/09/IMG_2030-scaled-e1664370188241.jpg',
  vegetables: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1200&q=85',
  rice: 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=1200&q=85',
  meat: 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=1200&q=85',
  Eggs: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=1200&q=85',
  kakanin: 'https://cdn.sanity.io/images/f3knbc2s/production/08253a025ac131d304f32ead20e90560bee717d8-2500x1600.jpg?auto=format',
  fruits: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=1200&q=85',
  market: 'https://www.trvst.world/wp-content/uploads/2023/04/egg-farming-production.jpg'
};

var CATEGORY_META = {
  Fish: { label:'Fresh Fish & Seafood', desc:'Straight from Tagbilaran port - bangus, tilapia, hipon & more', color:'rgba(14,90,140,.55)' },
  Vegetables: { label:'Fresh Vegetables', desc:'Farm-fresh pechay, kamatis, sitaw & seasonal greens', color:'rgba(22,100,40,.55)' },
  Rice: { label:'Rice & Grains', desc:'Sinandomeng, Dinorado & premium rice varieties', color:'rgba(120,80,20,.55)' },
  Meat: { label:'Fresh Meat & Chicken', desc:'Pork, chicken & beef - freshly butchered daily', color:'rgba(140,30,30,.55)' },
  Eggs: { label:'Eggs', desc:'Native eggs, banana chips & local Bohol favorites', color:'rgba(160,90,10,.55)' },
  Kakanin: { label:'Kakanin & Rice Cakes', desc:'Bibingka, puto, cassava cake & traditional sweets', color:'rgba(100,40,100,.55)' },
  Fruits: { label:'Fresh Fruits', desc:'Native bananas, mangoes & tropical fruits', color:'rgba(20,110,60,.55)' }
};

var PRODUCT_IMAGE_MAP = {
  bangus:'https://www.tasteatlas.com/images/ingredients/50bafe8df1934a449c24f8e973439249.jpg',
  tilapia:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSSsBOQf6Y_BaBCoI3Px1qN2HjLUTLeL-LBvw&s',
  galunggong:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUk-FZJ7nr6JgPTPpbekTeeHWFOl2eDAgeQA&s',
  hipon:'https://ph-test-11.slatic.net/p/cb5193b13f712d6a1e00f23bbb2eec80.jpg',
  squid:'https://upload.wikimedia.org/wikipedia/commons/2/24/Jagalchi_Market_-_Squid_Stall.JPG',
  'pechay tagalog':'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRilEJzu8ETL56dDbaGVFGLLwTM7EoKjpg9wQ&s',
  kamatis:'https://upload.wikimedia.org/wikipedia/bcl/1/14/Kamatis_.jpg',
  'talbos ng kamote':'https://pinoyhyper.com/cdn/shop/files/download_29_a05a7593-ddbd-4d08-92e1-413c75f1f1e5.png?v=1756155456',
  sitaw:'https://pindotlang.com/cdn/shop/products/vgm_sitaw_d043b225-c8ec-4d9f-b0ea-9cf22e245d1c.jpg?v=1666320216',
  sayote:'https://cdn.britannica.com/86/218886-050-3CFD0AC9/chayote-fruit-Sechium-edule.jpg',
  'pork liempo':'https://pacificbay.com.ph/cdn/shop/products/pork-belly-liempo-sliced-688862.jpg?v=1776301884',
  'chicken wings':'https://assets.tendercuts.in/product/C/H/ec648622-2e91-4a53-b22a-35c0900aca70.jpg',
  'pork tadyang':'https://deligoodph.com/cdn/shop/collections/DSC06525_1200x1200.jpg?v=1603524321',
  'sinandomeng rice':'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=1200&q=85',
  'dinorado rice':'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1200&q=85',
  'native eggs':'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSS18D3WO5UHjrZghU2Zwdi3FcESe12x1-uCQ&s',
  'native banana':'https://gcp-na-images.contentstack.com/v3/assets/bltea6093859af6183b/blt9892cb9ad84d55e0/6998c90ca97fc076cca7498b/banana.jpg?branch=production&width=3840&quality=75&auto=webp&crop=3:2s',
  bibingka:'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Bibingka.jpg/250px-Bibingka.jpg',
  puto:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQEPQib70h_7hgA_4x0oKwcrC5Btd5hYt2Whw&s',
  'cassava cake':'https://bakeandsavor.com/wp-content/uploads/2025/05/Homemade-Cassava-Cake-Recipe.jpg'
};

var SELLER_CATEGORY_MAP = { 'Manong Bert': 'fish', 'Aling Nena': 'vegetables', 'Kuya Jun': 'meat', "Inday's Kakanin": 'kakanin' };

var allProducts = [], selectedProduct = null, qty = 1, activeCategory = 'all';
var cartItems = [], cartCount = 0, user = null, userProfile = null;
var toastTimer = null, progressTimer = null, searchDebounce = null;
var deliveryMode = 'pickup', activePage = 'home';
var activeChat = null, chatUnsub = null;

function normalizeCategoryKey(c) { return String(c).toLowerCase().trim(); }
function normalizeProductKey(n) { return String(n).toLowerCase().trim(); }
function getCategoryImage(c) { return CATEGORY_IMAGE_MAP[normalizeCategoryKey(c)] || CATEGORY_IMAGE_MAP.market; }
function getProductImage(p) { return PRODUCT_IMAGE_MAP[normalizeProductKey(p.name || p.product_name)] || getCategoryImage(p.category); }
function getSellerImage(s) {
  var keys = Object.keys(SELLER_CATEGORY_MAP);
  for (var i = 0; i < keys.length; i++) {
    if (s.indexOf(keys[i]) >= 0) return getCategoryImage(SELLER_CATEGORY_MAP[keys[i]]);
  }
  return getCategoryImage('market');
}

function progressStart() {
  var bar = document.getElementById('progressBar');
  bar.style.width = '0';
  bar.classList.add('running');
  var w = 0;
  progressTimer = setInterval(function() {
    w = Math.min(w + Math.random() * 12, 85);
    bar.style.width = w + '%';
  }, 120);
}
function progressDone() {
  clearInterval(progressTimer);
  var bar = document.getElementById('progressBar');
  bar.style.width = '100%';
  setTimeout(function() { bar.classList.remove('running'); bar.style.width = '0'; }, 400);
}
function btnLoad(btn, label) {
  if (!label) label = '';
  if (!btn) return;
  btn._orig = btn.innerHTML;
  btn.innerHTML = '<span class="spinner"></span> ' + label;
  btn.disabled = true;
}
function btnRestore(btn) {
  if (!btn || !btn._orig) return;
  btn.innerHTML = btn._orig;
  btn.disabled = false;
}
function toast(msg, duration) {
  if (!duration) duration = 2500;
  var el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function() { el.classList.remove('show'); }, duration);
}
function stars(val) {
  val = Math.round(val);
  return '\u2605'.repeat(val) + '\u2606'.repeat(5 - val);
}
function animCount(el, target) {
  var cur = 0;
  var step = Math.ceil(target / 20);
  var t = setInterval(function() {
    cur = Math.min(cur + step, target);
    el.textContent = cur;
    if (cur >= target) clearInterval(t);
  }, 40);
}



function switchPage(page, navEl) {
  activePage = page;
  var tnavs = document.querySelectorAll('.tnav');
  for (var i = 0; i < tnavs.length; i++) tnavs[i].classList.remove('active');
  if (navEl) { navEl.classList.add('active'); }
  else { var e = document.getElementById('tnav-' + page); if (e) e.classList.add('active'); }
  var pvs = document.querySelectorAll('.page-view');
  for (var j = 0; j < pvs.length; j++) pvs[j].classList.remove('active');
  var t = document.getElementById('page-' + page);
  if (t) t.classList.add('active');
  var rp = document.getElementById('rightPanel');
  if (rp) rp.style.display = (page === 'home') ? 'block' : 'none';
  if (page === 'orders') renderOrdersPage();
  if (page === 'chat') renderChatPage();
  if (page === 'account') renderAccountPage();
}

function setGreeting() {
  var h = new Date().getHours();
  var g = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  var el = document.getElementById('heroTitle');
  if (el) el.textContent = g + '! What do you need from palengke today?';
}

async function loadProducts() {
  progressStart();
  document.getElementById('freshGrid').innerHTML = '<div class="skeleton sk-card"></div><div class="skeleton sk-card"></div>';
  document.getElementById('deliveryGrid').innerHTML = '<div class="skeleton sk-row"></div><div class="skeleton sk-row"></div><div class="skeleton sk-row"></div><div class="skeleton sk-row"></div>';
  try {
    var res = await sb().from('products').select('*, stalls(id, name, area)').order('id');
    if (!res.error && res.data) {
      allProducts = res.data.map(function(p) {
        return {
          product_id: p.id, product_name: p.name, category: p.category,
          price: parseFloat(p.price), unit: p.unit, freshness_score: p.freshness_score,
          stock_qty: p.stock_qty, is_featured: p.is_featured ? 1 : 0,
          emoji: '', stall_name: (p.stalls && p.stalls.name) || '', stall_id: p.stall_id,
          rating_avg: parseFloat(p.rating_avg), total_reviews: p.total_reviews,
          area: (p.stalls && p.stalls.area) || ''
        };
      });
    }
  } catch (e) { console.warn('loadProducts error:', e); }
  progressDone();
  var stallCount = 0;
  var seen = {};
  for (var i = 0; i < allProducts.length; i++) {
    if (!seen[allProducts[i].stall_id]) { seen[allProducts[i].stall_id] = true; stallCount++; }
  }
  var sEl = document.getElementById('sStalls');
  var pEl = document.getElementById('sProducts');
  if (sEl) animCount(sEl, stallCount);
  if (pEl) animCount(pEl, allProducts.length);
  renderFresh(allProducts);
  renderDelivery(allProducts);
  if (allProducts.length > 0) loadSelectedProduct(allProducts[0]);
}

function renderFresh(products) {
  var featured = [];
  for (var i = 0; i < products.length; i++) {
    if (products[i].is_featured == 1) featured.push(products[i]);
  }
  var top2 = featured.length >= 2 ? featured.slice(0, 2) : products.slice(0, 2);
  var html = '';
  for (var j = 0; j < top2.length; j++) {
    var p = top2[j];
    html += '<div class="fc" onclick="loadSelectedProduct(' + JSON.stringify(p).replace(/"/g, '&quot;') + ')" style="animation-delay:' + (j * 0.07) + 's">';
    html += '<div class="fc-img"><img class="fc-image" src="' + getProductImage(p) + '" alt="' + p.product_name + '">';
    html += (p.is_featured == 1 ? '<div class="fc-tag">Top Rated</div>' : '');
    html += '</div><div class="fc-body">';
    html += '<div class="fc-name">' + p.stall_name + '</div>';
    html += '<div class="fc-stars">' + stars(p.rating_avg || 4.5) + '</div>';
    html += '<div class="fc-rating">' + (p.rating_avg || 4.5).toFixed(1) + ' \u00b7 ' + (p.total_reviews || 0) + '+ ratings</div>';
    html += '<div class="fc-bot"><div class="fc-loc">\ud83d\udccd ' + (p.area || 'Tagbilaran') + '</div>';
    html += '<button class="btn-add" onclick="event.stopPropagation(); addToCart(' + p.product_id + ', this)">+ADD</button>';
    html += '</div></div></div>';
  }
  document.getElementById('freshGrid').innerHTML = html;
}

function renderDelivery(products) {
  var slice = products.slice(0, 4);
  var html = '';
  for (var i = 0; i < slice.length; i++) {
    var p = slice[i];
    html += '<div class="dc" onclick="loadSelectedProduct(' + JSON.stringify(p).replace(/"/g, '&quot;') + ')">';
    html += '<img class="dc-thumb" src="' + getProductImage(p) + '" alt="' + p.product_name + '">';
    html += '<div class="dc-body">';
    html += '<div class="dc-price">\u20b1' + p.price + '/' + p.unit + '</div>';
    html += '<div class="dc-name">' + p.product_name + '</div>';
    html += '<div class="dc-stars">' + stars(p.rating_avg || 4.5) + ' <span class="dc-rating-num">' + (p.rating_avg || 4.5).toFixed(1) + '</span></div>';
    html += '<div class="freshbar"><div class="freshbar-fill" style="width:' + p.freshness_score + '%"></div></div>';
    html += '<div class="dc-stock">\u2705 ' + p.stock_qty + ' ' + (p.unit === 'kg' ? 'fresh' : p.unit) + '</div>';
    html += '</div>';
    html += '<button class="btn-dadd" onclick="event.stopPropagation(); addToCart(' + p.product_id + ', this)">ADD</button>';
    html += '</div>';
  }
  document.getElementById('deliveryGrid').innerHTML = html;
}

function loadSelectedProduct(p) {
  if (typeof p === 'string') { try { p = JSON.parse(p); } catch (e) { return; } }
  if (!p) return;
  selectedProduct = p;
  qty = 1;
  document.getElementById('rpContent').innerHTML =
    '<div class="rp-skeleton">' +
    '<div class="skeleton" style="height:185px;border-radius:14px"></div>' +
    '<div class="skeleton" style="height:22px;width:58%;margin-top:12px"></div>' +
    '<div class="skeleton" style="height:30px;width:44%;margin-top:8px"></div>' +
    '<div class="skeleton" style="height:62px;margin-top:10px"></div>' +
    '<div class="skeleton" style="height:74px;margin-top:8px"></div>' +
    '<div class="skeleton" style="height:44px;margin-top:8px"></div></div>';
  setTimeout(async function() {
    try {
      var reviews = [];
      var rres = await sb().from('reviews').select('*').eq('product_id', p.product_id).order('created_at', { ascending: false }).limit(10);
      if (!rres.error && rres.data) reviews = rres.data;
      var rv = reviews.map(function(r) {
        return {
          full_name: r.full_name || 'Guest',
          rating: r.rating,
          comment: r.comment || '',
          time: r.created_at ? new Date(r.created_at).toLocaleDateString() : ''
        };
      });
      var nearby = [];
      for (var i = 0; i < allProducts.length; i++) {
        if (allProducts[i].stall_id == p.stall_id && allProducts[i].product_id != p.product_id) nearby.push(allProducts[i]);
      }
      renderProductDetail(p, nearby.slice(0, 3), rv);
    } catch (e) { console.warn('loadReviews error:', e); }
  }, 380);
}



function renderProductDetail(p, nearby, reviews) {
  if (!nearby) nearby = [];
  if (!reviews) reviews = [];
  var ratingVal = parseFloat(p.rating_avg || 4.5);
  var dots = '';
  for (var i = 1; i <= 3; i++) dots += '<span class="dot' + (i > qty ? ' e' : '') + '"></span>';
  var nearbyHtml = '';
  if (nearby.length > 0) {
    nearbyHtml += '<div class="nearby-title">More from this Stall</div>';
    for (var j = 0; j < nearby.length; j++) {
      var n = nearby[j];
      nearbyHtml += '<div class="nearby-item" onclick="loadSelectedProduct(' + JSON.stringify(n).replace(/"/g, '&quot;') + ')">';
      nearbyHtml += '<img class="nearby-thumb" src="' + getProductImage(n) + '" alt="' + n.product_name + '">';
      nearbyHtml += '<div class="nearby-info"><div class="nearby-name">' + n.product_name + '</div>';
      nearbyHtml += '<div class="nearby-price">\u20b1' + n.price + '/' + n.unit + '</div>';
      nearbyHtml += '<div class="freshbar" style="margin:3px 0"><div class="freshbar-fill" style="width:' + n.freshness_score + '%"></div></div>';
      nearbyHtml += '<div class="nearby-stock">\u2705 ' + n.stock_qty + ' ' + n.unit + '</div></div>';
      nearbyHtml += '<button class="btn-nb" onclick="event.stopPropagation(); addToCart(' + n.product_id + ', this)">ADD</button></div>';
    }
  }
  var reviewsHtml = '';
  for (var k = 0; k < reviews.length; k++) {
    var r = reviews[k];
    reviewsHtml += '<div class="review-item">';
    reviewsHtml += '<div class="rv-head"><div class="rv-avatar">' + (r.full_name || 'A')[0] + '</div>';
    reviewsHtml += '<div class="rv-meta"><span class="rv-name">' + r.full_name + '</span><span class="rv-time">' + (r.time || '') + '</span></div>';
    reviewsHtml += '<span class="rv-stars">' + '\u2605'.repeat(r.rating || 5) + '\u2606'.repeat(5 - (r.rating || 5)) + '</span></div>';
    reviewsHtml += '<div class="rv-comment">' + (r.comment || '') + '</div></div>';
  }
  var starsHtml = '';
  for (var s = 1; s <= 5; s++) starsHtml += '<span class="rv-star-opt" data-val="' + s + '" onclick="setRvStar(' + p.product_id + ',' + s + ')">\u2605</span>';

  document.getElementById('rpContent').innerHTML =
    '<div style="animation:fadeUp .3s ease both">' +
    '<div class="pd-img"><img class="pd-image" src="' + getProductImage(p) + '" alt="' + p.product_name + '"></div>' +
    '<div class="pd-title">' + p.product_name + '</div>' +
    '<div class="pd-price">\u20b1' + p.price + '<small>/' + p.unit + '</small></div>' +
    '<div class="seller-row">' +
    '<div class="seller-avi"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg></div>' +
    '<div><div class="seller-name">' + p.stall_name + '</div>' +
    '<div class="seller-stars">' + stars(ratingVal) + '</div>' +
    '<div class="seller-rev">' + (p.total_reviews || 0) + '+ reviews \u00b7 ' + (p.area || 'Tagbilaran') + '</div></div></div>' +
    '<div class="fresh-card">' +
    '<div class="fresh-top"><span class="fresh-score">' + p.freshness_score + '</span><span class="fresh-label">Very Fresh</span>' +
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 0 1 10 10c0 5.52-4.48 10-10 10S2 17.52 2 12c0-2.76 1.12-5.26 2.93-7.07"/><path d="M12 8v4l3 3"/></svg></div>' +
    '<div class="fresh-bar"><div class="fresh-bar-fill" style="width:' + p.freshness_score + '%"></div></div>' +
    '<div class="fresh-meta"><span>' + p.stock_qty + ' ' + p.unit + ' available</span><span>Restocked 2h ago</span></div></div>' +
    '<div class="qty-section">' +
    '<div class="qty-header"><span>Quantity</span><span style="color:var(--text-muted)">' + qty + ' ' + p.unit + '</span></div>' +
    '<div class="qty-row">' +
    '<button class="qty-btn" onclick="changeQty(-1)">\u2212</button>' +
    '<span class="qty-num" id="pdQty">' + qty + '</span>' +
    '<div class="qty-dots" id="pdDots">' + dots + '</div>' +
    '<span class="qty-unit">' + p.unit + '</span>' +
    '<button class="qty-btn" onclick="changeQty(1)">+</button></div></div>' +
    '<div class="action-row">' +
    '<button class="btn-chat" onclick="openChatWithSeller(\'' + p.stall_name.replace(/'/g, "\\'") + '\', ' + p.stall_id + ')">' +
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right:5px;vertical-align:middle"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>Chat Seller</button>' +
    '<button class="btn-cart-add" id="pdCartBtn" onclick="addToCartFromPanel()">Add to Cart \u20b1<span id="pdTotal">' + p.price + '</span></button></div>' +
    nearbyHtml +
    '<div class="rv-section">' +
    '<div class="rv-section-head"><span class="nearby-title" style="margin:0">Reviews</span><span class="rv-count">' + reviews.length + ' review' + (reviews.length !== 1 ? 's' : '') + '</span></div>' +
    reviewsHtml +
    '<div class="rv-write-box" id="rvWriteBox_' + p.product_id + '">' +
    '<div class="rv-write-title">Leave a Review</div>' +
    '<div class="rv-star-pick" id="rvStars_' + p.product_id + '">' + starsHtml + '</div>' +
    '<textarea class="rv-textarea" id="rvText_' + p.product_id + '" placeholder="Share your experience with this product..." rows="3"></textarea>' +
    '<button class="rv-submit-btn" onclick="submitReview(' + p.product_id + ')">Post Review</button></div></div></div>';
}

var _rvRatings = {};
function setRvStar(pid, val) {
  _rvRatings[pid] = val;
  var c = document.getElementById('rvStars_' + pid);
  if (!c) return;
  var stars = c.querySelectorAll('.rv-star-opt');
  for (var i = 0; i < stars.length; i++) {
    stars[i].classList.toggle('selected', parseInt(stars[i].dataset.val) <= val);
  }
}

async function submitReview(pid) {
  var rating = _rvRatings[pid] || 0;
  var textEl = document.getElementById('rvText_' + pid);
  var text = textEl ? textEl.value.trim() : '';
  if (!rating) { toast('Please pick a star rating first!'); return; }
  if (!text) { toast('Please write a comment before posting.'); return; }
  try {
    var session = await sb().auth.getSession();
    if (!session || !session.data || !session.data.session || !session.data.session.user) {
      toast('Please login to post a review.');
      openLogin();
      return;
    }
    var uid = session.data.session.user.id;
    var result = await sb().from('reviews').insert({ product_id: pid, user_id: uid, rating: rating, comment: text });
    if (result.error) { toast(result.error.message); return; }
    toast('Review posted! Thank you!');
    if (selectedProduct && selectedProduct.product_id == pid) {
      var nearby = [];
      for (var i = 0; i < allProducts.length; i++) {
        if (allProducts[i].stall_id == selectedProduct.stall_id && allProducts[i].product_id != selectedProduct.product_id) nearby.push(allProducts[i]);
      }
      var newR = await sb().from('reviews').select('*').eq('product_id', pid).order('created_at', { ascending: false }).limit(10);
      var nrv = (newR.data || []).map(function(r) {
        return { full_name: (userProfile && userProfile.full_name) || 'Guest', rating: r.rating, comment: r.comment || '', time: 'Just now' };
      });
      renderProductDetail(selectedProduct, nearby.slice(0, 3), nrv);
    }
  } catch (e) { console.warn(e); }
}

function changeQty(d) {
  qty = Math.max(1, Math.min(20, qty + d));
  var qEl = document.getElementById('pdQty');
  var tEl = document.getElementById('pdTotal');
  var dEl = document.getElementById('pdDots');
  if (qEl) qEl.textContent = qty;
  if (tEl && selectedProduct) tEl.textContent = (selectedProduct.price * qty).toFixed(0);
  if (dEl) {
    var html = '';
    for (var i = 1; i <= 3; i++) html += '<span class="dot' + (i > qty ? ' e' : '') + '"></span>';
    dEl.innerHTML = html;
  }
}

async function loadCart() {
  if (!user) { cartItems = []; cartCount = 0; updateCartBadge(0); return; }
  try {
    var res = await sb().from('cart_items').select('*, products(*)');
    if (res.data) {
      cartItems = res.data.map(function(c) {
        var pr = c.products || {};
        return {
          product_id: pr.id, product_name: pr.name,
          price: parseFloat(pr.price), unit: pr.unit,
          stall_name: pr.stall_name || '', stall_id: pr.stall_id,
          quantity: c.quantity, emoji: ''
        };
      });
      cartCount = 0;
      for (var i = 0; i < cartItems.length; i++) cartCount += cartItems[i].quantity;
      updateCartBadge(cartCount);
    }
  } catch (e) { console.warn('loadCart error:', e); }
}

function updateCartBadge(n) {
  var badge = document.getElementById('cartBadge');
  if (badge) badge.textContent = n;
}

async function addToCart(productId, btnEl) {
  if (!user) { toast('Please login to add items.'); openLogin(); return; }
  var p = null;
  for (var i = 0; i < allProducts.length; i++) { if (allProducts[i].product_id == productId) { p = allProducts[i]; break; } }
  if (!p) return;
  if (btnEl) btnLoad(btnEl);
  progressStart();
  try {
    var session = await sb().auth.getSession();
    var uid = session && session.data && session.data.session ? session.data.session.user.id : null;
    if (!uid) { progressDone(); if (btnEl) btnRestore(btnEl); return; }
    var existing = null;
    for (var j = 0; j < cartItems.length; j++) { if (cartItems[j].product_id == productId) { existing = cartItems[j]; break; } }
    if (existing) {
      await sb().from('cart_items').upsert({ user_id: uid, product_id: productId, quantity: existing.quantity + 1 }, { onConflict: 'user_id,product_id' });
      existing.quantity++;
    } else {
      await sb().from('cart_items').insert({ user_id: uid, product_id: productId, quantity: 1 });
      cartItems.push({ product_id: p.product_id, product_name: p.product_name, price: p.price, unit: p.unit, stall_name: p.stall_name, stall_id: p.stall_id, quantity: 1, emoji: '' });
    }
    cartCount = 0;
    for (var k = 0; k < cartItems.length; k++) cartCount += cartItems[k].quantity;
    updateCartBadge(cartCount);
    toast(p.product_name + ' added to cart!');
    renderCartBody();
  } catch (e) { console.warn('addToCart error:', e); }
  progressDone();
  if (btnEl) btnRestore(btnEl);
}



async function addToCartFromPanel() {
  if (!selectedProduct) return;
  if (!user) { toast('Please login to add items.'); openLogin(); return; }
  var btn = document.getElementById('pdCartBtn');
  btnLoad(btn, '');
  progressStart();
  try {
    var session = await sb().auth.getSession();
    var uid = session && session.data && session.data.session ? session.data.session.user.id : null;
    if (!uid) { progressDone(); return; }
    await sb().from('cart_items').upsert({ user_id: uid, product_id: selectedProduct.product_id, quantity: qty }, { onConflict: 'user_id,product_id' });
    var existing = null;
    for (var i = 0; i < cartItems.length; i++) { if (cartItems[i].product_id == selectedProduct.product_id) { existing = cartItems[i]; break; } }
    if (existing) existing.quantity += qty;
    else cartItems.push({ product_id: selectedProduct.product_id, product_name: selectedProduct.product_name, price: selectedProduct.price, unit: selectedProduct.unit, stall_name: selectedProduct.stall_name, stall_id: selectedProduct.stall_id, quantity: qty, emoji: '' });
    cartCount = 0;
    for (var j = 0; j < cartItems.length; j++) cartCount += cartItems[j].quantity;
    updateCartBadge(cartCount);
    toast(selectedProduct.product_name + ' x ' + qty + ' added!');
    renderCartBody();
  } catch (e) { console.warn(e); }
  progressDone();
  btnRestore(btn);
}

function openCart() {
  document.getElementById('cartBg').classList.add('open');
  document.getElementById('cartPanel').classList.add('open');
  renderCartBody();
}
function closeCart() {
  document.getElementById('cartBg').classList.remove('open');
  document.getElementById('cartPanel').classList.remove('open');
}
function renderCartBody() {
  var body = document.getElementById('cartBody');
  var foot = document.getElementById('cartFoot');
  if (!cartItems || !cartItems.length) {
    body.innerHTML = '<div class="empty-state"><span>\ud83d\uded2</span><p>Your cart is empty</p></div>';
    if (foot) foot.style.display = 'none';
    return;
  }
  var total = 0;
  for (var i = 0; i < cartItems.length; i++) total += cartItems[i].price * cartItems[i].quantity;
  var html = '';
  for (var j = 0; j < cartItems.length; j++) {
    var item = cartItems[j];
    html += '<div class="cart-item" id="ci_' + item.product_id + '">';
    html += '<img class="ci-emoji" src="' + getProductImage(item) + '" alt="' + item.product_name + '">';
    html += '<div class="ci-info"><div class="ci-name">' + item.product_name + '</div><div class="ci-stall">\ud83d\udccd ' + item.stall_name + '</div>';
    html += '<div class="ci-price">\u20b1' + item.price + '/' + item.unit + '</div></div>';
    html += '<div class="ci-ctrl"><button class="ci-btn" onclick="updateCartQty(' + item.product_id + ',' + (item.quantity - 1) + ')">\u2212</button>';
    html += '<span class="ci-qty">' + item.quantity + '</span>';
    html += '<button class="ci-btn" onclick="updateCartQty(' + item.product_id + ',' + (item.quantity + 1) + ')">+</button></div>';
    html += '<span class="ci-total">\u20b1' + (item.price * item.quantity).toFixed(2) + '</span>';
    html += '<button class="ci-rm" onclick="removeFromCart(' + item.product_id + ')" title="Remove">\u2715</button></div>';
  }
  body.innerHTML = html;
  var totalEl = document.getElementById('cartTotal');
  if (totalEl) totalEl.textContent = '\u20b1' + total.toFixed(2);
  if (foot) foot.style.display = 'block';
}

async function updateCartQty(pid, newQty) {
  try {
    var session = await sb().auth.getSession();
    var uid = session && session.data && session.data.session ? session.data.session.user.id : null;
    if (newQty <= 0) {
      cartItems = cartItems.filter(function(i) { return i.product_id != pid; });
      if (uid) await sb().from('cart_items').delete().eq('user_id', uid).eq('product_id', pid);
    } else {
      for (var i = 0; i < cartItems.length; i++) { if (cartItems[i].product_id == pid) { cartItems[i].quantity = newQty; break; } }
      if (uid) await sb().from('cart_items').upsert({ user_id: uid, product_id: pid, quantity: newQty }, { onConflict: 'user_id,product_id' });
    }
    cartCount = 0;
    for (var j = 0; j < cartItems.length; j++) cartCount += cartItems[j].quantity;
    updateCartBadge(cartCount);
    renderCartBody();
  } catch (e) { console.warn(e); }
}

async function removeFromCart(pid) {
  var el = document.getElementById('ci_' + pid);
  if (el) { el.style.opacity = '.4'; el.style.transition = '.2s'; }
  cartItems = cartItems.filter(function(i) { return i.product_id != pid; });
  cartCount = 0;
  for (var i = 0; i < cartItems.length; i++) cartCount += cartItems[i].quantity;
  updateCartBadge(cartCount);
  renderCartBody();
  toast('Item removed from cart.');
  try {
    var session = await sb().auth.getSession();
    var uid = session && session.data && session.data.session ? session.data.session.user.id : null;
    if (uid) await sb().from('cart_items').delete().eq('user_id', uid).eq('product_id', pid);
  } catch (e) {}
}

function openCheckout() {
  if (!cartItems.length) { toast('Cart is empty!'); return; }
  if (!user) { closeCart(); openLogin(); toast('Please login to checkout.'); return; }
  deliveryMode = 'pickup';
  var total = 0;
  for (var i = 0; i < cartItems.length; i++) total += cartItems[i].price * cartItems[i].quantity;
  var itemsHtml = '';
  for (var j = 0; j < cartItems.length; j++) {
    var i2 = cartItems[j];
    itemsHtml += '<div class="co-item-row"><span><img class="co-thumb" src="' + getProductImage(i2) + '" alt="' + i2.product_name + '"> ' + i2.product_name + ' x ' + i2.quantity + '</span><span>\u20b1' + (i2.price * i2.quantity).toFixed(2) + '</span></div>';
  }
  document.getElementById('coBody').innerHTML =
    '<div class="co-grid">' +
    '<div class="co-opt selected" id="co_pickup" onclick="setDelivery(\'pickup\')"><div class="co-icon">\ud83c\udfaa</div><strong>Pick-up</strong><small>Get at the stall</small></div>' +
    '<div class="co-opt" id="co_delivery" onclick="setDelivery(\'delivery\')"><div class="co-icon">\ud83d\udef5</div><strong>Delivery</strong><small>+\u20b140 flat fee</small></div></div>' +
    '<div id="addrWrap" style="display:none"><div class="field"><label>Delivery Address *</label><input type="text" id="coAddr" placeholder="Enter your address in Tagbilaran..." autocomplete="off" data-1p-ignore></div></div>' +
    '<div class="field"><label>Order Notes <small>(optional)</small></label><input type="text" id="coNotes" placeholder="e.g. Please slice the fish" autocomplete="off"></div>' +
    '<div class="co-items">' + itemsHtml + '</div>' +
    '<div class="co-total"><span>Total <span id="coFeeNote">(free pickup)</span></span><span id="coTotal">\u20b1' + total.toFixed(2) + '</span></div>' +
    '<button class="btn-place" id="placeBtn" onclick="placeOrder()">\ud83c\udf89 Place Order</button>';
  document.getElementById('coBg').classList.add('open');
  document.getElementById('coModal').classList.add('open');
}
function setDelivery(mode) {
  deliveryMode = mode;
  document.getElementById('co_pickup').classList.toggle('selected', mode === 'pickup');
  document.getElementById('co_delivery').classList.toggle('selected', mode === 'delivery');
  document.getElementById('addrWrap').style.display = mode === 'delivery' ? 'block' : 'none';
  var base = 0;
  for (var i = 0; i < cartItems.length; i++) base += cartItems[i].price * cartItems[i].quantity;
  var fee = mode === 'delivery' ? 40 : 0;
  var tEl = document.getElementById('coTotal');
  var nEl = document.getElementById('coFeeNote');
  if (tEl) tEl.textContent = '\u20b1' + (base + fee).toFixed(2);
  if (nEl) nEl.textContent = mode === 'delivery' ? '(+\u20b140 delivery)' : '(free pickup)';
}

function donePlacing(btn) {
  progressDone();
  btnRestore(btn);
}

async function placeOrder() {
  var btn = document.getElementById('placeBtn');
  var addrEl = document.getElementById('coAddr');
  var addr = addrEl ? addrEl.value.trim() : '';
  var notesEl = document.getElementById('coNotes');
  var notes = notesEl ? notesEl.value.trim() : '';
  if (deliveryMode === 'delivery' && !addr) { toast('Please enter a delivery address.'); return; }
  if (!_supabaseReady || !window.supabaseClient) {
    toast('Supabase is still connecting. Please wait a moment and try again.');
    return;
  }
  btnLoad(btn, 'Placing order...');
  progressStart();
  try {
    var session = await sb().auth.getSession()
    var uid = session && session.data && session.data.session ? session.data.session.user.id : null;
    if (!uid) { donePlacing(btn); toast('Please login first.'); return; }
    var total = 0;
    for (var i = 0; i < cartItems.length; i++) total += cartItems[i].price * cartItems[i].quantity;
    if (deliveryMode === 'delivery') total += 40;
    var stallId = cartItems[0] ? cartItems[0].stall_id : null;
    var result = await sb().from('orders').insert({
      user_id: uid, stall_id: stallId, mode: deliveryMode,
      delivery_address: addr || null, notes: notes || null,
      total: total, status: 'placed', track_step: 1
    }).select('id').single();
    if (!result.error && result.data) {
      var orderItems = [];
      for (var j = 0; j < cartItems.length; j++) {
        orderItems.push({
          order_id: result.data.id, product_id: cartItems[j].product_id,
          product_name: cartItems[j].product_name,
          quantity: cartItems[j].quantity, price: cartItems[j].price
        });
      }
      await sb().from('order_items').insert(orderItems);
      await sb().from('cart_items').delete().eq('user_id', uid);
      cartItems = []; cartCount = 0; updateCartBadge(0);
      closeCheckout(); closeCart();
      toast('Order placed! Check your orders.');
      setTimeout(function() { switchPage('orders', null); }, 1200);
    } else {
      toast((result.error && result.error.message) || 'Order failed.');
    }
  } catch (e) {
    console.warn('placeOrder error:', e);
    toast('Error: ' + (e.message || 'unknown'));
  }
  donePlacing(btn);
}

function closeCheckout() {
  document.getElementById('coBg').classList.remove('open');
  document.getElementById('coModal').classList.remove('open');
}

var activeOrderFilter = 'all';
var liveOrders = [];

async function renderOrdersPage() {
  var container = document.getElementById('ordersContent');
  if (!user) {
    container.innerHTML = '<div style="padding:24px"><div class="acct-guest" style="padding:60px 20px"><div class="acct-guest-icon-wrap"><svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="var(--brand-mid)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg></div><div class="acct-guest-title">No orders yet</div><div class="acct-guest-sub">Login to view and track your orders from Tagbilaran markets.</div><button class="btn-login-big" onclick="openLogin()">Login / Register</button></div></div>';
    return;
  }
  if (isAdmin()) { renderAdminOrders(); return; }
  try {
    var session = await sb().auth.getSession();
    var uid = session && session.data && session.data.session ? session.data.session.user.id : null;
    if (!uid) return;
    var res = await sb().from('orders').select('*, order_items(*)').eq('user_id', uid).order('created_at', { ascending: false });
    liveOrders = (res.data || []).map(function(o) {
      var items = (o.order_items || []).map(function(i) { return { name: i.product_name, qty: i.quantity, price: parseFloat(i.price) }; });
      return {
        id: 'TH-' + o.id,
        date: new Date(o.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        stall: '', status: o.status, items: items,
        total: parseFloat(o.total), mode: o.mode, trackStep: o.track_step
      };
    });
  } catch (e) { console.warn(e); }
  var filters = [
    {key:'all',label:'All Orders'}, {key:'placed',label:'Placed'},
    {key:'confirmed',label:'Confirmed'}, {key:'preparing',label:'Preparing'},
    {key:'delivered',label:'Delivered'}, {key:'cancelled',label:'Cancelled'}
  ];
  var filtered = activeOrderFilter === 'all' ? liveOrders : liveOrders.filter(function(o) { return o.status === activeOrderFilter; });
  var fHtml = '';
  for (var i = 0; i < filters.length; i++) {
    fHtml += '<button class="ofil-btn' + (filters[i].key === activeOrderFilter ? ' active' : '') + '" onclick="setOrderFilter(\'' + filters[i].key + '\')">' + filters[i].label + '</button>';
  }
  var oHtml = '';
  if (!filtered.length) {
    oHtml = '<div class="empty-state"><span>\ud83d\udced</span><p>No ' + (activeOrderFilter === 'all' ? '' : activeOrderFilter) + ' orders yet</p></div>';
  } else {
    for (var j = 0; j < filtered.length; j++) oHtml += renderOrderCard(filtered[j], j);
  }
  container.innerHTML = '<div class="orders-page">' +
    '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">' +
    '<div><h2 class="ph-title">My Orders</h2><p class="ph-sub" style="margin-top:2px">Track your orders from Tagbilaran City markets</p></div>' +
    '<button class="btn-nb" onclick="switchPage(\'home\',null);filterCat(\'all\',null)" style="white-space:nowrap">+ New Order</button></div>' +
    '<div class="orders-filters">' + fHtml + '</div>' + oHtml + '</div>';
}
function setOrderFilter(f) { activeOrderFilter = f; renderOrdersPage(); }



function renderOrderCard(o, idx) {
  var statusColors = { pending:'status-pending', placed:'status-placed', confirmed:'status-confirmed', preparing:'status-preparing', ready:'status-ready', delivered:'status-delivered', cancelled:'status-cancelled' };
  var statusLabels = { pending:'Pending', placed:'Placed', confirmed:'Confirmed', preparing:'Preparing', ready:'Ready for Pickup', delivered:'Delivered', cancelled:'Cancelled' };
  var steps = ['Placed','Confirmed','Preparing','Ready','Delivered'];
  var trackHtml = '<div class="order-track">';
  for (var i = 0; i < steps.length; i++) {
    trackHtml += '<div class="ot-step"><div class="ot-dot' + (i < o.trackStep ? ' done' : (i === o.trackStep ? ' active' : '')) + '">' + (i < o.trackStep ? '\u2713' : (i + 1)) + '</div><div class="ot-label">' + steps[i] + '</div></div>';
  }
  trackHtml += '</div>';
  var itemsHtml = '';
  for (var j = 0; j < o.items.length; j++) itemsHtml += '<div class="oc-item-chip">' + o.items[j].name + ' x' + o.items[j].qty + '</div>';
  var totalStr = typeof o.total.toFixed === 'function' ? o.total.toFixed(2) : o.total;
  return '<div class="order-card" style="animation-delay:' + (idx * 0.06) + 's">' +
    '<div class="oc-top"><div><div class="oc-id">' + o.id + '</div><div class="oc-date">' + o.date + ' \u00b7 ' + (o.mode === 'delivery' ? 'Delivery' : 'Pickup') + '</div></div>' +
    '<span class="order-status ' + (statusColors[o.status] || 'status-placed') + '">' + (statusLabels[o.status] || o.status) + '</span></div>' +
    (o.status !== 'cancelled' && o.status !== 'delivered' ? trackHtml : '') +
    '<div class="oc-items">' + itemsHtml + '</div>' +
    '<div class="oc-footer"><div><div class="oc-total">\u20b1' + totalStr + '</div><div class="oc-stall">' + (o.stall || 'Tagbilaran Market') + '</div></div>' +
    '<div class="oc-actions">' +
    (o.status === 'delivered' ? '<button class="oc-btn oc-btn-outline" onclick="toast(\'Review coming soon!\')">Rate Order</button>' : '') +
    (o.status !== 'delivered' && o.status !== 'cancelled' ? '<button class="oc-btn oc-btn-outline" onclick="toast(\'Contacting seller...\')">Contact Seller</button>' : '') +
    '</div></div></div>';
}

function renderChatPage() {
  var container = document.getElementById('chatContent');
  if (!user) {
    container.innerHTML = '<div class="acct-guest" style="padding:80px 20px"><div class="acct-guest-icon-wrap"><svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="var(--brand-mid)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></div><div class="acct-guest-title">Chat with Sellers</div><div class="acct-guest-sub">Login to message sellers directly from Tagbilaran City markets.</div><button class="btn-login-big" onclick="openLogin()">Login to Chat</button></div>';
    return;
  }
  container.style.height = 'calc(100vh - var(--topbar-h) - 36px)';
  container.innerHTML = '<div class="chat-layout">' +
    '<div class="chat-list"><div class="chat-list-head"><span class="chat-list-title">Messages</span>' +
    '<button class="cw-btn" title="New conversation" onclick="toast(\'New conversation coming soon!\')">' +
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></button></div>' +
    '<div class="chat-search"><input class="chat-search-input" placeholder="Search conversations..." oninput="filterChats(this.value)"></div>' +
    '<div id="chatConvList"></div></div>' +
    '<div class="chat-window" id="chatWindow"><div class="empty-state" style="padding:40px"><span>\ud83d\udcac</span><p>Select a conversation</p></div></div></div>';
  loadConversations();
}

async function loadConversations() {
  try {
    var session = await sb().auth.getSession();
    var uid = session && session.data && session.data.session ? session.data.session.user.id : null;
    if (!uid) return;
    var res = await sb().from('conversations').select('id, seller_id, stall_id, created_at').or('buyer_id.eq.' + uid + ',seller_id.eq.' + uid).order('created_at', { ascending: false });
    if (res.data && res.data.length > 0) {
      activeChat = { id: res.data[0].id, seller: 'Seller', area: '', online: true, unread: 0, messages: [], convId: res.data[0].id };
      document.getElementById('chatConvList').innerHTML = '<div class="chat-conv active" onclick="openChatConv(' + res.data[0].id + ')"><div class="cc-avi"><span class="cc-online"></span></div><div class="cc-info"><div class="cc-name">Seller</div><div class="cc-last">Tap to view messages</div></div><div class="cc-meta"><span class="cc-time"></span></div></div>';
      openChatConv(res.data[0].id);
    } else {
      document.getElementById('chatConvList').innerHTML = '<div class="empty-state" style="padding:30px"><p>No conversations yet</p></div>';
    }
  } catch (e) { console.warn(e); }
}

async function openChatConv(convId) {
  if (chatUnsub) { chatUnsub(); chatUnsub = null; }
  try {
    var session = await sb().auth.getSession();
    var uid = session && session.data && session.data.session ? session.data.session.user.id : null;
    if (!uid) return;
    var cr = await sb().from('conversations').select('*').eq('id', convId).single();
    if (cr.error || !cr.data) return;
    activeChat = { id: cr.data.id, seller: 'Seller', area: '', online: true, unread: 0, messages: [], convId: cr.data.id };
    var mr = await sb().from('messages').select('*').eq('conversation_id', convId).order('created_at', { ascending: true });
    var msgs = (mr.data || []).map(function(m) {
      return { sender: m.sender_id === uid ? 'me' : 'seller', text: m.text, time: new Date(m.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) };
    });
    activeChat.messages = msgs;
    document.getElementById('chatWindow').innerHTML = renderChatWindow(activeChat);
    scrollChatToBottom();
    if (_supabaseReady && window.supabaseClient) {
      chatUnsub = window.supabaseClient.channel('chat-' + convId)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'conversation_id=eq.' + convId }, function(payload) {
          var m = payload.new;
          if (m.sender_id !== uid) {
            var el = document.getElementById('chatMsgs');
            if (!el) return;
            var d = document.createElement('div');
            d.className = 'chat-msg recv';
            d.style.animation = 'fadeUp .25s ease both';
            d.innerHTML = '<div class="msg-bubble">' + m.text + '</div><div class="msg-time">just now</div>';
            el.appendChild(d);
            scrollChatToBottom();
          }
        }).subscribe();
    }
  } catch (e) { console.warn(e); }
}

function renderChatWindow(conv) {
  var msgsHtml = '';
  for (var i = 0; i < conv.messages.length; i++) {
    var m = conv.messages[i];
    msgsHtml += '<div class="chat-msg ' + (m.sender === 'me' ? 'sent' : 'recv') + '"><div class="msg-bubble">' + m.text + '</div><div class="msg-time">' + m.time + '</div></div>';
  }
  return '<div class="chat-win-head"><div class="cw-avi"></div>' +
    '<div><div class="cw-name">Seller \u00b7 Tagbilaran</div><div class="cw-status"><span class="online-dot"></span>Online now</div></div>' +
    '<div class="cw-actions"><button class="cw-btn" title="Call seller" onclick="toast(\'Calling seller...\')">' +
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg></button></div></div>' +
    '<div class="chat-messages" id="chatMsgs"><div class="chat-date-div">Today</div>' + msgsHtml + '</div>' +
    '<div class="chat-input-area"><textarea class="chat-input" id="chatInput" placeholder="Type a message..." rows="1"' +
    ' onkeydown="if(event.key===\'Enter\'&&!event.shiftKey){event.preventDefault();sendChatMsg()}"' +
    ' oninput="autoResizeChat(this)"></textarea>' +
    '<button class="chat-send" title="Send" onclick="sendChatMsg()">' +
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button></div>';
}
function autoResizeChat(el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 100) + 'px'; }

async function sendChatMsg() {
  var input = document.getElementById('chatInput');
  var text = input ? input.value.trim() : '';
  if (!text || !activeChat || !activeChat.convId) return;
  try {
    var session = await sb().auth.getSession();
    var uid = session && session.data && session.data.session ? session.data.session.user.id : null;
    if (!uid) return;
    var now = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    input.value = ''; input.style.height = 'auto';
    var el = document.getElementById('chatMsgs');
    if (el) {
      var d = document.createElement('div');
      d.className = 'chat-msg sent';
      d.innerHTML = '<div class="msg-bubble">' + text + '</div><div class="msg-time">' + now + '</div>';
      el.appendChild(d);
      scrollChatToBottom();
    }
    await sb().from('messages').insert({ conversation_id: activeChat.convId, sender_id: uid, text: text });
  } catch (e) { console.warn(e); }
}
function scrollChatToBottom() { setTimeout(function() { var m = document.getElementById('chatMsgs'); if (m) m.scrollTop = m.scrollHeight; }, 60); }
function filterChats(q) {
  var el = document.getElementById('chatConvList');
  if (!el) return;
  el.innerHTML = activeChat
    ? '<div class="chat-conv active" onclick="openChatConv(' + activeChat.convId + ')"><div class="cc-avi"><span class="cc-online"></span></div><div class="cc-info"><div class="cc-name">Seller</div><div class="cc-last">Conversation</div></div></div>'
    : '<div class="empty-state" style="padding:30px"><p>No conversations</p></div>';
}



async function openChatWithSeller(stallName, stallId) {
  if (!user) { openLogin(); toast('Please login to chat with sellers.'); return; }
  try {
    var session = await sb().auth.getSession();
    var uid = session && session.data && session.data.session ? session.data.session.user.id : null;
    if (!uid) return;
    var res = await sb().from('conversations').select('id').eq('buyer_id', uid).eq('stall_id', stallId).maybeSingle();
    if (res.data) {
      if (chatUnsub) { chatUnsub(); chatUnsub = null; }
      activeChat = { convId: res.data.id };
      switchPage('chat', document.getElementById('tnav-chat'));
      setTimeout(function() { openChatConv(res.data.id); }, 200);
    } else {
      toast('Starting new conversation...');
      switchPage('chat', document.getElementById('tnav-chat'));
    }
  } catch (e) { console.warn(e); }
}

function renderAccountPage() {
  var container = document.getElementById('accountContent');
  if (!user) {
    container.innerHTML = '<div class="account-page"><div class="acct-guest">' +
      '<div class="acct-guest-icon-wrap"><svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="var(--brand-mid)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>' +
      '<div class="acct-guest-title">Welcome to TindaHub!</div>' +
      '<div class="acct-guest-sub">Login or register to access your account, track orders, and chat with sellers in Tagbilaran City.</div>' +
      '<button class="btn-login-big" onclick="openLogin()">Login / Register</button></div>' +
      '<div class="acct-section"><div class="acct-sect-head"><svg class="ash-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg><span class="ash-title">About TindaHub</span></div>' +
      '<div class="acct-link"><svg class="acct-link-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>' +
      '<div><div class="acct-link-text">Tagbilaran City, Bohol</div><div class="acct-link-sub">Serving local palengke buyers and sellers</div></div><span class="acct-link-arrow">\u203a</span></div>' +
      '<div class="acct-link" onclick="toast(\'Support: 0917-TINDAHUB\')"><svg class="acct-link-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' +
      '<div><div class="acct-link-text">Customer Support</div><div class="acct-link-sub">Available 6AM to 8PM daily</div></div><span class="acct-link-arrow">\u203a</span></div></div></div>';
    return;
  }
  var totalOrders = liveOrders.length;
  var deliveredOrders = 0;
  for (var i = 0; i < liveOrders.length; i++) { if (liveOrders[i].status === 'delivered') deliveredOrders++; }
  var totalSpent = 0;
  for (var j = 0; j < liveOrders.length; j++) totalSpent += parseFloat(liveOrders[j].total) || 0;
  var name = userProfile ? userProfile.full_name : (user.email ? user.email.split('@')[0] : 'User');
  container.innerHTML = '<div class="account-page">' +
    '<div class="acct-profile-card"><div class="apc-avatar"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>' +
    '<div class="apc-info"><div class="apc-name">' + name + '</div><div class="apc-role">' + user.email + '</div><div class="apc-email">Tagbilaran City, Bohol</div>' +
    '<span class="apc-badge">' + (userProfile && userProfile.role === 'seller' ? 'Seller Account' : 'Buyer Account') + '</span></div></div>' +
    '<div class="acct-stats-grid"><div class="astat-card"><div class="astat-val">' + totalOrders + '</div><div class="astat-lbl">Total Orders</div></div>' +
    '<div class="astat-card"><div class="astat-val">' + deliveredOrders + '</div><div class="astat-lbl">Delivered</div></div>' +
    '<div class="astat-card"><div class="astat-val">\u20b1' + totalSpent.toFixed(0) + '</div><div class="astat-lbl">Total Spent</div></div></div>' +
    '<div class="acct-section"><div class="acct-sect-head"><svg class="ash-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg><span class="ash-title">My Shopping</span></div>' +
    '<div class="acct-link" onclick="openCart()"><svg class="acct-link-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>' +
    '<div><div class="acct-link-text">My Cart</div><div class="acct-link-sub">' + cartCount + ' item' + (cartCount !== 1 ? 's' : '') + ' in cart</div></div><span class="acct-link-arrow">\u203a</span></div>' +
    '<div class="acct-link" onclick="switchPage(\'orders\',document.getElementById(\'tnav-orders\'))"><svg class="acct-link-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>' +
    '<div><div class="acct-link-text">My Orders</div><div class="acct-link-sub">' + totalOrders + ' orders</div></div><span class="acct-link-arrow">\u203a</span></div>' +
    '<div class="acct-link" onclick="toast(\'Reviews coming soon!\')"><svg class="acct-link-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' +
    '<div><div class="acct-link-text">My Reviews</div><div class="acct-link-sub">Rate your past orders</div></div><span class="acct-link-arrow">\u203a</span></div></div>' +
    '<div class="acct-section"><div class="acct-sect-head"><svg class="ash-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg><span class="ash-title">Account Settings</span></div>' +
    '<div class="acct-link" onclick="openLocationModal()"><svg class="acct-link-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>' +
    '<div><div class="acct-link-text">Manage Addresses</div><div class="acct-link-sub">Tagbilaran City, Bohol</div></div><span class="acct-link-arrow">\u203a</span></div>' +
    '<div class="acct-link danger" onclick="doLogout()"><svg class="acct-link-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>' +
    '<div><div class="acct-link-text">Logout</div></div><span class="acct-link-arrow">\u203a</span></div></div></div>';
}

function openNotifs() {
  document.getElementById('notifBg').classList.add('open');
  document.getElementById('notifPanel').classList.add('open');
  document.getElementById('notifBadge').textContent = '0';
  document.getElementById('notifBody').innerHTML = '<div class="empty-state"><span>\ud83d\udd14</span><p>No notifications yet</p></div>';
}
function closeNotifs() {
  document.getElementById('notifBg').classList.remove('open');
  document.getElementById('notifPanel').classList.remove('open');
}

function openNearbyMap() {
  document.getElementById('mapBg').classList.add('open');
  document.getElementById('mapModal').classList.add('open');
  var mapBody = document.getElementById('mapBody');
  var marketsHtml = '';
  for (var i = 0; i < TAGBILARAN_MARKETS.length; i++) {
    var m = TAGBILARAN_MARKETS[i];
    marketsHtml += '<div class="market-card" onclick="filterBarangay(\'' + m.area.replace(/'/g, "\\'") + '\');closeNearbyMap()">' +
      '<div class="mc-img-wrap"><img class="mc-img" src="' + m.img + '" alt="' + m.name + '" onerror="this.nextElementSibling.style.display=\'flex\'">' +
      '<div class="mc-img-fallback" style="display:none;background:' + m.accent + '20">' +
      '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="' + m.accent + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg></div>' +
      '<div class="mc-overlay" style="background:linear-gradient(to top,' + m.accent + 'ee 0%,' + m.accent + '44 50%,transparent 100%)"></div>' +
      '<div class="mc-badge">' + m.badge + '</div><div class="mc-dist">' + m.distance + '</div></div>' +
      '<div class="mc-body"><div class="mc-name">' + m.name + '</div><div class="mc-addr">' + m.address + '</div><div class="mc-desc">' + m.desc + '</div>' +
      '<div class="mc-footer"><span class="mc-stalls">' + m.stalls + ' stalls</span><span class="mc-cta">Browse market \u203a</span></div></div></div>';
  }
  mapBody.innerHTML = '<iframe class="map-container" src="https://www.openstreetmap.org/export/embed.html?bbox=123.82%2C9.63%2C123.89%2C9.69&layer=mapnik&marker=9.6572%2C123.8545" style="border:none;width:100%;height:380px;display:block" allowfullscreen></iframe>' +
    '<div class="map-markets-list"><div class="mml-title">Tagbilaran City Markets</div><div class="market-cards-grid">' + marketsHtml + '</div></div>';
}
function closeNearbyMap() {
  document.getElementById('mapBg').classList.remove('open');
  document.getElementById('mapModal').classList.remove('open');
}
function filterBarangay(area) {
  toast('Showing stalls in ' + area + ', Tagbilaran');
  var filtered = [];
  for (var i = 0; i < allProducts.length; i++) { if (allProducts[i].area === area) filtered.push(allProducts[i]); }
  if (filtered.length > 0) { renderFresh(filtered); renderDelivery(filtered); }
  switchPage('home', document.getElementById('tnav-home'));
}



function liveSearch(q) {
  clearTimeout(searchDebounce);
  var dd = document.getElementById('searchDrop');
  if (!q.trim()) { dd.classList.remove('open'); return; }
  searchDebounce = setTimeout(function() {
    var results = [];
    var ql = q.toLowerCase();
    for (var i = 0; i < allProducts.length && results.length < 8; i++) {
      var p = allProducts[i];
      if (p.product_name.toLowerCase().indexOf(ql) >= 0 || p.stall_name.toLowerCase().indexOf(ql) >= 0 || p.category.toLowerCase().indexOf(ql) >= 0 || ((p.area || '').toLowerCase().indexOf(ql) >= 0)) {
        results.push(p);
      }
    }
    var html = '';
    if (results.length > 0) {
      for (var j = 0; j < results.length; j++) {
        var r = results[j];
        html += '<div class="sd-item" onclick="searchPick(' + r.product_id + ')">' +
          '<img class="sd-emoji" src="' + getProductImage(r) + '" alt="' + r.product_name + '">' +
          '<div><div class="sd-name">' + r.product_name + '</div><div class="sd-meta">\u20b1' + r.price + '/' + r.unit + ' \u00b7 ' + r.stall_name + ' \u00b7 ' + (r.area || 'Tagbilaran') + '</div></div></div>';
      }
    } else {
      html = '<div class="sd-item" style="color:var(--text3);cursor:default">No results for "' + q + '"</div>';
    }
    dd.innerHTML = html;
    dd.classList.add('open');
  }, 200);
}
function searchPick(pid) {
  document.getElementById('searchDrop').classList.remove('open');
  document.getElementById('tbSearch').value = '';
  for (var i = 0; i < allProducts.length; i++) {
    if (allProducts[i].product_id == pid) {
      switchPage('home', document.getElementById('tnav-home'));
      loadSelectedProduct(allProducts[i]);
      return;
    }
  }
}

function filterCat(cat, pillEl, sbEl) {
  activeCategory = cat;
  var pills = document.querySelectorAll('.pill');
  for (var i = 0; i < pills.length; i++) pills[i].classList.remove('active');
  if (pillEl) { pillEl.classList.add('active'); }
  else {
    var m = document.querySelector('.pill[data-cat="' + cat + '"]');
    if (m) m.classList.add('active');
    else { var f = document.querySelector('.pill[data-cat="all"]'); if (f) f.classList.add('active'); }
  }
  document.getElementById('freshGrid').innerHTML = '<div class="skeleton sk-card"></div><div class="skeleton sk-card"></div>';
  document.getElementById('deliveryGrid').innerHTML = '<div class="skeleton sk-row"></div><div class="skeleton sk-row"></div><div class="skeleton sk-row"></div><div class="skeleton sk-row"></div>';
  progressStart();
  setTimeout(function() {
    var filtered = cat === 'all' ? allProducts : [];
    if (cat !== 'all') { for (var i = 0; i < allProducts.length; i++) { if (allProducts[i].category === cat) filtered.push(allProducts[i]); } }
    var display = filtered.length > 0 ? filtered : allProducts;
    renderFresh(display);
    renderDelivery(display);
    var allSec = document.getElementById('allSection');
    var allGrid = document.getElementById('allGrid');
    if (cat !== 'all' && filtered.length > 0) {
      allSec.style.display = 'block';
      var meta = CATEGORY_META[cat] || { label: cat, desc: filtered.length + ' products available', color: 'rgba(14,60,30,.55)' };
      var imgUrl = getCategoryImage(cat);
      document.getElementById('allTitle').textContent = '';
      document.getElementById('allCount').textContent = '';
      var html = '<div class="cat-banner" style="background-image:url(\'' + imgUrl + '\')">' +
        '<div class="cat-banner-overlay" style="background:' + meta.color + '">' +
        '<div class="cat-banner-content"><h2 class="cat-banner-title">' + meta.label + '</h2>' +
        '<p class="cat-banner-desc">' + meta.desc + '</p>' +
        '<span class="cat-banner-count">' + filtered.length + ' products available</span></div></div></div>';
      for (var j = 0; j < filtered.length; j++) {
        var p = filtered[j];
        html += '<div class="all-card" onclick="loadSelectedProduct(' + JSON.stringify(p).replace(/"/g, '&quot;') + ')">' +
          '<img class="all-emoji" src="' + getProductImage(p) + '" alt="' + p.product_name + '" onerror="this.src=\'' + getCategoryImage(p.category) + '\'">' +
          '<div class="all-info"><div class="all-name">' + p.product_name + '</div><div class="all-price">\u20b1' + p.price + '/' + p.unit + '</div>' +
          '<div class="all-stall">\ud83d\udccd ' + p.stall_name + ' \u00b7 ' + (p.area || 'Tagbilaran') + '</div></div>' +
          '<button class="btn-nb" onclick="event.stopPropagation(); addToCart(' + p.product_id + ', this)">ADD</button></div>';
      }
      allGrid.innerHTML = html;
    } else {
      allSec.style.display = 'none';
    }
    progressDone();
    if (cat !== 'all') toast('Showing ' + cat + ' \u2014 ' + filtered.length + ' products');
  }, 460);
}

function sbNav(el, type) {
  var items = document.querySelectorAll('.sb-item');
  for (var i = 0; i < items.length; i++) items[i].classList.remove('active');
  el.classList.add('active');
  switchPage('home', document.getElementById('tnav-home'));
  if (type === 'fresh') filterCat('all', null);
  else if (type === 'toprated') { filterCat('all', null); toast('Showing top-rated stalls'); }
  else if (type === 'delivery') { filterCat('all', null); toast('Fast delivery stalls in Tagbilaran'); }
}

function openLocationModal() {
  var curLoc = document.getElementById('locLabel') ? document.getElementById('locLabel').textContent : '';
  var html = '<div class="loc-grid">';
  for (var i = 0; i < LOCATIONS.length; i++) {
    html += '<div class="loc-opt' + (LOCATIONS[i] === curLoc ? ' cur' : '') + '" onclick="setLocation(\'' + LOCATIONS[i].replace(/'/g, "\\'") + '\')">\ud83d\udccd ' + LOCATIONS[i] + '</div>';
  }
  html += '</div>';
  document.getElementById('locBody').innerHTML = html;
  document.getElementById('locBg').classList.add('open');
  document.getElementById('locModal').classList.add('open');
}
function closeLocationModal() {
  document.getElementById('locBg').classList.remove('open');
  document.getElementById('locModal').classList.remove('open');
}
function setLocation(loc) {
  document.getElementById('locLabel').textContent = loc;
  closeLocationModal();
  toast('Location set to ' + loc);
}

async function loadTicker() {
  try {
    var res = await sb().from('ticker_messages').select('message').eq('is_active', true);
    var msgs = (res.data && res.data.length > 0) ? res.data.map(function(r) { return r.message; }) : ['Welcome to TindaHub!'];
    var doubled = msgs.concat(msgs);
    var html = '';
    for (var i = 0; i < doubled.length; i++) html += '<span>' + doubled[i] + '</span>';
    document.getElementById('tickerTrack').innerHTML = html;
  } catch (e) { console.warn(e); }
}

function updateAvatarUI() {
  var el = document.getElementById('avatarName');
  if (!el) return;
  if (!user) { el.textContent = 'Guest'; return; }
  el.textContent = userProfile ? userProfile.full_name : (user.email ? user.email.split('@')[0] : 'User');
  showAdminNav();
}

function isAdmin() {
  return userProfile && userProfile.role === 'admin';
}

function showAdminNav() {
  var el = document.getElementById('tnav-admin');
  if (el) el.style.display = isAdmin() ? '' : 'none';
}

var _allOrdersCache = [];

async function renderAdminOrders() {
  var container = document.getElementById('ordersContent');
  if (!isAdmin()) {
    container.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text-muted)"><p>Access denied.</p></div>';
    return;
  }
  try {
    var res = await sb().from('orders').select('*, order_items(*), profiles(full_name, email)').order('created_at', { ascending: false });
    _allOrdersCache = (res.data || []).map(function(o) {
      var profile = o.profiles || {};
      var items = (o.order_items || []).map(function(i) { return { name: i.product_name, qty: i.quantity, price: parseFloat(i.price) }; });
      return {
        id: o.id,
        orderLabel: 'TH-' + o.id,
        date: new Date(o.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: new Date(o.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        customer: profile.full_name || 'Unknown',
        customerEmail: profile.email || '',
        status: o.status,
        items: items,
        total: parseFloat(o.total),
        mode: o.mode,
        notes: o.notes || '',
        delivery_address: o.delivery_address || ''
      };
    });
  } catch (e) { console.warn('admin orders error:', e); }

  var filters = [
    {key:'all',label:'All'}, {key:'placed',label:'Placed'},
    {key:'confirmed',label:'Confirmed'}, {key:'preparing',label:'Preparing'},
    {key:'ready',label:'Ready'}, {key:'delivered',label:'Delivered'},
    {key:'cancelled',label:'Cancelled'}
  ];
  var filtered = activeOrderFilter === 'all' ? _allOrdersCache : _allOrdersCache.filter(function(o) { return o.status === activeOrderFilter; });

  var fHtml = '';
  for (var i = 0; i < filters.length; i++) {
    fHtml += '<button class="ofil-btn' + (filters[i].key === activeOrderFilter ? ' active' : '') + '" onclick="setOrderFilter(\'' + filters[i].key + '\')">' + filters[i].label + '</button>';
  }

  var oHtml = '';
  if (!filtered.length) {
    oHtml = '<div class="empty-state"><span>📋</span><p>No orders yet</p></div>';
  } else {
    for (var j = 0; j < filtered.length; j++) oHtml += renderAdminOrderCard(filtered[j]);
  }

  container.innerHTML = '<div class="orders-page"><div class="admin-header">' +
    '<div><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>' +
    ' <h2 class="ph-title" style="display:inline;vertical-align:middle">Admin — All Orders</h2></div>' +
    '<span class="admin-count">' + _allOrdersCache.length + ' total</span></div>' +
    '<div class="orders-filters">' + fHtml + '</div><div class="admin-order-list">' + oHtml + '</div></div>';
}

function renderAdminOrderCard(o) {
  var statusColors = { placed:'status-placed', confirmed:'status-confirmed', preparing:'status-preparing', ready:'status-ready', delivered:'status-delivered', cancelled:'status-cancelled' };
  var statusLabels = { placed:'Placed', confirmed:'Confirmed', preparing:'Preparing', ready:'Ready for Pickup', delivered:'Delivered', cancelled:'Cancelled' };

  var nextStatuses = [];
  if (o.status === 'placed') nextStatuses = ['confirmed', 'cancelled'];
  else if (o.status === 'confirmed') nextStatuses = ['preparing', 'cancelled'];
  else if (o.status === 'preparing') nextStatuses = ['ready', 'cancelled'];
  else if (o.status === 'ready') nextStatuses = ['delivered', 'cancelled'];
  else if (o.status === 'delivered') nextStatuses = [];
  else if (o.status === 'cancelled') nextStatuses = ['placed'];

  var actionsHtml = '';
  for (var i = 0; i < nextStatuses.length; i++) {
    var s = nextStatuses[i];
    var isDanger = s === 'cancelled';
    actionsHtml += '<button class="admin-action-btn' + (isDanger ? ' danger' : '') + '" onclick="updateOrderStatus(' + o.id + ',\'' + s + '\')">' +
      statusLabels[s] + '</button>';
  }

  var itemsHtml = '';
  for (var j = 0; j < o.items.length; j++) itemsHtml += '<div class="oc-item-chip">' + o.items[j].name + ' x' + o.items[j].qty + '</div>';

  return '<div class="admin-order-card">' +
    '<div class="admin-oc-top">' +
    '<div class="admin-oc-id">' + o.orderLabel + '</div>' +
    '<span class="order-status ' + (statusColors[o.status] || 'status-placed') + '">' + (statusLabels[o.status] || o.status) + '</span></div>' +
    '<div class="admin-oc-customer"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> ' + o.customer + ' <span class="admin-oc-email">' + o.customerEmail + '</span></div>' +
    '<div class="admin-oc-meta">' + o.date + ' ' + o.time + ' · ' + (o.mode === 'delivery' ? '🚚 Delivery' : '🏪 Pickup') +
    (o.delivery_address ? ' · 📍 ' + o.delivery_address : '') + '</div>' +
    (o.notes ? '<div class="admin-oc-notes">📝 ' + o.notes + '</div>' : '') +
    '<div class="oc-items" style="margin:8px 0">' + itemsHtml + '</div>' +
    '<div class="admin-oc-footer">' +
    '<div class="admin-oc-total">₱' + o.total.toFixed(2) + '</div>' +
    '<div class="admin-oc-actions">' + actionsHtml + '</div></div></div>';
}

async function updateOrderStatus(orderId, newStatus) {
  try {
    var res = await sb().from('orders').update({ status: newStatus, track_step: getTrackStep(newStatus) }).eq('id', orderId);
    if (res.error) { toast('Error: ' + res.error.message); return; }
    toast('Order TH-' + orderId + ' updated to ' + newStatus);
    renderAdminOrders();
  } catch (e) { toast('Update failed.'); }
}

function getTrackStep(status) {
  var map = { placed:1, confirmed:2, preparing:3, ready:4, delivered:5, cancelled:0 };
  return map[status] || 1;
}

function openLogin() {
  document.getElementById('loginBg').classList.add('open');
  document.getElementById('loginModal').classList.add('open');
}
function closeLogin() {
  document.getElementById('loginBg').classList.remove('open');
  document.getElementById('loginModal').classList.remove('open');
  hideAuthAlert();
}
var authTab = 'login';
function switchAuthTab(tab) {
  authTab = tab;
  document.getElementById('loginForm').style.display = tab === 'login' ? 'block' : 'none';
  document.getElementById('registerForm').style.display = tab === 'register' ? 'block' : 'none';
  document.getElementById('tabLogin').classList.toggle('active', tab === 'login');
  document.getElementById('tabReg').classList.toggle('active', tab === 'register');
  hideAuthAlert();
}
function showAuthAlert(msg, type) {
  if (!type) type = 'err';
  var el = document.getElementById('authAlert');
  el.textContent = msg;
  el.className = 'auth-alert ' + type;
  el.style.display = 'block';
}
function hideAuthAlert() { var el = document.getElementById('authAlert'); if (el) el.style.display = 'none'; }
function setRole(role) {
  document.getElementById('reg_role').value = role;
  document.getElementById('rp_buyer').classList.toggle('selected', role === 'buyer');
  document.getElementById('rp_seller').classList.toggle('selected', role === 'seller');
}

async function doLogin() {
  hideAuthAlert();
  var emailEl = document.getElementById('li_email');
  var email = emailEl ? emailEl.value.trim() : '';
  var passEl = document.getElementById('li_pass');
  var pass = passEl ? passEl.value : '';
  if (!email || !pass) { showAuthAlert('Please fill in all fields.'); return; }
  var btn = document.getElementById('loginBtn');
  btnLoad(btn, 'Logging in...');
  progressStart();
  try {
    var result = await sb().auth.signInWithPassword({ email: email, password: pass });
    if (result.error) { showAuthAlert(result.error.message); progressDone(); btnRestore(btn); return; }
  } catch (e) { showAuthAlert('Login failed.'); progressDone(); btnRestore(btn); return; }
  progressDone();
  btnRestore(btn);
}

async function doRegister() {
  hideAuthAlert();
  var getName = function(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
  var name = getName('reg_name');
  var email = getName('reg_email');
  var phone = getName('reg_phone');
  var passEl = document.getElementById('reg_pass');
  var pass = passEl ? passEl.value : '';
  var confEl = document.getElementById('reg_conf');
  var conf = confEl ? confEl.value : '';
  var roleEl = document.getElementById('reg_role');
  var role = roleEl ? roleEl.value : 'buyer';
  if (!name || !email || !pass) { showAuthAlert('Please fill in all required fields.'); return; }
  if (pass.length < 6) { showAuthAlert('Password must be at least 6 characters.'); return; }
  if (pass !== conf) { showAuthAlert('Passwords do not match.'); return; }
  var btn = document.getElementById('regBtn');
  btnLoad(btn, 'Creating account...');
  progressStart();
  try {
    var result = await sb().auth.signUp({ email: email, password: pass, options: { data: { full_name: name, role: role } } });
    if (result.error) { showAuthAlert(result.error.message); progressDone(); btnRestore(btn); return; }
  } catch (e) { showAuthAlert('Registration failed.'); progressDone(); btnRestore(btn); return; }
  progressDone();
  btnRestore(btn);
  showAuthAlert('Account created! Check your email to confirm.', 'ok');
  setTimeout(function() { closeLogin(); }, 2000);
}

async function doLogout() {
  progressStart();
  try { await sb().auth.signOut(); } catch (e) {}
  progressDone();
  user = null; userProfile = null; cartItems = []; cartCount = 0;
  updateAvatarUI(); updateCartBadge(0);
  toast('Logged out. See you next time!');
  switchPage('home', document.getElementById('tnav-home'));
}

var MOON_SVG = '<svg id="darkIcon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
var SUN_SVG = '<svg id="darkIcon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';

function toggleDarkMode() {
  var isDark = document.body.classList.toggle('dark');
  var btn = document.getElementById('darkToggle');
  if (btn) btn.innerHTML = isDark ? SUN_SVG : MOON_SVG;
  if (btn) btn.title = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';
  localStorage.setItem('tindahub_dark', isDark ? '1' : '0');
  toast(isDark ? 'Dark mode on' : 'Light mode on');
}
function initDarkMode() {
  var saved = localStorage.getItem('tindahub_dark');
  if (saved === '1') {
    document.body.classList.add('dark');
    var btn = document.getElementById('darkToggle');
    if (btn) { btn.innerHTML = SUN_SVG; btn.title = 'Switch to Light Mode'; }
  }
}

document.addEventListener('click', function(e) {
  var wrap = document.querySelector('.topbar-search');
  if (!wrap || !wrap.contains(e.target)) {
    var dd = document.getElementById('searchDrop');
    if (dd) dd.classList.remove('open');
  }
});
document.addEventListener('keydown', function(e) {
  if (e.key !== 'Enter') return;
  var lm = document.getElementById('loginModal');
  if (lm && lm.classList.contains('open')) {
    authTab === 'login' ? doLogin() : doRegister();
  }
});

function hideSplash() {
  var el = document.getElementById('splash');
  if (el) el.classList.add('out');
}

function attachAuthListener() {
  if (!window.supabaseClient) return;
  window.supabaseClient.auth.onAuthStateChange(function(event, session) {
    if (event === 'SIGNED_IN' && session && session.user) {
      user = session.user;
      window.supabaseClient.from('profiles').select('*').eq('id', session.user.id).single().then(function(r) {
        userProfile = r.data;
        updateAvatarUI();
        loadCart();
      }).catch(function() {});
    } else if (event === 'SIGNED_OUT') {
      user = null; userProfile = null; cartItems = []; cartCount = 0;
      updateAvatarUI(); updateCartBadge(0);
    }
  });
}

window.addEventListener('DOMContentLoaded', async function() {
  try {
    initDarkMode();
    setGreeting();
    var splashTimer = setTimeout(hideSplash, 3000);
    if (!window.supabase || !window.supabase.createClient) {
      console.warn('supabase-js not loaded from CDN - check network tab for jsdelivr.net');
      clearTimeout(splashTimer);
      hideSplash();
      return;
    }
    try {
      await initSupabase();
    } catch (e) {
      console.warn('Supabase init threw:', e);
      clearTimeout(splashTimer);
      hideSplash();
      return;
    }
    if (!window.supabaseClient) {
      console.warn('supabaseClient is null after init');
    } else {
      try { attachAuthListener(); } catch (e) { console.warn('auth listener:', e); }
      try {
        var session = await sb().auth.getSession();
        if (session && session.data && session.data.session && session.data.session.user) {
          user = session.data.session.user;
          try {
            var pr = await sb().from('profiles').select('*').eq('id', user.id).single();
            userProfile = pr.data;
          } catch (e) {}
          updateAvatarUI();
        }
        try { await Promise.all([ loadProducts(), loadTicker(), user ? loadCart() : Promise.resolve() ]); } catch (e) { console.warn('Data load error:', e); }
      } catch (e) { console.warn('Init error:', e); }
    }
    clearTimeout(splashTimer);
    hideSplash();
  } catch (e) {
    console.warn('FATAL init error:', e.message, e.stack);
    var el = document.getElementById('splash');
    if (el) el.classList.add('out');
  }
});
