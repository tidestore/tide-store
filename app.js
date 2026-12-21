/* ==========================================
   tide store — app.js
   ========================================== */
(() => {
  'use strict';

  const CFG = window.APP_CONFIG || {};
  const CATEGORIES = CFG.CATEGORIES || ['Одноразки', 'Жидкости', 'POD-системы', 'Жевательный табак'];
  const STORAGE_CART_KEY = 'tide_cart_v1';
  const STORAGE_AGE_KEY = 'tide_age_ok_v1';

  // ---------- State ----------
  const state = {
    products: [],
    variantsByProduct: {}, // productId -> variants[]
    settings: {
      delivery_fee: toInt(CFG.DEFAULT_DELIVERY_FEE, 250),
      free_from: toInt(CFG.DEFAULT_FREE_FROM, 1000),
      service_fee: toInt(CFG.DEFAULT_SERVICE_FEE, 0),
      order_username: (CFG.ORDER_USERNAME || 'snaketether').replace(/^@/, ''),
    },
    activeCategory: CATEGORIES[0],
    cart: loadCart(),
    isAdmin: false,
    adminVerified: false,
    adminTab: 'orders',
    ordersArchived: false,
    editingProductId: null,
    editingVariants: [],
    orders: [],
    tg: window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null,
  };

  // ---------- Supabase ----------
  let sb = null;
  function initSupabase() {
    const url = (CFG.SUPABASE_URL || '').trim();
    const key = (CFG.SUPABASE_ANON_KEY || '').trim();
    if (!url || !key || key.includes('ВСТАВЬТЕ')) {
      console.warn('Supabase config missing');
      return null;
    }
    if (!window.supabase || !window.supabase.createClient) {
      console.warn('Supabase SDK not loaded');
      return null;
    }
    return window.supabase.createClient(url, key);
  }

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const els = {
    ageGate: $('ageGate'),
    ageYes: $('ageYes'),
    ageNo: $('ageNo'),
    adminBtn: $('adminBtn'),
    cartBtn: $('cartBtn'),
    cartCount: $('cartCount'),
    categoryTabs: $('categoryTabs'),
    catalogStatus: $('catalogStatus'),
    productsGrid: $('productsGrid'),
    productModal: $('productModal'),
    productModalBackdrop: $('productModalBackdrop'),
    productModalClose: $('productModalClose'),
    productModalContent: $('productModalContent'),
    catalogView: $('catalogView'),
    cartView: $('cartView'),
    checkoutView: $('checkoutView'),
    successView: $('successView'),
    adminView: $('adminView'),
    cartItems: $('cartItems'),
    cartSummary: $('cartSummary'),
    backToCatalogFromCart: $('backToCatalogFromCart'),
    backToCartFromCheckout: $('backToCartFromCheckout'),
    checkoutForm: $('checkoutForm'),
    orderName: $('orderName'),
    orderPhone: $('orderPhone'),
    orderAddress: $('orderAddress'),
    orderComment: $('orderComment'),
    addressField: $('addressField'),
    checkoutTotals: $('checkoutTotals'),
    submitOrderBtn: $('submitOrderBtn'),
    successOrderId: $('successOrderId'),
    successTgLink: $('successTgLink'),
    successCopyBtn: $('successCopyBtn'),
    successBackBtn: $('successBackBtn'),
    backToCatalogFromAdmin: $('backToCatalogFromAdmin'),
    addProductBtn: $('addProductBtn'),
    adminOrdersTab: $('adminOrdersTab'),
    adminProductsTab: $('adminProductsTab'),
    adminSettingsTab: $('adminSettingsTab'),
    ordersStatus: $('ordersStatus'),
    ordersList: $('ordersList'),
    refreshOrdersBtn: $('refreshOrdersBtn'),
    ordersTabActive: $('ordersTabActive'),
    ordersTabArchived: $('ordersTabArchived'),
    adminProductsStatus: $('adminProductsStatus'),
    adminProductsList: $('adminProductsList'),
    refreshProductsBtn: $('refreshProductsBtn'),
    settingsForm: $('settingsForm'),
    settingDeliveryFee: $('settingDeliveryFee'),
    settingFreeFrom: $('settingFreeFrom'),
    settingServiceFee: $('settingServiceFee'),
    settingOrderUsername: $('settingOrderUsername'),
    settingsSaveStatus: $('settingsSaveStatus'),
    editorModal: $('editorModal'),
    editorModalBackdrop: $('editorModalBackdrop'),
    editorModalClose: $('editorModalClose'),
    editorTitle: $('editorTitle'),
    productForm: $('productForm'),
    productId: $('productId'),
    productName: $('productName'),
    productCategory: $('productCategory'),
    productPrice: $('productPrice'),
    productOldPrice: $('productOldPrice'),
    productDiscountPreview: $('productDiscountPreview'),
    productDescription: $('productDescription'),
    productBadge: $('productBadge'),
    productStockQty: $('productStockQty'),
    productInStock: $('productInStock'),
    productActive: $('productActive'),
    productImageFile: $('productImageFile'),
    productImageUrl: $('productImageUrl'),
    productImagePreview: $('productImagePreview'),
    variantsList: $('variantsList'),
    addVariantBtn: $('addVariantBtn'),
    deleteProductBtn: $('deleteProductBtn'),
    cancelEditBtn: $('cancelEditBtn'),
    saveProductBtn: $('saveProductBtn'),
    editorStatus: $('editorStatus'),
    toast: $('toast'),
  };

  // ---------- Utils ----------
  function toInt(v, def = 0) {
    const n = Number(v);
    return Number.isFinite(n) ? Math.round(n) : def;
  }
  function money(n) {
    const num = toInt(n, 0);
    return num.toLocaleString('ru-RU') + ' ' + (state.settings.currency || CFG.CURRENCY || '₽');
  }
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function uid() {
    return Math.random().toString(36).slice(2, 10);
  }
  function toast(msg, isError = false) {
    els.toast.textContent = msg;
    els.toast.classList.toggle('error', !!isError);
    els.toast.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => els.toast.classList.add('hidden'), 2600);
  }
  function show(el) { el && el.classList.remove('hidden'); }
  function hide(el) { el && el.classList.add('hidden'); }
  function setStatus(el, msg) { if (el) el.textContent = msg; }

  function getTgUser() {
    try { return state.tg && state.tg.initDataUnsafe && state.tg.initDataUnsafe.user ? state.tg.initDataUnsafe.user : null; }
    catch (_) { return null; }
  }
  function getInitData() {
    try { return state.tg && state.tg.initData ? state.tg.initData : ''; }
    catch (_) { return ''; }
  }
  function isOwnerById() {
    const user = getTgUser();
    return !!(user && Number(user.id) === Number(CFG.ADMIN_TG_ID));
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_CART_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }
  function saveCart() {
    localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(state.cart));
  }
  function cartCount() {
    return state.cart.reduce((s, i) => s + toInt(i.qty, 0), 0);
  }
  function cartSubtotal() {
    return state.cart.reduce((s, i) => s + toInt(i.price, 0) * toInt(i.qty, 0), 0);
  }

  function deliveryFeeFor(subtotal, deliveryType) {
    if (deliveryType === 'pickup') return 0;
    const freeFrom = toInt(state.settings.free_from, 0);
    const fee = toInt(state.settings.delivery_fee, 0);
    if (freeFrom > 0 && subtotal >= freeFrom) return 0;
    return fee;
  }
  function serviceFeeFor() {
    return toInt(state.settings.service_fee, 0);
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (_) { return iso || ''; }
  }
  function shortId(id) {
    if (!id) return '';
    const s = String(id);
    return s.includes('-') ? s.split('-')[0].toUpperCase() : s.slice(0, 8).toUpperCase();
  }

  function productById(id) {
    return state.products.find(p => String(p.id) === String(id)) || null;
  }
  function variantsFor(productId) {
    return (state.variantsByProduct[productId] || []).slice().sort((a,b) => toInt(a.sort_order,0)-toInt(b.sort_order,0));
  }
  function activeVariantsFor(productId) {
    return variantsFor(productId).filter(v => v && v.name);
  }

  function productIsAvailable(product, variantId = null) {
    if (!product) return false;
    if (!product.is_active) return false;
    const vars = activeVariantsFor(product.id);
    if (vars.length > 0) {
      if (variantId) {
        const v = vars.find(x => String(x.id) === String(variantId));
        return !!(v && v.in_stock && toInt(v.stock_qty, 0) > 0);
      }
      // available if any variant in stock
      return vars.some(v => v.in_stock && toInt(v.stock_qty, 0) > 0);
    }
    return !!(product.in_stock && toInt(product.stock_qty, 0) > 0);
  }

  function availableStock(product, variantId = null) {
    const vars = activeVariantsFor(product.id);
    if (vars.length > 0) {
      if (!variantId) return vars.reduce((s, v) => s + (v.in_stock ? toInt(v.stock_qty,0) : 0), 0);
      const v = vars.find(x => String(x.id) === String(variantId));
      return v ? (v.in_stock ? toInt(v.stock_qty,0) : 0) : 0;
    }
    return product.in_stock ? toInt(product.stock_qty, 0) : 0;
  }
  // ---------- Telegram init ----------
  function initTelegram() {
    if (!state.tg) return;
    try {
      state.tg.ready();
      state.tg.expand();
      // Apply theme hint (still keep our light design)
      document.body.classList.add('tg-webapp');
    } catch (_) {}
  }

  // ---------- Age gate ----------
  function initAgeGate() {
    const ok = localStorage.getItem(STORAGE_AGE_KEY) === '1';
    if (ok) {
      hide(els.ageGate);
      return;
    }
    show(els.ageGate);
    els.ageYes.addEventListener('click', () => {
      localStorage.setItem(STORAGE_AGE_KEY, '1');
      hide(els.ageGate);
    });
    els.ageNo.addEventListener('click', () => {
      // Show a polite block message
      els.ageGate.querySelector('.age-card').innerHTML = `
        <div class="age-badge">18+</div>
        <h2>Вход ограничен</h2>
        <p>Магазин доступен только пользователям старше 18 лет.</p>
      `;
      try { if (state.tg) state.tg.close(); } catch (_) {}
    });
  }

  // ---------- Routing ----------
  const views = ['catalogView', 'cartView', 'checkoutView', 'successView', 'adminView'];
  function showView(name) {
    views.forEach(v => {
      const el = els[v];
      if (!el) return;
      if (v === name) el.classList.remove('hidden');
      else el.classList.add('hidden');
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function goCatalog() { showView('catalogView'); }
  function goCart() { renderCart(); showView('cartView'); }
  function goCheckout() { renderCheckout(); showView('checkoutView'); }
  function goSuccess() { showView('successView'); }
  function goAdmin() { showView('adminView'); renderAdmin(); }

  // ---------- Catalog ----------
  function renderTabs() {
    els.categoryTabs.innerHTML = CATEGORIES.map(cat => `
      <button class="tab-btn ${cat === state.activeCategory ? 'active' : ''}" data-cat="${esc(cat)}">${esc(cat)}</button>
    `).join('');
    els.categoryTabs.querySelectorAll('[data-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeCategory = btn.getAttribute('data-cat');
        renderTabs();
        renderProducts();
      });
    });
  }

  function renderHeroNote() {
    const note = document.getElementById('heroNote');
    if (!note) return;
    const freeFrom = toInt(state.settings.free_from, 0);
    const fee = toInt(state.settings.delivery_fee, 0);
    if (freeFrom > 0) {
      note.textContent = `Доставка по Екатеринбургу · от ${freeFrom.toLocaleString('ru-RU')} ₽ бесплатно`;
    } else {
      note.textContent = `Доставка по Екатеринбургу · ${fee.toLocaleString('ru-RU')} ₽`;
    }
  }

  function getVisibleProducts() {
    return state.products
      .filter(p => p && p.is_active && p.category === state.activeCategory)
      .sort((a, b) => toInt(a.sort_order, 100) - toInt(b.sort_order, 100) || String(a.name).localeCompare(String(b.name)));
  }

  function renderProducts() {
    const items = getVisibleProducts();
    if (!state.productsLoaded) {
      setStatus(els.catalogStatus, 'Загружаем товары...');
      show(els.catalogStatus);
      els.productsGrid.innerHTML = '';
      return;
    }
    if (items.length === 0) {
      setStatus(els.catalogStatus, 'В этой категории пока нет товаров.');
      show(els.catalogStatus);
      els.productsGrid.innerHTML = '';
      return;
    }
    hide(els.catalogStatus);
    els.productsGrid.innerHTML = items.map(p => productCardHTML(p)).join('');
    els.productsGrid.querySelectorAll('[data-open-product]').forEach(el => {
      el.addEventListener('click', () => openProductModal(el.getAttribute('data-open-product')));
    });
    els.productsGrid.querySelectorAll('[data-add-product]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        quickAddToCart(btn.getAttribute('data-add-product'));
      });
    });
  }

  function badgeClass(badge) {
    const b = String(badge || '').toUpperCase();
    if (b === 'NEW') return 'badge badge-new';
    if (b === 'HIT') return 'badge badge-hit';
    if (b === 'SALE') return 'badge badge-sale';
    return 'badge';
  }

  function productCardHTML(p) {
    const vars = activeVariantsFor(p.id);
    const hasVariants = vars.length > 0;
    const available = productIsAvailable(p);
    const stock = availableStock(p);
    const inCart = state.cart.some(i => String(i.product_id) === String(p.id));
    const oldPrice = toInt(p.old_price, 0);
    const hasDiscount = oldPrice > 0 && oldPrice > toInt(p.price, 0);
    const discountPct = hasDiscount ? Math.round((1 - toInt(p.price,0) / oldPrice) * 100) : 0;
    const badge = hasDiscount
      ? `<div class="badge badge-discount">-${discountPct}%</div>`
      : (p.badge ? `<div class="${badgeClass(p.badge)}">${esc(p.badge)}</div>` : '');
    const img = p.image_url
      ? `<img src="${esc(p.image_url)}" alt="${esc(p.name)}" loading="lazy" />`
      : `<div class="product-placeholder">${esc(p.name)}</div>`;
    const stockText = !available
      ? `<div class="product-stock out">Нет в наличии</div>`
      : (stock > 0 ? `<div class="product-stock">В наличии: ${stock}</div>` : `<div class="product-stock">В наличии</div>`);

    const btnLabel = !available ? 'Нет в наличии' : (hasVariants ? 'Выбрать' : (inCart ? 'В корзине' : 'Добавить в корзину'));
    const btnClass = !available ? 'btn btn-add' : (hasVariants ? 'btn btn-add' : (inCart ? 'btn btn-add in-cart' : 'btn btn-add'));
    const btnAttrs = !available
      ? 'disabled'
      : (hasVariants
          ? `data-open-product="${esc(p.id)}"`
          : `data-add-product="${esc(p.id)}"`);

    return `
      <article class="product-card">
        <div class="product-media" data-open-product="${esc(p.id)}">
          ${badge}
          ${img}
        </div>
        <div class="product-body">
          <h3 class="product-name">${esc(p.name)}</h3>
          <p class="product-desc">${esc(p.description || '')}</p>
          <div class="product-meta">
            <div class="product-price">
              ${hasDiscount ? `<span class="price-old">${oldPrice.toLocaleString('ru-RU')} ${esc(state.settings.currency || '₽')}</span>` : ''}
              <span class="price-current">${toInt(p.price, 0).toLocaleString('ru-RU')} <span class="currency">${esc(state.settings.currency || '₽')}</span></span>
            </div>
            ${stockText}
            <button class="${btnClass}" ${btnAttrs}>${esc(btnLabel)}</button>
          </div>
        </div>
      </article>
    `;
  }
  // ---------- Product modal ----------
  let modalProduct = null;
  let modalQty = 1;
  let modalVariantId = null;

  function openProductModal(productId) {
    const p = productById(productId);
    if (!p) return;
    modalProduct = p;
    modalQty = 1;
    const vars = activeVariantsFor(p.id);
    modalVariantId = vars.length > 0 ? (vars.find(v => v.in_stock && toInt(v.stock_qty,0) > 0) || vars[0]).id : null;
    renderProductModal();
    show(els.productModal);
    document.body.style.overflow = 'hidden';
  }
  function closeProductModal() {
    hide(els.productModal);
    document.body.style.overflow = '';
    modalProduct = null;
  }

  function renderProductModal() {
    const p = modalProduct;
    if (!p) return;
    const vars = activeVariantsFor(p.id);
    const hasVariants = vars.length > 0;
    const selected = hasVariants ? vars.find(v => String(v.id) === String(modalVariantId)) : null;
    const available = hasVariants ? (selected && selected.in_stock && toInt(selected.stock_qty,0) > 0) : productIsAvailable(p);
    const stock = hasVariants ? (selected ? toInt(selected.stock_qty,0) : 0) : availableStock(p);
    const img = p.image_url
      ? `<img src="${esc(p.image_url)}" alt="${esc(p.name)}" />`
      : `<div class="product-placeholder" style="height:100%">${esc(p.name)}</div>`;

    const variantBlock = hasVariants ? `
      <div class="variant-block">
        <span class="variant-label">Вкус / вариант</span>
        <div class="variant-options">
          ${vars.map(v => {
            const out = !(v.in_stock && toInt(v.stock_qty,0) > 0);
            const active = String(v.id) === String(modalVariantId);
            return `<button type="button" class="variant-chip ${active ? 'active' : ''} ${out ? 'out' : ''}" data-variant-id="${esc(v.id)}" ${out ? 'title="Нет в наличии"' : ''}>${esc(v.name)}</button>`;
          }).join('')}
        </div>
      </div>
    ` : '';

    const stockLine = !available
      ? `<p class="product-stock out">Нет в наличии</p>`
      : `<p class="product-stock">В наличии: ${stock}</p>`;
    const oldPrice = toInt(p.old_price, 0);
    const hasDiscount = oldPrice > 0 && oldPrice > toInt(p.price, 0);

    els.productModalContent.innerHTML = `
      <div class="detail">
        <div class="detail-media">${img}</div>
        <div class="detail-info">
          <div class="detail-category">${esc(p.category)}</div>
          <h2 class="detail-name">${esc(p.name)}</h2>
          <p class="detail-desc">${esc(p.description || 'Без описания')}</p>
          <div class="detail-price">
            ${hasDiscount ? `<span class="price-old">${oldPrice.toLocaleString('ru-RU')} ${esc(state.settings.currency || '₽')}</span>` : ''}
            <span class="price-current">${money(p.price)}</span>
          </div>
          ${variantBlock}
          ${stockLine}
          <div class="detail-actions">
            <div class="qty-control">
              <button type="button" class="qty-btn" id="modalQtyMinus">−</button>
              <div class="qty-value" id="modalQtyValue">${modalQty}</div>
              <button type="button" class="qty-btn" id="modalQtyPlus">+</button>
            </div>
            <button type="button" class="btn btn-primary btn-full" id="modalAddBtn" ${!available ? 'disabled' : ''}>
              ${available ? 'Добавить в корзину' : 'Нет в наличии'}
            </button>
          </div>
        </div>
      </div>
    `;

    els.productModalContent.querySelectorAll('[data-variant-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        modalVariantId = btn.getAttribute('data-variant-id');
        modalQty = 1;
        renderProductModal();
      });
    });

    const minus = $('modalQtyMinus');
    const plus = $('modalQtyPlus');
    const qtyVal = $('modalQtyValue');
    const addBtn = $('modalAddBtn');
    if (minus) minus.addEventListener('click', () => {
      modalQty = Math.max(1, modalQty - 1);
      if (qtyVal) qtyVal.textContent = String(modalQty);
    });
    if (plus) plus.addEventListener('click', () => {
      const max = Math.max(1, stock || 99);
      modalQty = Math.min(max, modalQty + 1);
      if (qtyVal) qtyVal.textContent = String(modalQty);
    });
    if (addBtn) addBtn.addEventListener('click', () => {
      addToCart(p.id, modalVariantId, modalQty);
      closeProductModal();
    });
  }

  // ---------- Cart ops ----------
  function quickAddToCart(productId) {
    const p = productById(productId);
    if (!p) return;
    const vars = activeVariantsFor(p.id);
    if (vars.length > 0) { openProductModal(productId); return; }
    addToCart(productId, null, 1);
  }

  function addToCart(productId, variantId, qty) {
    const p = productById(productId);
    if (!p) return;
    const vars = activeVariantsFor(p.id);
    let variantName = null;
    if (vars.length > 0) {
      const v = vars.find(x => String(x.id) === String(variantId));
      if (!v) { toast('Выберите вкус/вариант', true); return; }
      if (!(v.in_stock && toInt(v.stock_qty,0) > 0)) { toast('Этот вариант закончился', true); return; }
      variantId = v.id;
      variantName = v.name;
    } else {
      if (!productIsAvailable(p)) { toast('Товара нет в наличии', true); return; }
      variantId = null;
      variantName = null;
    }

    const max = availableStock(p, variantId);
    const addQty = Math.max(1, toInt(qty, 1));
    const key = `${productId}__${variantId || ''}`;
    const existing = state.cart.find(i => i.key === key);
    const currentQty = existing ? toInt(existing.qty, 0) : 0;
    const nextQty = Math.min(currentQty + addQty, Math.max(1, max || 99));

    if (existing) {
      existing.qty = nextQty;
    } else {
      state.cart.push({
        key,
        product_id: p.id,
        variant_id: variantId,
        variant_name: variantName,
        name: p.name,
        price: toInt(p.price, 0),
        qty: nextQty,
        image_url: p.image_url || '',
        category: p.category || '',
      });
    }
    saveCart();
    syncCartBadge();
    renderProducts();
    toast('Добавлено в корзину');
  }

  function setCartQty(key, qty) {
    const item = state.cart.find(i => i.key === key);
    if (!item) return;
    const p = productById(item.product_id);
    const max = p ? Math.max(1, availableStock(p, item.variant_id) || 99) : 99;
    item.qty = Math.max(1, Math.min(max, toInt(qty, 1)));
    saveCart();
    renderCart();
    syncCartBadge();
  }

  function removeFromCart(key) {
    state.cart = state.cart.filter(i => i.key !== key);
    saveCart();
    renderCart();
    syncCartBadge();
    renderProducts();
  }

  function clearCart() {
    state.cart = [];
    saveCart();
    syncCartBadge();
  }

  function syncCartBadge() {
    const n = cartCount();
    els.cartCount.textContent = String(n);
    els.cartCount.classList.toggle('empty', n === 0);
  }
  // ---------- Cart render ----------
  function renderCart() {
    if (state.cart.length === 0) {
      els.cartItems.innerHTML = `
        <div class="empty-state">
          <h3>Корзина пустая</h3>
          <p>Добавьте товары из каталога, чтобы оформить заказ.</p>
          <button class="btn btn-primary" id="emptyCartToCatalog">Перейти в каталог</button>
        </div>
      `;
      els.cartSummary.innerHTML = '';
      const btn = $('emptyCartToCatalog');
      if (btn) btn.addEventListener('click', goCatalog);
      return;
    }

    els.cartItems.innerHTML = state.cart.map(item => {
      const img = item.image_url
        ? `<img class="cart-item-img" src="${esc(item.image_url)}" alt="${esc(item.name)}" />`
        : `<div class="cart-item-img placeholder">tide</div>`;
      return `
        <div class="cart-item">
          ${img}
          <div class="cart-item-main">
            <p class="cart-item-name">${esc(item.name)}</p>
            ${item.variant_name ? `<p class="cart-item-variant">Вкус: ${esc(item.variant_name)}</p>` : `<p class="cart-item-variant">${esc(item.category || '')}</p>`}
            <div class="cart-item-price">${money(item.price)} × ${toInt(item.qty,1)}</div>
          </div>
          <div class="cart-item-controls">
            <div class="qty-control">
              <button type="button" class="qty-btn" data-cart-dec="${esc(item.key)}">−</button>
              <div class="qty-value">${toInt(item.qty,1)}</div>
              <button type="button" class="qty-btn" data-cart-inc="${esc(item.key)}">+</button>
            </div>
            <button type="button" class="cart-item-remove" data-cart-remove="${esc(item.key)}">Удалить</button>
          </div>
        </div>
      `;
    }).join('');

    els.cartItems.querySelectorAll('[data-cart-dec]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-cart-dec');
        const item = state.cart.find(i => i.key === key);
        if (item) setCartQty(key, toInt(item.qty,1) - 1);
      });
    });
    els.cartItems.querySelectorAll('[data-cart-inc]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-cart-inc');
        const item = state.cart.find(i => i.key === key);
        if (item) setCartQty(key, toInt(item.qty,1) + 1);
      });
    });
    els.cartItems.querySelectorAll('[data-cart-remove]').forEach(btn => {
      btn.addEventListener('click', () => removeFromCart(btn.getAttribute('data-cart-remove')));
    });

    const subtotal = cartSubtotal();
    const delivery = deliveryFeeFor(subtotal, 'delivery');
    const service = serviceFeeFor();
    const total = subtotal + delivery + service;
    const freeFrom = toInt(state.settings.free_from, 0);
    const note = freeFrom > 0
      ? (subtotal >= freeFrom
          ? 'Доставка будет бесплатной.'
          : `До бесплатной доставки не хватает ${money(freeFrom - subtotal)}.`)
      : 'Стоимость доставки рассчитывается при оформлении.';

    els.cartSummary.innerHTML = `
      <div class="summary-row"><span>Товары</span><span>${money(subtotal)}</span></div>
      <div class="summary-row"><span>Доставка по Екатеринбургу</span><span>${delivery === 0 ? 'Бесплатно' : money(delivery)}</span></div>
      ${service > 0 ? `<div class="summary-row"><span>Сервисный сбор</span><span>${money(service)}</span></div>` : ''}
      <div class="summary-row total"><span>Итого</span><span>${money(total)}</span></div>
      <p class="summary-note">${esc(note)} Самовывоз — бесплатно.</p>
      <button class="btn btn-primary btn-full" id="goCheckoutBtn">Перейти к оформлению</button>
    `;
    const go = $('goCheckoutBtn');
    if (go) go.addEventListener('click', () => {
      if (state.cart.length === 0) return;
      goCheckout();
    });
  }
  // ---------- Checkout ----------
  function getDeliveryType() {
    const checked = document.querySelector('input[name="deliveryType"]:checked');
    return checked ? checked.value : 'delivery';
  }

  function renderCheckout() {
    // Prefill from Telegram profile if available
    const user = getTgUser();
    if (user && !els.orderName.value) {
      const name = [user.first_name, user.last_name].filter(Boolean).join(' ');
      if (name) els.orderName.value = name;
    }
    syncAddressVisibility();
    renderCheckoutTotals();
  }

  function syncAddressVisibility() {
    const type = getDeliveryType();
    const isDelivery = type === 'delivery';
    els.addressField.style.display = isDelivery ? '' : 'none';
    els.orderAddress.required = isDelivery;
  }

  function renderCheckoutTotals() {
    const subtotal = cartSubtotal();
    const deliveryType = getDeliveryType();
    const delivery = deliveryFeeFor(subtotal, deliveryType);
    const service = serviceFeeFor();
    const total = subtotal + delivery + service;
    const freeFrom = toInt(state.settings.free_from, 0);

    let deliveryNote = '';
    if (deliveryType === 'pickup') {
      deliveryNote = 'Самовывоз по Екатеринбургу (адрес уточним в чате).';
    } else if (freeFrom > 0 && subtotal >= freeFrom) {
      deliveryNote = 'Доставка бесплатная (сумма заказа от ' + money(freeFrom) + ').';
    } else if (freeFrom > 0) {
      deliveryNote = `Доставка ${money(toInt(state.settings.delivery_fee,0))}. Бесплатно от ${money(freeFrom)}.`;
    } else {
      deliveryNote = `Доставка по Екатеринбургу: ${money(delivery)}.`;
    }

    els.checkoutTotals.innerHTML = `
      <div class="summary-row"><span>Товары</span><span>${money(subtotal)}</span></div>
      <div class="summary-row"><span>Доставка</span><span>${delivery === 0 ? 'Бесплатно' : money(delivery)}</span></div>
      ${service > 0 ? `<div class="summary-row"><span>Сервисный сбор</span><span>${money(service)}</span></div>` : ''}
      <div class="summary-row total"><span>Итого</span><span>${money(total)}</span></div>
      <p class="summary-note" style="margin-bottom:0">${esc(deliveryNote)}</p>
    `;
  }

  function buildOrderMessage(order) {
    const lines = [];
    lines.push(`🛒 Заказ ${order.short_id} — ${CFG.SHOP_NAME || 'tide store'}`);
    lines.push('');
    lines.push('Состав:');
    order.items.forEach((it, idx) => {
      const variant = it.variant_name ? ` (${it.variant_name})` : '';
      lines.push(`${idx + 1}. ${it.name}${variant} — ${it.qty} шт × ${it.price} ₽`);
    });
    lines.push('');
    lines.push(`Товары: ${order.subtotal} ₽`);
    lines.push(`Доставка: ${order.delivery_fee === 0 ? 'бесплатно' : order.delivery_fee + ' ₽'}`);
    if (toInt(order.service_fee,0) > 0) lines.push(`Сервисный сбор: ${order.service_fee} ₽`);
    lines.push(`Итого: ${order.total} ₽`);
    lines.push('');
    lines.push(`Получение: ${order.delivery_type === 'pickup' ? 'Самовывоз' : 'Доставка'}`);
    lines.push(`Город: ${CFG.CITY || 'Екатеринбург'}`);
    if (order.address) lines.push(`Адрес: ${order.address}`);
    lines.push(`Имя: ${order.customer_name}`);
    lines.push(`Телефон: ${order.customer_phone}`);
    if (order.customer_username) lines.push(`Telegram: @${order.customer_username}`);
    if (order.comment) lines.push(`Комментарий: ${order.comment}`);
    return lines.join('\n');
  }

  async function submitOrder(e) {
    e.preventDefault();
    if (state.cart.length === 0) {
      toast('Корзина пустая', true);
      return;
    }

    const name = els.orderName.value.trim();
    const phone = els.orderPhone.value.trim();
    const deliveryType = getDeliveryType();
    const address = els.orderAddress.value.trim();
    const comment = els.orderComment.value.trim();

    if (!name) { toast('Введите имя', true); return; }
    if (!phone) { toast('Введите телефон', true); return; }
    if (deliveryType === 'delivery' && !address) { toast('Введите адрес доставки', true); return; }

    const subtotal = cartSubtotal();
    const deliveryFee = deliveryFeeFor(subtotal, deliveryType);
    const serviceFee = serviceFeeFor();
    const total = subtotal + deliveryFee + serviceFee;
    const tgUser = getTgUser();

    const orderPayload = {
      customer_name: name,
      customer_phone: phone,
      customer_username: tgUser && tgUser.username ? tgUser.username : '',
      delivery_type: deliveryType,
      address: deliveryType === 'delivery' ? address : '',
      comment,
      items: state.cart.map(i => ({
        product_id: i.product_id,
        variant_id: i.variant_id,
        name: i.name,
        variant_name: i.variant_name,
        price: toInt(i.price,0),
        qty: toInt(i.qty,0),
      })),
      subtotal,
      delivery_fee: deliveryFee,
      service_fee: serviceFee,
      total,
      status: 'new',
    };

    els.submitOrderBtn.disabled = true;
    els.submitOrderBtn.textContent = 'Оформляем...';

    try {
      let savedOrder = { ...orderPayload, id: uid(), created_at: new Date().toISOString() };
      if (sb) {
        // Основной способ: безопасная RPC-функция (работает для всех покупателей)
        const { data, error } = await sb.rpc('place_order', { p_payload: orderPayload });
        if (error) {
          console.warn('place_order RPC failed, fallback to insert', error);
          // Fallback на прямую вставку (если RPC ещё не установлен)
          const ins = await sb.from('orders').insert(orderPayload);
          if (ins.error) throw ins.error;
          // id/created_at остаются локальными (для текста заказа этого достаточно)
        } else {
          // RPC возвращает {id, created_at, status}
          savedOrder = { ...orderPayload, ...(data || {}) };
        }
      } else {
        // Local fallback (no supabase configured)
        const local = JSON.parse(localStorage.getItem('tide_local_orders') || '[]');
        local.unshift(savedOrder);
        localStorage.setItem('tide_local_orders', JSON.stringify(local));
      }

      const short = shortId(savedOrder.id);
      const message = buildOrderMessage({ ...savedOrder, short_id: short });
      const username = (state.settings.order_username || CFG.ORDER_USERNAME || 'snaketether').replace(/^@/, '');
      const tgLink = `https://t.me/${encodeURIComponent(username)}?text=${encodeURIComponent(message)}`;

      // Save last order message for copy
      state.lastOrderMessage = message;
      state.lastOrderLink = tgLink;

      els.successOrderId.textContent = short;
      els.successTgLink.href = tgLink;
      els.successTgLink.onclick = (ev) => {
        // В Telegram Mini App открываем ссылку через openLink (надёжнее)
        if (state.tg && typeof state.tg.openLink === 'function') {
          ev.preventDefault();
          try { state.tg.openLink(tgLink); } catch (_) { window.open(tgLink, '_blank'); }
        }
        // В обычном браузере сработает обычный переход по ссылке
      };

      clearCart();
      renderProducts();
      goSuccess();

      // Try to open chat immediately
      try {
        if (state.tg && typeof state.tg.openLink === 'function') {
          state.tg.openLink(tgLink);
        } else {
          // don't force-popup-block; user can click button
        }
      } catch (_) {}

    } catch (err) {
      console.error(err);
      toast('Не удалось оформить заказ. Проверьте подключение.', true);
    } finally {
      els.submitOrderBtn.disabled = false;
      els.submitOrderBtn.textContent = 'Оформить заказ';
    }
  }
  // ---------- Data loading ----------
  state.productsLoaded = false;

  async function loadSettings() {
    if (!sb) return;
    try {
      const { data, error } = await sb.from('settings').select('key,value').eq('key', 'shop').maybeSingle();
      if (error) throw error;
      if (data && data.value) {
        const v = data.value || {};
        if (v.delivery_fee !== undefined) state.settings.delivery_fee = toInt(v.delivery_fee, state.settings.delivery_fee);
        if (v.free_from !== undefined) state.settings.free_from = toInt(v.free_from, state.settings.free_from);
        if (v.service_fee !== undefined) state.settings.service_fee = toInt(v.service_fee, state.settings.service_fee);
        if (v.order_username) state.settings.order_username = String(v.order_username).replace(/^@/, '');
        if (v.currency) state.settings.currency = v.currency;
        if (v.name) state.settings.name = v.name;
      }
      renderHeroNote();
    } catch (e) {
      console.warn('loadSettings error', e);
    }
  }

  async function loadCatalog() {
    if (!sb) {
      // Demo fallback
      state.products = getDemoProducts();
      state.variantsByProduct = getDemoVariants();
      state.productsLoaded = true;
      renderProducts();
      return;
    }
    try {
      setStatus(els.catalogStatus, 'Загружаем товары...');
      show(els.catalogStatus);
      const { data: products, error: pErr } = await sb
        .from('products')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (pErr) throw pErr;

      const { data: variants, error: vErr } = await sb
        .from('product_variants')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (vErr) throw vErr;

      state.products = Array.isArray(products) ? products : [];
      const map = {};
      (Array.isArray(variants) ? variants : []).forEach(v => {
        const pid = v.product_id;
        if (!map[pid]) map[pid] = [];
        map[pid].push(v);
      });
      state.variantsByProduct = map;
      state.productsLoaded = true;
      renderProducts();
    } catch (e) {
      console.error('loadCatalog error', e);
      state.productsLoaded = true;
      setStatus(els.catalogStatus, 'Не удалось загрузить товары. Проверьте настройки Supabase в config.js.');
      show(els.catalogStatus);
    }
  }

  function getDemoProducts() {
    return [
      { id: 'demo-1', name: 'WAKA 20.000', category: 'Одноразки', price: 1750, description: '20 000 затяжек', image_url: '', badge: 'NEW', in_stock: true, stock_qty: 10, sort_order: 1, is_active: true },
      { id: 'demo-2', name: 'ЗЛАЯ МОНАШКА 30.000', category: 'Одноразки', price: 2100, description: 'Самая крепкая одноразка в России', image_url: '', badge: 'HIT', in_stock: true, stock_qty: 10, sort_order: 2, is_active: true },
      { id: 'demo-3', name: 'Жидкость (пример)', category: 'Жидкости', price: 450, description: 'Пример жидкости, замените в админке', image_url: '', badge: null, in_stock: true, stock_qty: 20, sort_order: 3, is_active: true },
    ];
  }
  function getDemoVariants() {
    return {
      'demo-3': [
        { id: 'demo-v1', product_id: 'demo-3', name: 'Арбуз', stock_qty: 5, in_stock: true, sort_order: 1 },
        { id: 'demo-v2', product_id: 'demo-3', name: 'Виноград', stock_qty: 5, in_stock: true, sort_order: 2 },
        { id: 'demo-v3', product_id: 'demo-3', name: 'Манго', stock_qty: 5, in_stock: true, sort_order: 3 },
      ]
    };
  }
  // ---------- Admin auth ----------
  async function verifyAdmin() {
    // Must be the configured Telegram user
    if (!isOwnerById()) return false;
    // If no supabase, allow local demo for owner (UI only)
    if (!sb) { state.adminVerified = true; return true; }

    const initData = getInitData();
    // If opened outside Telegram (browser testing) we cannot verify initData.
    // Allow only when there's no initData AND we are in local dev? No.
    // Safe fallback: if initData exists, verify via RPC. If not, deny.
    if (!initData) {
      // Allow browser preview for the owner ID only when not in Telegram? Can't know ID outside TG.
      // So deny admin actions that need server verification.
      console.warn('No Telegram initData; admin server verification unavailable.');
      state.adminVerified = false;
      return false;
    }

    try {
      const { data, error } = await sb.rpc('admin_check', { init_data: initData });
      if (error) {
        console.warn('admin_check rpc error', error);
        // Fallback: if RPC not installed yet, allow UI but warn (DB writes will fail if policies strict)
        // We'll treat as not verified for writes.
        state.adminVerified = false;
        return false;
      }
      state.adminVerified = !!data;
      return state.adminVerified;
    } catch (e) {
      console.warn('admin_check failed', e);
      state.adminVerified = false;
      return false;
    }
  }

  async function adminRpc(fnName, args = {}) {
    if (!sb) throw new Error('Supabase не настроен');
    const initData = getInitData();
    if (!initData) throw new Error('Откройте мини-приложение из Telegram (нужна подпись Telegram).');
    const payload = { init_data: initData, ...args };
    const { data, error } = await sb.rpc(fnName, payload);
    if (error) throw error;
    return data;
  }
  // ---------- Admin: Orders ----------
  async function loadOrders() {
    setStatus(els.ordersStatus, 'Загрузка заказов...');
    els.ordersList.innerHTML = '';
    if (!sb) {
      const local = JSON.parse(localStorage.getItem('tide_local_orders') || '[]');
      state.orders = local.filter(o => !!o.archived === !!state.ordersArchived);
      renderOrders();
      return;
    }
    try {
      let orders;
      try {
        orders = await adminRpc('admin_list_orders', { p_archived: !!state.ordersArchived });
      } catch (e) {
        // fallback for old RPC signature
        orders = await adminRpc('admin_list_orders');
        orders = (Array.isArray(orders) ? orders : []).filter(o => !!o.archived === !!state.ordersArchived);
      }
      state.orders = Array.isArray(orders) ? orders : [];
      renderOrders();
    } catch (e) {
      console.error(e);
      setStatus(els.ordersStatus, 'Не удалось загрузить заказы. Выполните в Supabase SQL файл supabase-orders-archive.sql (архив + списание остатков).');
    }
  }

  function renderOrders() {
    const list = state.orders || [];
    if (list.length === 0) {
      setStatus(els.ordersStatus, state.ordersArchived ? 'В архиве пока пусто.' : 'Активных заказов нет.');
      els.ordersList.innerHTML = '';
      return;
    }
    setStatus(els.ordersStatus, (state.ordersArchived ? 'Архив' : 'Активные') + ': ' + list.length);
    els.ordersList.innerHTML = list.map(o => orderCardHTML(o)).join('');
    els.ordersList.querySelectorAll('[data-order-status]').forEach(sel => {
      sel.addEventListener('change', async () => {
        const id = sel.getAttribute('data-order-status');
        const status = sel.value;
        sel.disabled = true;
        try {
          await adminRpc('admin_update_order_status', { p_order_id: id, p_status: status });
          toast(status === 'done' ? 'Статус обновлён, остатки пересчитаны' : 'Статус обновлён');
          await loadOrders();
          if (state.adminTab === 'products') await loadAdminProducts();
          await loadCatalog();
        } catch (e) {
          console.error(e);
          toast('Не удалось обновить статус: ' + ((e && e.message) || 'ошибка'), true);
          sel.disabled = false;
          await loadOrders();
        }
      });
    });
    els.ordersList.querySelectorAll('[data-order-copy]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-order-copy');
        const o = state.orders.find(x => String(x.id) === String(id));
        if (!o) return;
        const msg = buildOrderMessage({ ...o, short_id: shortId(o.id) });
        await copyText(msg);
        toast('Текст заказа скопирован');
      });
    });
    els.ordersList.querySelectorAll('[data-order-open-chat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const username = btn.getAttribute('data-order-open-chat');
        if (!username) { toast('У клиента нет username', true); return; }
        const url = `https://t.me/${encodeURIComponent(username)}`;
        openLink(url);
      });
    });

    els.ordersList.querySelectorAll('[data-order-archive]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-order-archive');
        const archived = btn.getAttribute('data-archived') === '1';
        btn.disabled = true;
        try {
          await adminRpc('admin_set_order_archived', { p_order_id: id, p_archived: archived });
          toast(archived ? 'Заказ перенесён в архив' : 'Заказ возвращён из архива');
          await loadOrders();
        } catch (e) {
          console.error(e);
          toast('Не удалось изменить архив: ' + ((e && e.message) || 'Выполните SQL supabase-orders-archive.sql'), true);
          btn.disabled = false;
        }
      });
    });
  }

  function orderCardHTML(o) {
    const items = Array.isArray(o.items) ? o.items : [];
    const status = o.status || 'new';
    const statusLabel = status === 'new' ? 'Новый' : status === 'done' ? 'Выполнен' : status === 'canceled' ? 'Отменён' : status;
    const customerUsername = (o.customer_username || '').replace(/^@/, '');
    const itemsHTML = items.map(it => {
      const v = it.variant_name ? ` (${esc(it.variant_name)})` : '';
      return `<li>${esc(it.name)}${v} — ${toInt(it.qty,0)} шт × ${money(it.price)}</li>`;
    }).join('');

    return `
      <article class="order-card">
        <div class="order-top">
          <div>
            <p class="order-id">Заказ #${esc(shortId(o.id))}</p>
            <div class="order-date">${esc(formatDate(o.created_at))}</div>
          </div>
          <span class="order-status ${esc(status)}">${esc(statusLabel)}</span>
        </div>
        <div class="order-grid">
          <div class="order-block">
            <h4>Состав</h4>
            <ul class="order-lines">${itemsHTML || '<li>—</li>'}</ul>
          </div>
          <div class="order-block">
            <h4>Клиент</h4>
            <div class="order-customer">
              <div><strong>${esc(o.customer_name || '—')}</strong></div>
              <div>${esc(o.customer_phone || '—')}</div>
              <div>${o.delivery_type === 'pickup' ? 'Самовывоз' : 'Доставка'}${o.address ? `, ${esc(o.address)}` : ''}</div>
              ${customerUsername ? `<div>@${esc(customerUsername)}</div>` : `<div class="muted">Username не указан</div>`}
              ${o.comment ? `<div class="muted">Комментарий: ${esc(o.comment)}</div>` : ''}
            </div>
          </div>
        </div>
        <div class="order-total">
          <div class="order-total-sum">${money(o.total)}</div>
          <div class="order-actions">
            <select data-order-status="${esc(o.id)}">
              <option value="new" ${status === 'new' ? 'selected' : ''}>Новый</option>
              <option value="done" ${status === 'done' ? 'selected' : ''}>Выполнен</option>
              <option value="canceled" ${status === 'canceled' ? 'selected' : ''}>Отменён</option>
            </select>
            <button class="btn btn-ghost btn-small" data-order-copy="${esc(o.id)}">Скопировать</button>
            <button class="btn btn-ghost btn-small" data-order-open-chat="${esc(customerUsername)}" ${!customerUsername ? 'disabled' : ''}>Написать клиенту</button>
            <button class="btn btn-ghost btn-small" data-order-archive="${esc(o.id)}" data-archived="${state.ordersArchived ? '0' : '1'}">${state.ordersArchived ? 'Вернуть из архива' : 'В архив'}</button>
          </div>
        </div>
      </article>
    `;
  }

  // ---------- Admin: Products ----------
  async function loadAdminProducts() {
    setStatus(els.adminProductsStatus, 'Загрузка товаров...');
    els.adminProductsList.innerHTML = '';
    // Use already loaded catalog if present, but refresh from server for admin
    if (!sb) {
      renderAdminProducts();
      return;
    }
    try {
      await loadCatalog();
      renderAdminProducts();
    } catch (e) {
      console.error(e);
      setStatus(els.adminProductsStatus, 'Не удалось загрузить товары.');
    }
  }

  function renderAdminProducts() {
    const list = state.products.slice().sort((a,b) => {
      const ca = CATEGORIES.indexOf(a.category);
      const cb = CATEGORIES.indexOf(b.category);
      return (ca === -1 ? 999 : ca) - (cb === -1 ? 999 : cb)
        || toInt(a.sort_order,100) - toInt(b.sort_order,100)
        || String(a.name).localeCompare(String(b.name));
    });

    if (list.length === 0) {
      setStatus(els.adminProductsStatus, 'Товаров пока нет.');
      els.adminProductsList.innerHTML = '';
      return;
    }
    setStatus(els.adminProductsStatus, `Товаров: ${list.length}`);
    els.adminProductsList.innerHTML = list.map(p => {
      const vars = activeVariantsFor(p.id);
      const stock = vars.length > 0
        ? vars.reduce((s,v)=>s+toInt(v.stock_qty,0),0)
        : toInt(p.stock_qty,0);
      const stockLabel = vars.length > 0 ? `Остаток: ${stock} (${vars.length} вкусов)` : `Остаток: ${stock}`;
      const img = p.image_url
        ? `<img class="admin-product-thumb" src="${esc(p.image_url)}" alt="">`
        : `<div class="admin-product-thumb placeholder">фото</div>`;
      return `
        <div class="admin-product-row">
          ${img}
          <div>
            <p class="admin-product-name">${esc(p.name)}</p>
            <div class="admin-product-meta">
              <span>${esc(p.category)}</span>
              <span>${money(p.price)}</span>
              <span>${esc(stockLabel)}</span>
              <span class="pill ${p.is_active ? 'green' : 'gray'}">${p.is_active ? 'В каталоге' : 'Скрыт'}</span>
              ${!p.in_stock ? '<span class="pill red">Нет в наличии</span>' : ''}
            </div>
          </div>
          <div class="admin-product-actions">
            <button class="btn btn-ghost btn-small" data-edit-product="${esc(p.id)}">Редактировать</button>
          </div>
        </div>
      `;
    }).join('');

    els.adminProductsList.querySelectorAll('[data-edit-product]').forEach(btn => {
      btn.addEventListener('click', () => openProductEditor(btn.getAttribute('data-edit-product')));
    });
  }
  // ---------- Admin: Product editor ----------
  function openProductEditor(productId = null) {
    state.editingProductId = productId;
    const p = productId ? productById(productId) : null;
    els.editorTitle.textContent = p ? 'Редактировать товар' : 'Новый товар';
    els.editorStatus.textContent = '';
    hide(els.deleteProductBtn);

    if (p) {
      els.productId.value = p.id;
      els.productName.value = p.name || '';
      els.productCategory.value = p.category || CATEGORIES[0];
      els.productPrice.value = toInt(p.price, 0);
      if (els.productOldPrice) els.productOldPrice.value = toInt(p.old_price, 0) || '';
      els.productDescription.value = p.description || '';
      els.productBadge.value = p.badge || '';
      els.productStockQty.value = toInt(p.stock_qty, 0);
      els.productInStock.checked = !!p.in_stock;
      els.productActive.checked = !!p.is_active;
      els.productImageUrl.value = p.image_url || '';
      setImagePreview(p.image_url || '');
      state.editingVariants = activeVariantsFor(p.id).map(v => ({
        id: v.id,
        name: v.name || '',
        stock_qty: toInt(v.stock_qty, 0),
        in_stock: !!v.in_stock,
        sort_order: toInt(v.sort_order, 100),
      }));
      show(els.deleteProductBtn);
    } else {
      els.productId.value = '';
      els.productName.value = '';
      els.productCategory.value = state.activeCategory || CATEGORIES[0];
      els.productPrice.value = 0;
      if (els.productOldPrice) els.productOldPrice.value = '';
      els.productDescription.value = '';
      els.productBadge.value = '';
      els.productStockQty.value = 0;
      els.productInStock.checked = true;
      els.productActive.checked = true;
      els.productImageUrl.value = '';
      els.productImageFile.value = '';
      setImagePreview('');
      state.editingVariants = [];
    }

    renderVariantEditor();
    updateDiscountPreview();
    show(els.editorModal);
    document.body.style.overflow = 'hidden';
  }

  function closeEditor() {
    hide(els.editorModal);
    document.body.style.overflow = '';
    state.editingProductId = null;
    state.editingVariants = [];
    els.productImageFile.value = '';
  }

  function setImagePreview(url) {
    if (url) {
      els.productImagePreview.src = url;
      els.productImagePreview.classList.remove('empty');
      els.productImagePreview.style.display = '';
    } else {
      els.productImagePreview.src = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="100%" height="100%" fill="#f0f0f0"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#aaa" font-family="Arial" font-size="14">Нет фото</text></svg>');
      els.productImagePreview.classList.add('empty');
      els.productImagePreview.style.display = '';
    }
  }

  function updateDiscountPreview() {
    if (!els.productDiscountPreview) return;
    const price = toInt(els.productPrice.value, 0);
    const oldPrice = toInt(els.productOldPrice ? els.productOldPrice.value : 0, 0);
    if (oldPrice > 0 && price > 0 && oldPrice > price) {
      const pct = Math.round((1 - price / oldPrice) * 100);
      els.productDiscountPreview.value = '-' + pct + '% (' + (oldPrice - price).toLocaleString('ru-RU') + ' ₽)';
    } else if (oldPrice > 0 && oldPrice <= price) {
      els.productDiscountPreview.value = 'Старая цена должна быть больше новой';
    } else {
      els.productDiscountPreview.value = '—';
    }
  }

  function renderVariantEditor() {
    if (!state.editingVariants.length) {
      els.variantsList.innerHTML = '<p class="muted small">Вкусов пока нет. Нажмите «+ Вкус», чтобы добавить.</p>';
      return;
    }
    els.variantsList.innerHTML = state.editingVariants.map((v, idx) => `
      <div class="variant-row" data-variant-idx="${idx}">
        <input type="text" placeholder="Название вкуса" value="${esc(v.name)}" data-v-name="${idx}" />
        <input type="number" min="0" step="1" placeholder="Кол-во" value="${toInt(v.stock_qty,0)}" data-v-qty="${idx}" />
        <label class="variant-stock-label">
          <input type="checkbox" ${v.in_stock ? 'checked' : ''} data-v-stock="${idx}" />
          В наличии
        </label>
        <button type="button" class="variant-remove" data-v-remove="${idx}" title="Удалить вкус">×</button>
      </div>
    `).join('');

    els.variantsList.querySelectorAll('[data-v-name]').forEach(inp => {
      inp.addEventListener('input', () => { state.editingVariants[Number(inp.getAttribute('data-v-name'))].name = inp.value; });
    });
    els.variantsList.querySelectorAll('[data-v-qty]').forEach(inp => {
      inp.addEventListener('input', () => { state.editingVariants[Number(inp.getAttribute('data-v-qty'))].stock_qty = toInt(inp.value, 0); });
    });
    els.variantsList.querySelectorAll('[data-v-stock]').forEach(inp => {
      inp.addEventListener('change', () => { state.editingVariants[Number(inp.getAttribute('data-v-stock'))].in_stock = inp.checked; });
    });
    els.variantsList.querySelectorAll('[data-v-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-v-remove'));
        state.editingVariants.splice(idx, 1);
        renderVariantEditor();
      });
    });
  }

  function addVariantRow() {
    state.editingVariants.push({
      id: null,
      name: '',
      stock_qty: 0,
      in_stock: true,
      sort_order: (state.editingVariants.length + 1) * 10,
    });
    renderVariantEditor();
  }
  async function uploadProductImageIfNeeded(productId) {
    const file = els.productImageFile.files && els.productImageFile.files[0];
    if (!file) return null;
    if (!sb) throw new Error('Supabase не настроен для загрузки фото');
    if (!state.adminVerified) throw new Error('Админ не подтверждён. Откройте Mini App из Telegram под аккаунтом владельца.');

    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `products/${productId || 'new'}_${Date.now()}.${ext}`;

    // We need storage upload via authenticated admin context. With RLS, anon cannot upload.
    // So we upload through an admin RPC that returns a signed upload token? Not available.
    // Alternative: use a Supabase Edge Function for upload signing. But easier: upload via
    // a special RPC is not possible for storage. 
    // Pragmatic approach: use public bucket but restrict by a policy is complex.
    // Instead we upload using supabase storage with anon key ONLY IF bucket allows insert for anon.
    // We'll include SQL/policy for this in admin setup (bucket policy allowing insert for anon is unsafe).
    // Better: provide a signed-upload edge function; but to keep 0-rub simple, we do a workaround:
    // store image as base64? no (too big). 
    // We'll do: admin uploads via storage.from(...).upload using anon key but bucket must allow.
    // For simplicity and 0-rub: make bucket public and allow uploads only via an RPC-checked edge function.
    // Fallback: allow direct upload by anon in SQL policy (user asked for simple). We'll add note.
    const { data, error } = await sb.storage.from('product-images').upload(path, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type || undefined,
    });
    if (error) throw error;
    const { data: pub } = sb.storage.from('product-images').getPublicUrl(data.path);
    return pub.publicUrl;
  }

  async function saveProduct(e) {
    e.preventDefault();
    const id = els.productId.value || null;
    const name = els.productName.value.trim();
    const category = els.productCategory.value;
    const price = toInt(els.productPrice.value, 0);
    const oldPrice = Math.max(0, toInt(els.productOldPrice ? els.productOldPrice.value : 0, 0));
    const description = els.productDescription.value.trim();
    const badge = (els.productBadge.value || '').trim() || null;
    const stockQty = toInt(els.productStockQty.value, 0);
    const inStock = !!els.productInStock.checked;
    const isActive = !!els.productActive.checked;
    let imageUrl = els.productImageUrl.value.trim();

    if (!name) { toast('Введите название товара', true); return; }
    if (price < 0) { toast('Цена не может быть отрицательной', true); return; }

    // Validate variants
    const cleanVariants = state.editingVariants
      .map((v, idx) => ({
        id: v.id || null,
        name: (v.name || '').trim(),
        stock_qty: Math.max(0, toInt(v.stock_qty, 0)),
        in_stock: !!v.in_stock,
        sort_order: (idx + 1) * 10,
      }))
      .filter(v => v.name.length > 0);

    els.saveProductBtn.disabled = true;
    els.saveProductBtn.textContent = 'Сохраняем...';
    els.editorStatus.textContent = 'Сохранение...';

    try {
      // Upload image if selected
      const uploadedUrl = await uploadProductImageIfNeeded(id || 'new');
      if (uploadedUrl) {
        imageUrl = uploadedUrl;
        els.productImageUrl.value = uploadedUrl;
        setImagePreview(uploadedUrl);
      }

      const payload = {
        name,
        category,
        price,
        old_price: oldPrice,
        description,
        badge,
        stock_qty: stockQty,
        in_stock: inStock,
        is_active: isActive,
        image_url: imageUrl,
      };

      const saved = await adminRpc('admin_upsert_product', {
        p_product_id: id,
        p_payload: payload,
        p_variants: cleanVariants,
      });

      toast('Товар сохранён');
      await loadCatalog();
      renderAdminProducts();
      // keep editor open but update id
      if (saved && saved.id) {
        els.productId.value = saved.id;
        state.editingProductId = saved.id;
        els.editorTitle.textContent = 'Редактировать товар';
        show(els.deleteProductBtn);
        // refresh variants from server copy
        state.editingVariants = activeVariantsFor(saved.id).map(v => ({
          id: v.id, name: v.name || '', stock_qty: toInt(v.stock_qty,0), in_stock: !!v.in_stock, sort_order: toInt(v.sort_order,100)
        }));
        renderVariantEditor();
      }
      els.editorStatus.textContent = 'Сохранено.';
    } catch (err) {
      console.error(err);
      const msg = (err && err.message) ? err.message : 'Ошибка сохранения';
      els.editorStatus.textContent = 'Ошибка: ' + msg;
      toast('Не удалось сохранить товар: ' + msg, true);
    } finally {
      els.saveProductBtn.disabled = false;
      els.saveProductBtn.textContent = 'Сохранить';
    }
  }

  async function deleteProduct() {
    const id = els.productId.value;
    if (!id) return;
    const p = productById(id);
    const name = p ? p.name : 'товар';
    if (!confirm(`Удалить "${name}"? Это действие нельзя отменить.`)) return;

    els.deleteProductBtn.disabled = true;
    try {
      await adminRpc('admin_delete_product', { p_product_id: id });
      toast('Товар удалён');
      closeEditor();
      await loadCatalog();
      renderAdminProducts();
    } catch (e) {
      console.error(e);
      toast('Не удалось удалить: ' + ((e && e.message) || 'ошибка'), true);
    } finally {
      els.deleteProductBtn.disabled = false;
    }
  }
  // ---------- Admin: Settings ----------
  function fillSettingsForm() {
    els.settingDeliveryFee.value = toInt(state.settings.delivery_fee, 0);
    els.settingFreeFrom.value = toInt(state.settings.free_from, 0);
    els.settingServiceFee.value = toInt(state.settings.service_fee, 0);
    els.settingOrderUsername.value = (state.settings.order_username || '').replace(/^@/, '');
  }

  async function saveSettings(e) {
    e.preventDefault();
    const payload = {
      name: CFG.SHOP_NAME || 'tide store',
      city: CFG.CITY || 'Екатеринбург',
      currency: CFG.CURRENCY || '₽',
      delivery_fee: Math.max(0, toInt(els.settingDeliveryFee.value, 0)),
      free_from: Math.max(0, toInt(els.settingFreeFrom.value, 0)),
      service_fee: Math.max(0, toInt(els.settingServiceFee.value, 0)),
      order_username: (els.settingOrderUsername.value || '').trim().replace(/^@/, '') || 'snaketether',
    };

    els.settingsSaveStatus.textContent = 'Сохраняем...';
    try {
      await adminRpc('admin_save_settings', { p_value: payload });
      state.settings = { ...state.settings, ...payload };
      els.settingsSaveStatus.textContent = 'Сохранено.';
      toast('Настройки сохранены');
      renderCart();
    } catch (err) {
      console.error(err);
      els.settingsSaveStatus.textContent = 'Ошибка: ' + ((err && err.message) || 'не удалось сохранить');
      toast('Не удалось сохранить настройки', true);
    }
  }

  // ---------- Admin tabs / render ----------
  function renderAdmin() {
    // tabs
    document.querySelectorAll('.admin-tab').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-admin-tab') === state.adminTab);
    });
    els.adminOrdersTab.classList.toggle('hidden', state.adminTab !== 'orders');
    els.adminProductsTab.classList.toggle('hidden', state.adminTab !== 'products');
    els.adminSettingsTab.classList.toggle('hidden', state.adminTab !== 'settings');

    if (els.ordersTabActive) els.ordersTabActive.classList.toggle('active', !state.ordersArchived);
    if (els.ordersTabArchived) els.ordersTabArchived.classList.toggle('active', !!state.ordersArchived);

    if (state.adminTab === 'orders') loadOrders();
    if (state.adminTab === 'products') loadAdminProducts();
    if (state.adminTab === 'settings') fillSettingsForm();
  }
  // ---------- Helpers ----------
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      document.body.removeChild(ta);
      return true;
    }
  }

  function openLink(url) {
    try {
      if (state.tg && typeof state.tg.openTelegramLink === 'function' && url.startsWith('https://t.me/')) {
        state.tg.openTelegramLink(url);
        return;
      }
      if (state.tg && typeof state.tg.openLink === 'function') {
        state.tg.openLink(url);
        return;
      }
    } catch (_) {}
    window.open(url, '_blank');
  }

  // ---------- Events ----------
  function bindEvents() {
    els.cartBtn.addEventListener('click', goCart);
    els.backToCatalogFromCart.addEventListener('click', goCatalog);
    els.backToCartFromCheckout.addEventListener('click', goCart);
    els.backToCatalogFromAdmin.addEventListener('click', goCatalog);

    els.productModalBackdrop.addEventListener('click', closeProductModal);
    els.productModalClose.addEventListener('click', closeProductModal);
    els.editorModalBackdrop.addEventListener('click', closeEditor);
    els.editorModalClose.addEventListener('click', closeEditor);
    els.cancelEditBtn.addEventListener('click', closeEditor);

    document.querySelectorAll('input[name="deliveryType"]').forEach(r => {
      r.addEventListener('change', () => { syncAddressVisibility(); renderCheckoutTotals(); });
    });

    els.checkoutForm.addEventListener('submit', submitOrder);

    els.successCopyBtn.addEventListener('click', async () => {
      if (state.lastOrderMessage) {
        await copyText(state.lastOrderMessage);
        toast('Текст заказа скопирован');
      }
    });
    els.successBackBtn.addEventListener('click', () => { goCatalog(); });

    // Admin
    els.adminBtn.addEventListener('click', async () => {
      if (!isOwnerById()) { toast('Админка доступна только владельцу', true); return; }
      const ok = await verifyAdmin();
      if (!ok) {
        // Still allow opening but show warning (server-side check failed)
        // For first setup, RPC may not be installed yet.
        toast('Откройте Mini App из Telegram владельца. Если вы уже в Telegram — установите SQL-функции админа (см. инструкцию).', true);
        // But still open so they can see UI? No, unsafe UX. Open only if owner in TG and no initData? no.
        // We'll allow opening UI but actions will fail with clear error.
      }
      // Only open if owner (id matches) and we are in Telegram context.
      const inTg = !!getInitData();
      if (!inTg) {
        toast('Админка работает только при открытии из Telegram.', true);
        return;
      }
      // even if RPC not installed, let them in (they will see error on load) - but better to try.
      if (!state.adminVerified) {
        // Try again once: maybe RPC missing but we should still let owner see admin to finish setup?
        // We'll block to be safe.
        toast('Проверка админа не пройдена. Установите SQL-функции из инструкции (admin_check).', true);
        return;
      }
      goAdmin();
    });

    document.querySelectorAll('[data-admin-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.adminTab = btn.getAttribute('data-admin-tab');
        renderAdmin();
      });
    });

    document.querySelectorAll('[data-orders-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.ordersArchived = btn.getAttribute('data-orders-view') === 'archived';
        renderAdmin();
      });
    });

    els.refreshOrdersBtn.addEventListener('click', loadOrders);
    els.refreshProductsBtn.addEventListener('click', loadAdminProducts);
    els.addProductBtn.addEventListener('click', () => openProductEditor(null));
    els.addVariantBtn.addEventListener('click', addVariantRow);
    els.productForm.addEventListener('submit', saveProduct);
    els.deleteProductBtn.addEventListener('click', deleteProduct);
    els.settingsForm.addEventListener('submit', saveSettings);

    els.productImageFile.addEventListener('change', () => {
      const file = els.productImageFile.files && els.productImageFile.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => { setImagePreview(String(ev.target.result || '')); };
      reader.readAsDataURL(file);
    });
    els.productImageUrl.addEventListener('input', () => {
      const url = els.productImageUrl.value.trim();
      if (url) setImagePreview(url);
    });
    if (els.productPrice) els.productPrice.addEventListener('input', updateDiscountPreview);
    if (els.productOldPrice) els.productOldPrice.addEventListener('input', updateDiscountPreview);
  }
  // ---------- Bootstrap ----------
  async function init() {
    initTelegram();
    initAgeGate();
    sb = initSupabase();

    // Show admin button only for owner
    if (isOwnerById()) {
      show(els.adminBtn);
    } else {
      hide(els.adminBtn);
    }

    // Default settings from config
    state.settings.delivery_fee = toInt(CFG.DEFAULT_DELIVERY_FEE, state.settings.delivery_fee);
    state.settings.free_from = toInt(CFG.DEFAULT_FREE_FROM, state.settings.free_from);
    state.settings.service_fee = toInt(CFG.DEFAULT_SERVICE_FEE, state.settings.service_fee);
    state.settings.order_username = (CFG.ORDER_USERNAME || state.settings.order_username || 'snaketether').replace(/^@/, '');
    state.settings.currency = CFG.CURRENCY || '₽';

    renderTabs();
    renderHeroNote();
    syncCartBadge();
    bindEvents();
    showView('catalogView');

    await loadSettings();
    await loadCatalog();
    renderCart(); // keep totals in sync
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
