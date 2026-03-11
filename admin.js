// ============================================================
//  AURA THREADS — Admin Panel Logic
// ============================================================

/* ── Constants ─────────────────────────────────────────────── */
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'velvet2025';

const SHOP_NAME = 'Aura Threads Fashion Store';
const SHOP_ADDRESS = '42, MG Road, Koramangala, Bengaluru – 560 095';
const SHOP_PHONE = '+91 98765 43210';
const SHOP_GST = 'GST: 29ABCFT1234D1ZP';

/* ── Bill state ─────────────────────────────────────────────── */
let billItems = [];  // { id, name, code, size, price, qty, img }
let prevProduct = null;
let prevSize = null;

/* ── Bootstrap ─────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
    initProducts();

    // Show date on dashboard
    const now = new Date();
    const dateEl = document.getElementById('bill-date');
    if (dateEl) dateEl.textContent = now.toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });

    // Check if already logged in
    if (sessionStorage.getItem('aura_admin_auth') === 'true') {
        showDashboard();
    }

    bindLoginForm();
    bindDashboardEvents();
});

/* ── Login ──────────────────────────────────────────────────── */
function bindLoginForm() {
    document.getElementById('login-form')?.addEventListener('submit', e => {
        e.preventDefault();
        const user = document.getElementById('username').value.trim();
        const pass = document.getElementById('password').value.trim();
        const errEl = document.getElementById('login-error');

        if (user === ADMIN_USER && pass === ADMIN_PASS) {
            sessionStorage.setItem('aura_admin_auth', 'true');
            errEl.style.display = 'none';
            showDashboard();
        } else {
            errEl.style.display = 'block';
            document.getElementById('password').value = '';
            document.getElementById('password').focus();
        }
    });
}

function showDashboard() {
    document.getElementById('login-page').style.display = 'none';
    document.getElementById('dashboard-page').style.display = 'block';
    renderInventory();
    renderManageList();
}

document.getElementById('logout-btn')?.addEventListener('click', () => {
    sessionStorage.removeItem('aura_admin_auth');
    location.reload();
});

/* ── Dashboard Events ───────────────────────────────────────── */
function bindDashboardEvents() {
    // Code lookup
    document.getElementById('lookup-btn')?.addEventListener('click', lookupProduct);
    document.getElementById('prod-code')?.addEventListener('keydown', e => {
        if (e.key === 'Enter') lookupProduct();
    });

    // Add to bill
    document.getElementById('add-to-bill-btn')?.addEventListener('click', addToBill);

    // Print
    document.getElementById('print-bill-btn')?.addEventListener('click', finalizeBill);

    // Clear
    document.getElementById('clear-bill-btn')?.addEventListener('click', () => {
        if (!billItems.length) return;
        if (confirm('Clear all items from the bill?')) {
            billItems = [];
            renderBillTable();
            showToastAdmin('Bill cleared.', '🗑️');
        }
    });

    // Refresh inventory
    document.getElementById('refresh-inv-btn')?.addEventListener('click', () => {
        renderInventory();
        showToastAdmin('Inventory refreshed.', '🔄');
    });

    // Toggle add-product form
    document.getElementById('toggle-add-form-btn')?.addEventListener('click', () => {
        const wrap = document.getElementById('add-product-form-wrap');
        const btn = document.getElementById('toggle-add-form-btn');
        const isOpen = wrap.style.display !== 'none';
        wrap.style.display = isOpen ? 'none' : 'block';
        btn.innerHTML = isOpen
            ? '<i class="fa-solid fa-plus"></i> Add New Product'
            : '<i class="fa-solid fa-xmark"></i> Cancel';
        if (!isOpen) document.getElementById('np-id')?.focus();
    });

    document.getElementById('cancel-add-btn')?.addEventListener('click', () => {
        document.getElementById('add-product-form-wrap').style.display = 'none';
        document.getElementById('toggle-add-form-btn').innerHTML = '<i class="fa-solid fa-plus"></i> Add New Product';
        clearAddForm();
    });

    document.getElementById('save-product-btn')?.addEventListener('click', saveNewProduct);
}

/* ── Product Lookup ─────────────────────────────────────────── */
function lookupProduct() {
    const code = document.getElementById('prod-code').value.trim().toUpperCase();
    const previewEl = document.getElementById('fetched-preview');
    const errorEl = document.getElementById('fetch-error');

    if (!code) { document.getElementById('prod-code').focus(); return; }

    const product = getProductById(code);

    if (!product) {
        previewEl.style.display = 'none';
        errorEl.style.display = 'block';
        prevProduct = null;
        return;
    }

    errorEl.style.display = 'none';
    prevProduct = product;
    prevSize = product.sizes[0];

    // Fill preview
    document.getElementById('prev-img').src = product.img;
    document.getElementById('prev-img').alt = product.name;
    document.getElementById('prev-name').textContent = product.name;
    document.getElementById('prev-cat').textContent = `${product.category} | #${product.id} | ${product.color}`;
    document.getElementById('prev-price').textContent = `₹${product.price.toLocaleString('en-IN')}`;
    const qtyEl = document.getElementById('prev-qty');
    qtyEl.textContent = product.qty;
    qtyEl.style.color = product.qty === 0 ? 'var(--danger)' : product.qty <= 5 ? 'var(--warning)' : 'var(--success)';

    document.getElementById('bill-qty').value = 1;
    document.getElementById('bill-qty').max = product.qty;

    // Sizes
    const sizesEl = document.getElementById('prev-sizes');
    sizesEl.innerHTML = product.sizes.map((s, i) =>
        `<span class="size-chip ${i === 0 ? 'selected' : ''}" data-size="${s}" style="cursor:pointer;">${s}</span>`
    ).join('');
    sizesEl.querySelectorAll('.size-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            sizesEl.querySelectorAll('.size-chip').forEach(c => c.classList.remove('selected'));
            chip.classList.add('selected');
            prevSize = chip.dataset.size;
        });
    });

    previewEl.style.display = 'block';
    document.getElementById('bill-qty').focus();
}

/* ── Add to Bill ─────────────────────────────────────────────── */
function addToBill() {
    if (!prevProduct) return;

    const qty = parseInt(document.getElementById('bill-qty').value, 10);
    if (!qty || qty < 1) {
        showToastAdmin('Please enter a valid quantity.', '⚠️'); return;
    }

    // Check against available stock minus already-billed qty for same product
    const alreadyBilled = billItems
        .filter(i => i.id === prevProduct.id)
        .reduce((s, i) => s + i.qty, 0);

    if (qty + alreadyBilled > prevProduct.qty) {
        showToastAdmin(`Only ${prevProduct.qty - alreadyBilled} units available.`, '⚠️');
        return;
    }

    // Check if same product+size already in bill — update qty
    const existing = billItems.find(i => i.id === prevProduct.id && i.size === prevSize);
    if (existing) {
        existing.qty += qty;
    } else {
        billItems.push({
            id: prevProduct.id,
            name: prevProduct.name,
            size: prevSize,
            price: prevProduct.price,
            qty: qty,
            img: prevProduct.img,
        });
    }

    renderBillTable();
    showToastAdmin(`Added <b>${prevProduct.name}</b> ×${qty}`, '✅');

    // Reset lookup
    document.getElementById('fetched-preview').style.display = 'none';
    document.getElementById('prod-code').value = '';
    document.getElementById('prod-code').focus();
    prevProduct = null;
}

/* ── Render Bill Table ───────────────────────────────────────── */
function renderBillTable() {
    const tbody = document.getElementById('bill-tbody');
    const wrapper = document.getElementById('bill-table-wrap');
    const emptyMsg = document.getElementById('bill-empty-msg');
    const grandEl = document.getElementById('grand-total');

    if (billItems.length === 0) {
        wrapper.style.display = 'none';
        emptyMsg.style.display = 'block';
        return;
    }

    wrapper.style.display = 'block';
    emptyMsg.style.display = 'none';

    let grand = 0;
    tbody.innerHTML = '';

    billItems.forEach((item, idx) => {
        const rowTotal = item.price * item.qty;
        grand += rowTotal;
        const tr = document.createElement('tr');
        tr.innerHTML = `
      <td style="color:var(--text-light);font-size:0.8rem;">${idx + 1}</td>
      <td><span style="font-size:0.75rem;font-weight:700;color:var(--primary);background:rgba(124,58,237,0.1);padding:3px 8px;border-radius:99px;">${item.id}</span></td>
      <td>
        <div style="display:flex;align-items:center;gap:8px;">
          <img src="${item.img}" alt="" style="width:38px;height:38px;object-fit:cover;border-radius:8px;" />
          <span style="font-weight:600;font-size:0.88rem;">${item.name}</span>
        </div>
      </td>
      <td><span style="background:rgba(124,58,237,0.08);padding:3px 10px;border-radius:99px;font-size:0.8rem;font-weight:600;">${item.size}</span></td>
      <td style="font-weight:600;">₹${item.price.toLocaleString('en-IN')}</td>
      <td>
        <input class="bill-qty-input" type="number" min="1" value="${item.qty}"
          data-idx="${idx}" style="width:70px;" />
      </td>
      <td class="bill-row-total">₹${rowTotal.toLocaleString('en-IN')}</td>
      <td>
        <button class="remove-bill-row" data-idx="${idx}" title="Remove">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </td>
    `;
        tbody.appendChild(tr);
    });

    // Qty inputs live update
    tbody.querySelectorAll('.bill-qty-input').forEach(inp => {
        inp.addEventListener('change', () => {
            const i = parseInt(inp.dataset.idx, 10);
            const newQty = parseInt(inp.value, 10);
            const p = getProductById(billItems[i].id);
            const otherQty = billItems
                .filter((_, j) => j !== i && billItems[j].id === billItems[i].id)
                .reduce((s, b) => s + b.qty, 0);
            if (!newQty || newQty < 1) { inp.value = billItems[i].qty; return; }
            if (p && newQty + otherQty > p.qty) {
                showToastAdmin(`Max available: ${p.qty - otherQty}`, '⚠️');
                inp.value = billItems[i].qty; return;
            }
            billItems[i].qty = newQty;
            renderBillTable();
        });
    });

    // Remove buttons
    tbody.querySelectorAll('.remove-bill-row').forEach(btn => {
        btn.addEventListener('click', () => {
            billItems.splice(parseInt(btn.dataset.idx, 10), 1);
            renderBillTable();
        });
    });

    grandEl.textContent = `₹${grand.toLocaleString('en-IN')}`;
}

/* ── Finalize Bill + Print ───────────────────────────────────── */
function finalizeBill() {
    if (!billItems.length) { showToastAdmin('Bill is empty!', '⚠️'); return; }

    // Deduct stock
    billItems.forEach(item => {
        updateProductQty(item.id, -item.qty);
    });

    // Build receipt HTML
    const now = new Date();
    const billItems2 = [...billItems];
    const grand = billItems2.reduce((s, i) => s + i.price * i.qty, 0);

    const rowsHtml = billItems2.map((item, idx) => `
    <tr>
      <td>${idx + 1}. ${item.name}</td>
      <td style="text-align:center;">${item.size}</td>
      <td style="text-align:center;">${item.qty}</td>
      <td style="text-align:right;">₹${item.price.toLocaleString('en-IN')}</td>
      <td style="text-align:right;">₹${(item.price * item.qty).toLocaleString('en-IN')}</td>
    </tr>
  `).join('');

    const receiptHtml = `
    <div class="receipt">
      <div class="receipt-header">
        <h2>${SHOP_NAME}</h2>
        <p>${SHOP_ADDRESS}</p>
        <p>${SHOP_PHONE} &nbsp;|&nbsp; ${SHOP_GST}</p>
        <hr class="receipt-divider" />
        <p style="font-size:0.75rem;">BILL / RECEIPT</p>
        <p style="font-size:0.75rem;">Date: ${now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} &nbsp; Time: ${now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
      </div>
      <hr class="receipt-divider" />
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th style="text-align:center;">Size</th>
            <th style="text-align:center;">Qty</th>
            <th style="text-align:right;">Rate</th>
            <th style="text-align:right;">Amount</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <hr class="receipt-divider" />
      <div class="receipt-total">Grand Total: ₹${grand.toLocaleString('en-IN')}</div>
      <hr class="receipt-divider" />
      <div class="receipt-footer">
        <p>Thank you for shopping at <strong>${SHOP_NAME}</strong>!</p>
        <p>Visit us again 💜</p>
      </div>
    </div>
  `;

    document.getElementById('print-area').innerHTML = receiptHtml;
    window.print();

    // Reset bill, refresh inventory
    billItems = [];
    renderBillTable();
    renderInventory();
    showToastAdmin('Bill finalized! Stock updated.', '✅');
}

/* ── Inventory Render ────────────────────────────────────────── */
function renderInventory() {
    const products = getProducts();
    const list = document.getElementById('inv-list');
    if (!list) return;

    list.innerHTML = '';
    const categories = ['Dresses', 'Shirts', 'Pants', "Girls' Dresses"];

    categories.forEach(cat => {
        const catItems = products.filter(p => p.category === cat);

        // Category divider
        const header = document.createElement('div');
        header.style.cssText = 'font-size:0.72rem;font-weight:700;color:var(--text-light);text-transform:uppercase;letter-spacing:0.08em;padding:10px 4px 4px;margin-top:6px;';
        header.textContent = cat;
        list.appendChild(header);

        catItems.forEach(p => {
            const div = document.createElement('div');
            div.className = 'inv-item';
            const qtyClass = p.qty === 0 ? 'zero' : p.qty <= 5 ? 'low' : 'ok';
            div.innerHTML = `
        <span class="inv-code">${p.id}</span>
        <span class="inv-name" title="${p.name}">${p.name}</span>
        <span class="inv-qty ${qtyClass}">${p.qty} pcs</span>
      `;
            list.appendChild(div);
        });
    });
}

/* ── Manage Products — Render List ──────────────────────────── */
function renderManageList() {
    const products = getProducts();
    const container = document.getElementById('manage-products-list');
    if (!container) return;

    if (products.length === 0) {
        container.innerHTML = '<div class="manage-empty">📭 No products yet. Add your first product above!</div>';
        return;
    }

    container.innerHTML = '';
    const categories = ['Dresses', 'Shirts', 'Pants', "Girls' Dresses"];

    // Show any custom categories too
    const allCats = [...new Set(products.map(p => p.category))];
    const orderedCats = [
        ...categories.filter(c => allCats.includes(c)),
        ...allCats.filter(c => !categories.includes(c))
    ];

    orderedCats.forEach(cat => {
        const catItems = products.filter(p => p.category === cat);
        if (!catItems.length) return;

        const header = document.createElement('div');
        header.className = 'manage-cat-header';
        header.textContent = cat;
        container.appendChild(header);

        catItems.forEach(p => {
            const row = document.createElement('div');
            row.className = 'manage-prod-row';
            const qtyClass = p.qty === 0 ? 'zero' : p.qty <= 5 ? 'low' : 'ok';
            const placeholder = 'https://via.placeholder.com/48x48?text=IMG';
            row.innerHTML = `
                <img class="manage-prod-img" src="${p.img || placeholder}" alt="${p.name}"
                    onerror="this.src='${placeholder}'" />
                <div class="manage-prod-info">
                    <div class="manage-prod-name">${p.name}</div>
                    <div class="manage-prod-meta">₹${p.price.toLocaleString('en-IN')} &bull; ${p.color || '—'} &bull; ${p.material || '—'}</div>
                </div>
                <span class="manage-prod-badge">#${p.id}</span>
                <span class="manage-prod-qty ${qtyClass}">${p.qty} pcs</span>
                <button class="delete-prod-btn" data-del="${p.id}">
                    <i class="fa-solid fa-trash"></i> Delete
                </button>
            `;
            row.querySelector('[data-del]').addEventListener('click', () => deleteProduct(p.id, p.name));
            container.appendChild(row);
        });
    });
}

/* ── Delete Product ──────────────────────────────────────────── */
function deleteProduct(id, name) {
    if (!confirm(`Are you sure you want to delete "${name}" (#${id})? This action cannot be undone.`)) return;

    // Remove from products list
    const products = getProducts();
    const updated = products.filter(p => p.id !== id);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(updated));

    // Also remove from cart if present
    const cart = getCart();
    saveCart(cart.filter(i => i.id !== id));

    // Also remove from wishlist if present
    const wl = getWishlist();
    saveWishlist(wl.filter(wid => wid !== id));

    // Remove from active bill if present
    billItems = billItems.filter(i => i.id !== id);
    renderBillTable();

    renderInventory();
    renderManageList();
    showToastAdmin(`Deleted <b>${name}</b> (#${id}) successfully.`, '🗑️');
}

/* ── Add New Product ─────────────────────────────────────────── */
function saveNewProduct() {
    const errEl = document.getElementById('add-product-error');
    errEl.style.display = 'none';

    const id = document.getElementById('np-id').value.trim().toUpperCase();
    const name = document.getElementById('np-name').value.trim();
    const cat = document.getElementById('np-cat').value;
    const price = parseFloat(document.getElementById('np-price').value);
    const qty = parseInt(document.getElementById('np-qty').value, 10);
    const color = document.getElementById('np-color').value.trim() || 'Various';
    const material = document.getElementById('np-material').value.trim() || 'Mixed';
    const sizesRaw = document.getElementById('np-sizes').value.trim();
    const desc = document.getElementById('np-desc').value.trim() || `${name} — a great addition to your wardrobe.`;
    const img = document.getElementById('np-img').value.trim();

    // Validation
    if (!id) { showError('Unique Code is required.'); return; }
    if (!name) { showError('Product Name is required.'); return; }
    if (!cat) { showError('Please select a Category.'); return; }
    if (!price || price < 1) { showError('Please enter a valid Price.'); return; }
    if (isNaN(qty) || qty < 0) { showError('Please enter a valid Quantity (0 or more).'); return; }
    if (!sizesRaw) { showError('Please enter at least one Size.'); return; }

    const sizes = sizesRaw.split(',').map(s => s.trim()).filter(Boolean);
    if (!sizes.length) { showError('Please enter valid sizes separated by commas.'); return; }

    // Check if code already exists
    if (getProductById(id)) {
        showError(`Product with code "${id}" already exists! Use a unique code.`); return;
    }

    // Build new product
    const newProduct = { id, name, category: cat, price, qty, color, material, sizes, description: desc, img };

    const products = getProducts();
    products.push(newProduct);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));

    // Reset form and hide it
    clearAddForm();
    document.getElementById('add-product-form-wrap').style.display = 'none';
    document.getElementById('toggle-add-form-btn').innerHTML = '<i class="fa-solid fa-plus"></i> Add New Product';

    renderInventory();
    renderManageList();
    showToastAdmin(`Product <b>${name}</b> (#${id}) added! 🎉`, '✅');
}

function showError(msg) {
    const errEl = document.getElementById('add-product-error');
    errEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> ${msg}`;
    errEl.style.display = 'block';
    errEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function clearAddForm() {
    ['np-id', 'np-name', 'np-price', 'np-qty', 'np-color', 'np-material', 'np-sizes', 'np-desc', 'np-img']
        .forEach(id => document.getElementById(id).value = '');
    document.getElementById('np-cat').value = '';
    document.getElementById('add-product-error').style.display = 'none';
}

/* ── Toast ───────────────────────────────────────────────────── */
function showToastAdmin(message, icon = 'ℹ️') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
}
