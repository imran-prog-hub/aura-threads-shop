// ============================================================
//  AURA THREADS — User Panel Logic
// ============================================================

/* ── State ─────────────────────────────────────────────────── */
let selectedCategory = 'All';
let modalProductId = null;
let modalSelectedSize = null;

/* ── Bootstrap ─────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
    initProducts();   // seed localStorage if first visit
    renderProducts();
    updateCartBadge();
    updateWishlistBadge();
    bindNavEvents();
});

/* ── Navigation & hero scroll ─────────────────────────────── */
function scrollToShop() {
    document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
}

document.querySelector('#hero-wish-btn')
    ?.addEventListener('click', () => openWishlistDrawer());

/* ── Category Filter ────────────────────────────────────────── */
function bindNavEvents() {
    document.querySelectorAll('.cat-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            selectedCategory = tab.dataset.cat;
            filterProducts();
        });
    });
    // Smooth scrolling for navbar links
    document.querySelectorAll('.navbar-nav a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            e.preventDefault();
            const target = document.querySelector(a.getAttribute('href'));
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        });
    });
}

function filterProducts() {
    document.querySelectorAll('.product-card').forEach(card => {
        const cat = card.dataset.category;
        if (selectedCategory === 'All' || cat === selectedCategory) {
            card.classList.remove('hidden');
        } else {
            card.classList.add('hidden');
        }
    });
}

/* ── Render Products ─────────────────────────────────────────── */
function renderProducts() {
    const grid = document.getElementById('products-grid');
    const products = getProducts();
    grid.innerHTML = '';

    products.forEach(p => {
        const inWish = isInWishlist(p.id);
        const stockClass = p.qty === 0 ? 'out-stock' : p.qty <= 5 ? 'low-stock' : 'in-stock';
        const stockLabel = p.qty === 0 ? 'Out of Stock' : p.qty <= 5 ? `Only ${p.qty} left!` : `In Stock: ${p.qty}`;

        // Build size chips (show first 4)
        const sizeHtml = p.sizes.slice(0, 4).map(s =>
            `<span class="size-chip" data-size="${s}">${s}</span>`
        ).join('') + (p.sizes.length > 4 ? `<span class="size-chip">+${p.sizes.length - 4}</span>` : '');

        const card = document.createElement('article');
        card.className = 'product-card';
        card.dataset.id = p.id;
        card.dataset.category = p.category;

        card.innerHTML = `
      <div class="product-img-wrap">
        <img src="${p.img}" alt="${p.name}" loading="lazy" />
        <span class="product-code">#${p.id}</span>
        <span class="stock-badge ${stockClass}">${stockLabel}</span>
        <button class="wish-btn ${inWish ? 'active' : ''}" data-id="${p.id}" title="Add to Wishlist" aria-label="Toggle Wishlist">
          ${inWish ? '❤️' : '🤍'}
        </button>
      </div>
      <div class="product-info">
        <div class="product-name">${p.name}</div>
        <div class="product-cat">${p.category}</div>
        <div class="product-price">₹${p.price.toLocaleString('en-IN')}</div>
        <div class="size-chips">${sizeHtml}</div>
        <div class="card-actions">
          <button class="btn btn-glass btn-sm detail-btn" data-id="${p.id}">
            <i class="fa-solid fa-eye"></i> Details
          </button>
          <button class="btn btn-primary btn-sm add-cart-btn" data-id="${p.id}" ${p.qty === 0 ? 'disabled style="opacity:0.5;cursor:not-allowed"' : ''}>
            <i class="fa-solid fa-bag-shopping"></i> Add
          </button>
        </div>
      </div>
    `;

        // Size chip selection
        card.querySelectorAll('.size-chip').forEach(chip => {
            if (!chip.dataset.size) return;
            chip.addEventListener('click', e => {
                e.stopPropagation();
                card.querySelectorAll('.size-chip').forEach(c => c.classList.remove('selected'));
                chip.classList.add('selected');
                card.dataset.selectedSize = chip.dataset.size;
            });
        });

        // Wishlist
        card.querySelector('.wish-btn').addEventListener('click', e => {
            e.stopPropagation();
            handleWishlistToggle(p.id, card.querySelector('.wish-btn'));
        });

        // Add to Cart
        card.querySelector('.add-cart-btn').addEventListener('click', e => {
            e.stopPropagation();
            const size = card.dataset.selectedSize || p.sizes[0];
            addToCart(p.id, size);
            updateCartBadge();
            showToast(`Added <b>${p.name}</b> (${size}) to cart 🛍️`, '✅');
        });

        // Open detail modal
        card.querySelector('.detail-btn').addEventListener('click', e => {
            e.stopPropagation();
            openModal(p.id);
        });
        card.addEventListener('click', () => openModal(p.id));

        grid.appendChild(card);
    });
}

function refreshProductCard(productId) {
    const card = document.querySelector(`.product-card[data-id="${productId}"]`);
    if (!card) return;
    const p = getProductById(productId);
    if (!p) return;
    const stockClass = p.qty === 0 ? 'out-stock' : p.qty <= 5 ? 'low-stock' : 'in-stock';
    const stockLabel = p.qty === 0 ? 'Out of Stock' : p.qty <= 5 ? `Only ${p.qty} left!` : `In Stock: ${p.qty}`;
    const badge = card.querySelector('.stock-badge');
    if (badge) { badge.className = `stock-badge ${stockClass}`; badge.textContent = stockLabel; }
    const addBtn = card.querySelector('.add-cart-btn');
    if (addBtn) { addBtn.disabled = p.qty === 0; addBtn.style.opacity = p.qty === 0 ? '0.5' : '1'; }
}

/* ── Wishlist Toggle ─────────────────────────────────────────── */
function handleWishlistToggle(productId, btn) {
    const added = toggleWishlist(productId);
    btn.textContent = added ? '❤️' : '🤍';
    btn.classList.toggle('active', added);
    updateWishlistBadge();
    const p = getProductById(productId);
    showToast(added ? `💜 Added <b>${p.name}</b> to wishlist` : `Removed from wishlist`, added ? '💜' : '🗑️');
    if (document.getElementById('wish-drawer').classList.contains('open')) {
        renderWishlist();
    }
}

/* ── Badges ─────────────────────────────────────────────────── */
function updateCartBadge() {
    const cart = getCart();
    const total = cart.reduce((s, i) => s + i.qty, 0);
    const badge = document.getElementById('cart-badge');
    badge.textContent = total;
    badge.style.display = total > 0 ? 'block' : 'none';
}
function updateWishlistBadge() {
    const count = getWishlist().length;
    const badge = document.getElementById('wishlist-badge');
    badge.textContent = count;
    badge.style.display = count > 0 ? 'block' : 'none';
}

/* ── Cart Drawer ─────────────────────────────────────────────── */
document.getElementById('cart-btn')?.addEventListener('click', openCartDrawer);
document.getElementById('cart-close')?.addEventListener('click', closeCartDrawer);
document.getElementById('cart-overlay')?.addEventListener('click', closeCartDrawer);

function openCartDrawer() {
    renderCart();
    document.getElementById('cart-drawer').classList.add('open');
    document.getElementById('cart-overlay').classList.add('open');
}
function closeCartDrawer() {
    document.getElementById('cart-drawer').classList.remove('open');
    document.getElementById('cart-overlay').classList.remove('open');
}

function renderCart() {
    const cart = getCart();
    const body = document.getElementById('cart-body');
    const footer = document.getElementById('cart-footer');
    const totalEl = document.getElementById('cart-total');

    if (cart.length === 0) {
        body.innerHTML = `<div class="drawer-empty"><div class="empty-icon">🛍️</div><p>Your cart is empty.<br><small>Add items to get started!</small></p></div>`;
        footer.style.display = 'none';
        return;
    }

    let total = 0;
    body.innerHTML = '';
    cart.forEach(item => {
        const p = getProductById(item.id);
        if (!p) return;
        const lineTotal = p.price * item.qty;
        total += lineTotal;
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
      <img src="${p.img}" alt="${p.name}" />
      <div class="cart-item-info">
        <div class="cart-item-name">${p.name}</div>
        <div class="cart-item-meta">Size: ${item.size} &bull; #${p.id}</div>
        <div class="qty-ctrl">
          <button class="qty-btn" data-action="dec" data-id="${item.id}" data-size="${item.size}">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" data-action="inc" data-id="${item.id}" data-size="${item.size}">+</button>
        </div>
        <div class="cart-item-price">₹${lineTotal.toLocaleString('en-IN')}</div>
      </div>
      <button class="btn btn-danger btn-sm" data-remove="${item.id}" data-size="${item.size}" title="Remove">
        <i class="fa-solid fa-trash"></i>
      </button>
    `;
        body.appendChild(div);
    });

    // Qty buttons
    body.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const { action, id, size } = btn.dataset;
            const cart2 = getCart();
            const idx = cart2.findIndex(i => i.id === id && i.size === size);
            if (idx === -1) return;
            if (action === 'inc') cart2[idx].qty++;
            else { cart2[idx].qty--; if (cart2[idx].qty <= 0) cart2.splice(idx, 1); }
            saveCart(cart2);
            updateCartBadge();
            renderCart();
        });
    });

    // Remove buttons
    body.querySelectorAll('[data-remove]').forEach(btn => {
        btn.addEventListener('click', () => {
            removeFromCart(btn.dataset.remove, btn.dataset.size);
            updateCartBadge();
            renderCart();
        });
    });

    totalEl.textContent = `₹${total.toLocaleString('en-IN')}`;
    footer.style.display = 'block';
}

/* ── Wishlist Drawer ─────────────────────────────────────────── */
document.getElementById('wishlist-btn')?.addEventListener('click', openWishlistDrawer);
document.getElementById('wish-close')?.addEventListener('click', closeWishlistDrawer);
document.getElementById('wish-overlay')?.addEventListener('click', closeWishlistDrawer);

function openWishlistDrawer() {
    renderWishlist();
    document.getElementById('wish-drawer').classList.add('open');
    document.getElementById('wish-overlay').classList.add('open');
}
function closeWishlistDrawer() {
    document.getElementById('wish-drawer').classList.remove('open');
    document.getElementById('wish-overlay').classList.remove('open');
}

function renderWishlist() {
    const wishlist = getWishlist();
    const body = document.getElementById('wish-body');

    if (wishlist.length === 0) {
        body.innerHTML = `<div class="drawer-empty"><div class="empty-icon">💜</div><p>No items in wishlist.<br><small>Heart items you love!</small></p></div>`;
        return;
    }

    body.innerHTML = '';
    wishlist.forEach(id => {
        const p = getProductById(id);
        if (!p) return;
        const div = document.createElement('div');
        div.className = 'wish-item';
        div.innerHTML = `
      <img src="${p.img}" alt="${p.name}" />
      <div class="wish-item-info">
        <div class="wish-item-name">${p.name}</div>
        <div class="cart-item-meta">${p.category} &bull; ₹${p.price.toLocaleString('en-IN')}</div>
        <div class="cart-item-meta" style="color:${p.qty > 0 ? 'var(--success)' : 'var(--danger)'}">
          ${p.qty > 0 ? `In Stock: ${p.qty}` : 'Out of Stock'}
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;align-items:center;">
        <button class="btn btn-primary btn-sm" data-cart-wish="${id}" ${p.qty === 0 ? 'disabled style="opacity:0.5"' : ''}>
          <i class="fa-solid fa-bag-shopping"></i>
        </button>
        <button class="btn btn-danger btn-sm" data-remove-wish="${id}">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    `;
        div.querySelector('[data-cart-wish]')?.addEventListener('click', () => {
            addToCart(id, p.sizes[0]);
            updateCartBadge();
            showToast(`Added <b>${p.name}</b> (${p.sizes[0]}) to cart 🛍️`, '✅');
        });
        div.querySelector('[data-remove-wish]')?.addEventListener('click', () => {
            const btn = document.querySelector(`.wish-btn[data-id="${id}"]`);
            if (btn) { handleWishlistToggle(id, btn); }
            else {
                toggleWishlist(id);
                updateWishlistBadge();
                renderWishlist();
            }
        });
        body.appendChild(div);
    });
}

/* ── Product Detail Modal ─────────────────────────────────────── */
document.getElementById('modal-close')?.addEventListener('click', closeModal);
document.getElementById('product-modal')?.addEventListener('click', e => {
    if (e.target === document.getElementById('product-modal')) closeModal();
});

function openModal(productId) {
    const p = getProductById(productId);
    if (!p) return;
    modalProductId = productId;
    modalSelectedSize = p.sizes[0];

    document.getElementById('modal-img').src = p.img;
    document.getElementById('modal-img').alt = p.name;
    document.getElementById('modal-code').textContent = `#${p.id}`;
    document.getElementById('modal-name').textContent = p.name;
    document.getElementById('modal-cat').textContent = p.category;
    document.getElementById('modal-price').textContent = `₹${p.price.toLocaleString('en-IN')}`;
    document.getElementById('modal-desc').textContent = p.description;

    // Meta pills
    document.getElementById('modal-meta').innerHTML = `
    <span class="meta-pill">🎨 ${p.color}</span>
    <span class="meta-pill">🧵 ${p.material}</span>
    <span class="meta-pill">📦 #${p.id}</span>
  `;

    // Size chips
    const sizesEl = document.getElementById('modal-sizes');
    sizesEl.innerHTML = p.sizes.map((s, i) =>
        `<span class="size-chip ${i === 0 ? 'selected' : ''}" data-size="${s}">${s}</span>`
    ).join('');
    sizesEl.querySelectorAll('.size-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            sizesEl.querySelectorAll('.size-chip').forEach(c => c.classList.remove('selected'));
            chip.classList.add('selected');
            modalSelectedSize = chip.dataset.size;
        });
    });

    // Stock
    const stockEl = document.getElementById('modal-stock');
    if (p.qty === 0) { stockEl.textContent = '❌ Out of Stock'; stockEl.className = 'modal-stock out'; }
    else if (p.qty <= 5) { stockEl.textContent = `⚠️ Only ${p.qty} left!`; stockEl.className = 'modal-stock warn'; }
    else { stockEl.textContent = `✅ In Stock: ${p.qty} pieces`; stockEl.className = 'modal-stock ok'; }

    // Actions
    const inWish = isInWishlist(productId);
    document.getElementById('modal-actions').innerHTML = `
    <button class="btn btn-primary" id="modal-add-cart" ${p.qty === 0 ? 'disabled style="opacity:0.5"' : ''}>
      <i class="fa-solid fa-bag-shopping"></i> Add to Cart
    </button>
    <button class="btn btn-glass" id="modal-wish-btn">
      ${inWish ? '❤️' : '🤍'} ${inWish ? 'Wishlisted' : 'Wishlist'}
    </button>
  `;

    document.getElementById('modal-add-cart')?.addEventListener('click', () => {
        addToCart(modalProductId, modalSelectedSize);
        updateCartBadge();
        showToast(`Added <b>${p.name}</b> (${modalSelectedSize}) to cart 🛍️`, '✅');
        closeModal();
    });

    document.getElementById('modal-wish-btn')?.addEventListener('click', () => {
        const fakeBtn = { classList: { toggle() { }, add() { }, contains: () => false } };
        const added = toggleWishlist(modalProductId);
        updateWishlistBadge();
        const btn = document.getElementById('modal-wish-btn');
        btn.innerHTML = added ? `❤️ Wishlisted` : `🤍 Wishlist`;
        const cardWishBtn = document.querySelector(`.wish-btn[data-id="${modalProductId}"]`);
        if (cardWishBtn) { cardWishBtn.textContent = added ? '❤️' : '🤍'; cardWishBtn.classList.toggle('active', added); }
        showToast(added ? `💜 Added to wishlist` : `Removed from wishlist`, added ? '💜' : '🗑️');
    });

    document.getElementById('product-modal').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    document.getElementById('product-modal').classList.remove('open');
    document.body.style.overflow = '';
    modalProductId = null;
}

/* ── Toast ───────────────────────────────────────────────────── */
function showToast(message, icon = 'ℹ️') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
}

/* ── Listen for stock changes from admin (cross-tab) ─────────── */
window.addEventListener('storage', e => {
    if (e.key === PRODUCTS_KEY) {
        // Refresh all stock badges without full re-render
        const products = getProducts();
        products.forEach(p => refreshProductCard(p.id));
        // Also refresh if modal is open
        if (modalProductId) {
            const p = getProductById(modalProductId);
            if (p) {
                const stockEl = document.getElementById('modal-stock');
                if (stockEl) {
                    if (p.qty === 0) { stockEl.textContent = '❌ Out of Stock'; stockEl.className = 'modal-stock out'; }
                    else if (p.qty <= 5) { stockEl.textContent = `⚠️ Only ${p.qty} left!`; stockEl.className = 'modal-stock warn'; }
                    else { stockEl.textContent = `✅ In Stock: ${p.qty} pieces`; stockEl.className = 'modal-stock ok'; }
                }
            }
        }
    }
});
