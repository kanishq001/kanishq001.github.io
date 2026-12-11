/*
  NOVA demo store
  - Static front end: no backend and no real payment processing.
  - Cart is saved in localStorage.
  - GA4 ecommerce events are pushed to dataLayer for Google Tag Manager.
*/
(function () {
  'use strict';

  window.dataLayer = window.dataLayer || [];

  const CURRENCY = 'INR';
  const CART_KEY = 'nova_demo_cart_v1';
  const ORDER_KEY = 'nova_demo_pending_order_v1';
  const PURCHASE_SENT_PREFIX = 'nova_purchase_sent_';
  const SHIPPING_FEE = 99;
  const FREE_SHIPPING_THRESHOLD = 3000;

  const PRODUCTS = [
    { id: 'NOVA-001', name: 'Arc Wireless Headphones', category: 'Tech', price: 3499, oldPrice: 4299, emoji: '◉', art: 'art-tech', label: 'BESTSELLER', rating: '4.8 · 124 reviews', description: 'Your own little pocket of quiet. Arc pairs a comfortable over-ear fit with balanced sound and a battery that keeps the playlist going.' },
    { id: 'NOVA-002', name: 'Orbit Smart Watch', category: 'Tech', price: 4999, oldPrice: 5999, emoji: '◷', art: 'art-tech', label: 'POPULAR', rating: '4.7 · 86 reviews', description: 'A helpful companion for your everyday rhythm, with a clean display, activity tracking, and a lightweight all-day fit.' },
    { id: 'NOVA-003', name: 'Form Portable Speaker', category: 'Tech', price: 2499, oldPrice: 2999, emoji: '◖', art: 'art-tech', label: 'NEW', rating: '4.6 · 52 reviews', description: 'Small in size, big on atmosphere. Form brings clear, room-filling sound to a desk, a picnic, or a slow Sunday morning.' },
    { id: 'NOVA-004', name: 'Core Wireless Mouse', category: 'Tech', price: 1199, oldPrice: 1499, emoji: '◍', art: 'art-tech', label: '', rating: '4.5 · 63 reviews', description: 'A smooth, compact mouse with a comfortable shape and a fuss-free wireless connection for your daily setup.' },
    { id: 'NOVA-005', name: 'Halo Desk Lamp', category: 'Home', price: 1799, oldPrice: 2199, emoji: '☼', art: 'art-home', label: 'DESK FAVOURITE', rating: '4.9 · 98 reviews', description: 'A warm pool of light for focused work and slower evenings. Halo adds a little calm to your desk or bedside table.' },
    { id: 'NOVA-006', name: 'Arc Laptop Stand', category: 'Home', price: 1299, oldPrice: 1599, emoji: '⌑', art: 'art-home', label: '', rating: '4.6 · 71 reviews', description: 'A simple lift for your workspace. Arc helps create a more comfortable screen height and keeps your desk feeling uncluttered.' },
    { id: 'NOVA-007', name: 'Move Everyday Backpack', category: 'Lifestyle', price: 2999, oldPrice: 3599, emoji: '▱', art: 'art-lifestyle', label: 'EVERYDAY PICK', rating: '4.8 · 110 reviews', description: 'Ready for workdays, weekends, and everything between. Move keeps your daily essentials organised in a clean, versatile silhouette.' },
    { id: 'NOVA-008', name: 'Still Insulated Bottle', category: 'Lifestyle', price: 899, oldPrice: 1099, emoji: '♧', art: 'art-lifestyle', label: '', rating: '4.7 · 143 reviews', description: 'A reusable everyday companion designed to travel from your morning commute to your afternoon walk.' }
  ];

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const money = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: CURRENCY, maximumFractionDigits: 0 }).format(Number(amount) || 0);
  const getProduct = (id) => PRODUCTS.find((product) => product.id === id);

  function readCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      if (!Array.isArray(saved)) return [];
      return saved
        .filter((row) => getProduct(row.id) && Number.isFinite(Number(row.quantity)))
        .map((row) => ({ id: row.id, quantity: Math.max(1, Math.min(20, Math.floor(Number(row.quantity)))) }));
    } catch (error) {
      console.warn('Could not read the demo cart:', error);
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
  }

  function cartDetails() {
    const cart = readCart();
    const items = cart.map((row) => {
      const product = getProduct(row.id);
      return product ? { ...product, quantity: row.quantity } : null;
    }).filter(Boolean);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    return { items, subtotal, shipping, total: subtotal + shipping, itemCount: items.reduce((sum, item) => sum + item.quantity, 0) };
  }

  function gaItem(product, quantity = 1, index) {
    const item = {
      item_id: product.id,
      item_name: product.name,
      item_brand: 'NOVA',
      item_category: product.category,
      price: product.price,
      quantity
    };
    if (Number.isInteger(index)) item.index = index;
    return item;
  }

  function pushEcommerceEvent(eventName, ecommerce, extra = {}) {
    // Clear the previous ecommerce object before every ecommerce event.
    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({ event: eventName, ecommerce, ...extra });
  }

  function pushUiEvent(eventName, parameters = {}) {
    window.dataLayer.push({ event: eventName, ...parameters });
  }

  function updateCartCount() {
    const count = cartDetails().itemCount;
    $$('[data-cart-count]').forEach((node) => { node.textContent = String(count); });
  }

  function productCard(product, index, listName) {
    const safeName = escapeHtml(product.name);
    const safeCategory = escapeHtml(product.category);
    const label = product.label ? `<span class="product-flag">${escapeHtml(product.label)}</span>` : '';
    return `
      <article class="product-card">
        <div class="product-card-media ${product.art}">
          ${label}
          <a class="product-art" href="product.html?id=${encodeURIComponent(product.id)}" aria-label="View ${safeName}">${product.emoji}</a>
          <button class="product-quick-add" type="button" data-action="add-to-cart" data-product-id="${product.id}" aria-label="Add ${safeName} to cart">+</button>
        </div>
        <div class="product-card-meta">
          <div>
            <a class="product-card-title" href="product.html?id=${encodeURIComponent(product.id)}" data-action="select-product" data-product-id="${product.id}" data-list-name="${escapeHtml(listName || 'Product list')}" data-index="${index}">${safeName}</a>
            <p class="product-category">${safeCategory}</p>
          </div>
          <div class="product-price">${money(product.price)}</div>
        </div>
        <div class="product-rating">★ ${escapeHtml(product.rating)}</div>
      </article>`;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  }

  function renderProductList(container, products, listName) {
    if (!container) return;
    container.innerHTML = products.map((product, index) => productCard(product, index, listName)).join('');
    if (products.length) {
      pushEcommerceEvent('view_item_list', {
        item_list_id: listName.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
        item_list_name: listName,
        currency: CURRENCY,
        items: products.map((product, index) => gaItem(product, 1, index))
      });
    }
  }

  function addToCart(productId, quantity = 1) {
    const product = getProduct(productId);
    if (!product) return;
    const cart = readCart();
    const existing = cart.find((row) => row.id === productId);
    if (existing) existing.quantity = Math.min(20, existing.quantity + quantity);
    else cart.push({ id: productId, quantity: Math.max(1, Math.min(20, quantity)) });
    saveCart(cart);
    pushEcommerceEvent('add_to_cart', {
      currency: CURRENCY,
      value: product.price * quantity,
      items: [gaItem(product, quantity)]
    });
    showToast(`${product.name} added to your cart`);
  }

  function removeFromCart(productId) {
    const cart = readCart();
    const row = cart.find((entry) => entry.id === productId);
    const product = getProduct(productId);
    if (!row || !product) return;
    pushEcommerceEvent('remove_from_cart', {
      currency: CURRENCY,
      value: product.price * row.quantity,
      items: [gaItem(product, row.quantity)]
    });
    saveCart(cart.filter((entry) => entry.id !== productId));
    renderCart(false);
  }

  function changeQuantity(productId, nextQuantity) {
    const cart = readCart();
    const row = cart.find((entry) => entry.id === productId);
    if (!row) return;
    const product = getProduct(productId);
    const oldQuantity = row.quantity;
    const quantity = Math.max(1, Math.min(20, nextQuantity));
    if (quantity === oldQuantity) return;
    row.quantity = quantity;
    saveCart(cart);
    if (product && quantity > oldQuantity) {
      pushEcommerceEvent('add_to_cart', { currency: CURRENCY, value: product.price * (quantity - oldQuantity), items: [gaItem(product, quantity - oldQuantity)] });
    } else if (product && quantity < oldQuantity) {
      pushEcommerceEvent('remove_from_cart', { currency: CURRENCY, value: product.price * (oldQuantity - quantity), items: [gaItem(product, oldQuantity - quantity)] });
    }
    renderCart(false);
  }

  function showToast(message) {
    let toast = $('#site-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'site-toast';
      toast.className = 'site-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('visible');
    window.clearTimeout(showToast.timeoutId);
    showToast.timeoutId = window.setTimeout(() => toast.classList.remove('visible'), 2200);
  }

  function initHomePage() {
    const container = $('#featured-products');
    if (!container) return;
    const featured = [PRODUCTS[0], PRODUCTS[4], PRODUCTS[6], PRODUCTS[2]];
    renderProductList(container, featured, 'Homepage featured products');
  }

  function initProductPage() {
    const listing = $('#product-listing-view');
    const detail = $('#product-detail-view');
    if (!listing || !detail) return;

    const params = new URLSearchParams(window.location.search);
    const productId = params.get('id');
    if (productId) {
      const product = getProduct(productId);
      listing.classList.add('hidden');
      detail.classList.remove('hidden');
      if (!product) {
        detail.innerHTML = `<div class="empty-results"><span>⌕</span><h2>We couldn't find that product.</h2><p>It may have moved to another shelf.</p><a class="button button-outline" href="product.html">Back to all products</a></div>`;
        return;
      }
      $('#breadcrumb-current').textContent = product.name;
      document.title = `${product.name} — NOVA`;
      detail.innerHTML = `
        <div class="detail-grid">
          <div class="detail-art ${product.art}"><div class="product-art">${product.emoji}</div></div>
          <div class="detail-copy">
            <p class="eyebrow">THE NOVA COLLECTION</p>
            <p class="detail-category">${escapeHtml(product.category)} · ${escapeHtml(product.id)}</p>
            <h1>${escapeHtml(product.name)}</h1>
            <div class="product-rating">★ ${escapeHtml(product.rating)}</div>
            <p class="detail-price">${money(product.price)} <span class="old-price">${money(product.oldPrice)}</span></p>
            <p class="detail-description">${escapeHtml(product.description)}</p>
            <div class="detail-actions">
              <div class="detail-quantity"><button type="button" data-action="detail-minus" aria-label="Decrease quantity">−</button><span id="detail-quantity">1</span><button type="button" data-action="detail-plus" aria-label="Increase quantity">+</button></div>
              <button class="button button-dark" type="button" data-action="detail-add" data-product-id="${product.id}">Add to cart <span>↗</span></button>
            </div>
            <a class="detail-back" href="product.html">← Back to all products</a>
          </div>
        </div>`;
      pushEcommerceEvent('view_item', { currency: CURRENCY, value: product.price, items: [gaItem(product)] });
      let detailQuantity = 1;
      detail.addEventListener('click', (event) => {
        const action = event.target.closest('[data-action]')?.dataset.action;
        if (action === 'detail-minus') detailQuantity = Math.max(1, detailQuantity - 1);
        if (action === 'detail-plus') detailQuantity = Math.min(20, detailQuantity + 1);
        if (action === 'detail-add') addToCart(product.id, detailQuantity);
        const quantityNode = $('#detail-quantity');
        if (quantityNode) quantityNode.textContent = String(detailQuantity);
      });
      return;
    }

    const categoryFilter = $('#category-filter');
    const searchInput = $('#product-search');
    const sortSelect = $('#sort-products');
    const grid = $('#all-products');
    const count = $('#result-count');
    const noResults = $('#no-results');
    const initialCategory = params.get('category');
    if (initialCategory && ['Tech', 'Home', 'Lifestyle'].includes(initialCategory)) categoryFilter.value = initialCategory;

    function applyFilters(trackFilter = false) {
      const category = categoryFilter.value;
      const searchTerm = searchInput.value.trim().toLowerCase();
      let filtered = PRODUCTS.filter((product) => {
        const matchesCategory = category === 'All' || product.category === category;
        const matchesSearch = !searchTerm || `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(searchTerm);
        return matchesCategory && matchesSearch;
      });
      if (sortSelect.value === 'price-low') filtered.sort((a, b) => a.price - b.price);
      if (sortSelect.value === 'price-high') filtered.sort((a, b) => b.price - a.price);
      if (sortSelect.value === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name));
      count.textContent = `${filtered.length} product${filtered.length === 1 ? '' : 's'}`;
      grid.classList.toggle('hidden', filtered.length === 0);
      noResults.classList.toggle('hidden', filtered.length !== 0);
      renderProductList(grid, filtered, category === 'All' ? 'All products' : `${category} products`);
      if (trackFilter) pushUiEvent('product_filter', { selected_category: category, search_term: searchTerm || undefined, sort_by: sortSelect.value, result_count: filtered.length });
    }

    categoryFilter.addEventListener('change', () => applyFilters(true));
    sortSelect.addEventListener('change', () => applyFilters(true));
    $('#product-search-form').addEventListener('submit', (event) => {
      event.preventDefault();
      applyFilters(true);
      pushUiEvent('search', { search_term: searchInput.value.trim() });
    });
    $('#clear-filters').addEventListener('click', () => {
      categoryFilter.value = 'All'; searchInput.value = ''; sortSelect.value = 'featured'; applyFilters(true);
    });
    applyFilters(false);
  }

  function renderCart(trackViewEvent = true) {
    const cartContent = $('#cart-content');
    if (!cartContent) return;
    const emptyCart = $('#empty-cart');
    const details = cartDetails();
    const cartItemsNode = $('#cart-items');
    cartContent.classList.toggle('hidden', details.items.length === 0);
    emptyCart.classList.toggle('hidden', details.items.length !== 0);

    if (details.items.length === 0) return;
    cartItemsNode.innerHTML = details.items.map((item) => `
      <article class="cart-item">
        <div class="cart-item-product">
          <div class="cart-thumb ${item.art}">${item.emoji}</div>
          <div><a class="cart-item-name" href="product.html?id=${encodeURIComponent(item.id)}">${escapeHtml(item.name)}</a><p class="cart-item-category">${escapeHtml(item.category)}</p><button class="remove-item" type="button" data-action="remove-item" data-product-id="${item.id}">Remove</button></div>
        </div>
        <div class="quantity-control" aria-label="Quantity for ${escapeHtml(item.name)}"><button type="button" data-action="quantity-minus" data-product-id="${item.id}" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button type="button" data-action="quantity-plus" data-product-id="${item.id}" aria-label="Increase quantity">+</button></div>
        <div class="cart-item-total">${money(item.price * item.quantity)}</div>
      </article>`).join('');

    $('#cart-subtotal').textContent = money(details.subtotal);
    $('#cart-shipping').textContent = details.shipping === 0 ? 'FREE' : money(details.shipping);
    $('#cart-total').textContent = money(details.total);
    $('#shipping-note').textContent = details.subtotal >= FREE_SHIPPING_THRESHOLD ? 'You unlocked free shipping.' : `Add ${money(FREE_SHIPPING_THRESHOLD - details.subtotal)} more for free shipping.`;

    if (trackViewEvent) {
      pushEcommerceEvent('view_cart', {
        currency: CURRENCY,
        value: details.subtotal,
        items: details.items.map((item) => gaItem(item, item.quantity))
      });
    }
  }

  function initCartPage() {
    const cartItemsNode = $('#cart-items');
    if (!cartItemsNode) return;
    renderCart();

    cartItemsNode.addEventListener('click', (event) => {
      const button = event.target.closest('[data-action]');
      if (!button) return;
      const id = button.dataset.productId;
      const row = readCart().find((entry) => entry.id === id);
      if (button.dataset.action === 'remove-item') removeFromCart(id);
      if (button.dataset.action === 'quantity-minus' && row) changeQuantity(id, row.quantity - 1);
      if (button.dataset.action === 'quantity-plus' && row) changeQuantity(id, row.quantity + 1);
    });

    const form = $('#checkout-form');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const details = cartDetails();
      if (!details.items.length) return;
      if (!form.reportValidity()) return;

      const transactionId = `NOVA-${Date.now().toString(36).toUpperCase()}`;
      const order = {
        transactionId,
        createdAt: new Date().toISOString(),
        currency: CURRENCY,
        subtotal: details.subtotal,
        shipping: details.shipping,
        total: details.total,
        items: details.items.map((item) => ({ id: item.id, name: item.name, category: item.category, price: item.price, quantity: item.quantity, emoji: item.emoji, art: item.art })),
        paymentMethod: $('#payment-method').value
      };
      sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
      let navigationStarted = false;
      const navigateToConfirmation = () => {
        if (navigationStarted) return;
        navigationStarted = true;
        window.location.href = 'thankyou.html';
      };
      pushEcommerceEvent('begin_checkout', {
        currency: CURRENCY,
        value: details.subtotal,
        items: details.items.map((item) => gaItem(item, item.quantity))
      }, { eventCallback: navigateToConfirmation, eventTimeout: 1200 });
      // Fallback in case GTM is blocked or its callback does not run.
      window.setTimeout(navigateToConfirmation, 1400);
    });
  }

  function initThankYouPage() {
    const confirmation = $('#confirmation-content');
    if (!confirmation) return;
    let order = null;
    try { order = JSON.parse(sessionStorage.getItem(ORDER_KEY) || 'null'); } catch (error) { console.warn('Could not read demo order:', error); }

    if (!order || !Array.isArray(order.items) || !order.items.length) {
      $('#order-reference').textContent = 'NO RECENT ORDER';
      $('#confirmation-items').innerHTML = '<p class="confirmation-footnote">No recent demo order was found in this browser tab. Add an item to your cart and complete checkout to generate a purchase event.</p>';
      $('#confirmation-total').textContent = money(0);
      $('#purchase-event-status').textContent = 'The purchase event only fires after a completed demo checkout.';
      return;
    }

    $('#order-reference').textContent = order.transactionId;
    $('#confirmation-items').innerHTML = order.items.map((item) => `<div class="confirmation-item"><span>${escapeHtml(item.name)} × ${item.quantity}</span><strong>${money(item.price * item.quantity)}</strong></div>`).join('');
    $('#confirmation-total').textContent = money(order.total);

    const sentKey = `${PURCHASE_SENT_PREFIX}${order.transactionId}`;
    if (!sessionStorage.getItem(sentKey)) {
      const gaItems = order.items.map((item) => ({
        item_id: item.id,
        item_name: item.name,
        item_brand: 'NOVA',
        item_category: item.category,
        price: item.price,
        quantity: item.quantity
      }));
      pushEcommerceEvent('purchase', {
        transaction_id: order.transactionId,
        currency: order.currency,
        value: order.subtotal,
        shipping: order.shipping,
        tax: 0,
        items: gaItems
      });
      sessionStorage.setItem(sentKey, '1');
      $('#purchase-event-status').textContent = 'Purchase event sent to the dataLayer once for this demo order.';
    } else {
      $('#purchase-event-status').textContent = 'This order was already counted in this browser tab; refreshing will not send a duplicate purchase event.';
    }

    localStorage.removeItem(CART_KEY);
    updateCartCount();
  }

  function initNewsletterForm() {
    const form = $('#newsletter-form');
    if (!form) return;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const email = $('#newsletter-email').value.trim();
      if (!email) return;
      pushUiEvent('newsletter_signup_demo', { form_name: 'homepage_newsletter' });
      $('#newsletter-message').textContent = 'Thanks! This demo form does not send or store your email.';
      form.reset();
    });
  }

  function initGenericClickTracking() {
    document.addEventListener('click', (event) => {
      const target = event.target.closest('a, button, [role="button"]');
      if (!target) return;
      const clickText = (target.innerText || target.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 100);
      pushUiEvent('ui_click', {
        click_text: clickText || '(no text)',
        click_id: target.id || undefined,
        click_classes: typeof target.className === 'string' ? target.className : undefined,
        click_url: target.href || undefined,
        page_path: window.location.pathname
      });

      if (target.matches('[data-action="select-product"]')) {
        const product = getProduct(target.dataset.productId);
        if (product) {
          pushEcommerceEvent('select_item', {
            item_list_name: target.dataset.listName || 'Product list',
            items: [gaItem(product, 1, Number(target.dataset.index) || 0)]
          });
        }
      }

      if (target.matches('[data-action="add-to-cart"]')) addToCart(target.dataset.productId, 1);
    });
  }

  function initScrollTracking() {
    const thresholds = [25, 50, 75, 90];
    const fired = new Set();
    let ticking = false;
    function checkScroll() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const percent = scrollable <= 0 ? 100 : Math.round((window.scrollY / scrollable) * 100);
      thresholds.forEach((threshold) => {
        if (percent >= threshold && !fired.has(threshold)) {
          fired.add(threshold);
          pushUiEvent('scroll_depth', { percent_scrolled: threshold, page_path: window.location.pathname });
        }
      });
      ticking = false;
    }
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(checkScroll);
        ticking = true;
      }
    }, { passive: true });
    checkScroll();
  }

  function initPageViewContext() {
    // The Google tag in GTM sends the standard page_view automatically.
    // This custom event is context for GTM Preview; do not map it to a second GA4 page_view tag.
    pushUiEvent('demo_page_context', {
      page_title: document.title,
      page_path: window.location.pathname,
      page_location: window.location.href
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    initPageViewContext();
    initHomePage();
    initProductPage();
    initCartPage();
    initThankYouPage();
    initNewsletterForm();
    initGenericClickTracking();
    initScrollTracking();
  });
})();
