// ============================================================
//  AURA THREADS — Product Data & LocalStorage Helpers
// ============================================================

const PRODUCTS_KEY = 'aura_products';
const CART_KEY = 'aura_cart';
const WISHLIST_KEY = 'aura_wishlist';

const DEFAULT_PRODUCTS = [
  // ── DRESSES ──────────────────────────────────────────────
  {
    id: 'DRS001', name: 'Floral Maxi Dress', category: 'Dresses',
    price: 1299, sizes: ['XS','S','M','L','XL'],
    qty: 20, description: 'Elegant floral maxi dress with a flowy silhouette. Perfect for summer outings and casual events.',
    color: 'Multicolor', material: 'Chiffon',
    img: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400&q=80'
  },
  {
    id: 'DRS002', name: 'Evening Gown', category: 'Dresses',
    price: 2499, sizes: ['S','M','L'],
    qty: 12, description: 'Stunning floor-length evening gown with a dramatic back and sleek fit. Made for special occasions.',
    color: 'Midnight Blue', material: 'Velvet',
    img: 'https://images.unsplash.com/photo-1566479179817-9b9b8c8e5b5e?w=400&q=80'
  },
  {
    id: 'DRS003', name: 'Casual Sundress', category: 'Dresses',
    price: 899, sizes: ['XS','S','M','L','XL','XXL'],
    qty: 35, description: 'Light and breezy sundress ideal for daytime adventures and beach trips.',
    color: 'Yellow', material: 'Cotton',
    img: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&q=80'
  },
  {
    id: 'DRS004', name: 'Wrap Midi Dress', category: 'Dresses',
    price: 1599, sizes: ['S','M','L','XL'],
    qty: 18, description: 'Sophisticated wrap-style midi dress with a flattering cut for all body types.',
    color: 'Emerald Green', material: 'Satin',
    img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&q=80'
  },
  {
    id: 'DRS005', name: 'Bodycon Party Dress', category: 'Dresses',
    price: 1199, sizes: ['XS','S','M','L'],
    qty: 22, description: 'Form-fitting bodycon dress with a subtle shimmer. A showstopper for parties and nights out.',
    color: 'Rose Gold', material: 'Spandex blend',
    img: 'https://images.unsplash.com/photo-1546961342-ea5f62d5a27b?w=400&q=80'
  },
  // ── SHIRTS ───────────────────────────────────────────────
  {
    id: 'SHT001', name: 'Classic Oxford Shirt', category: 'Shirts',
    price: 899, sizes: ['S','M','L','XL','XXL'],
    qty: 40, description: 'Timeless Oxford weave shirt in a clean cut. Great for office or smart-casual wear.',
    color: 'White', material: 'Cotton',
    img: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=400&q=80'
  },
  {
    id: 'SHT002', name: 'Linen Summer Shirt', category: 'Shirts',
    price: 1099, sizes: ['S','M','L','XL'],
    qty: 28, description: 'Relaxed linen shirt perfect for warm days. Breathable and effortlessly stylish.',
    color: 'Sky Blue', material: 'Linen',
    img: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&q=80'
  },
  {
    id: 'SHT003', name: 'Printed Casual Shirt', category: 'Shirts',
    price: 799, sizes: ['S','M','L','XL','XXL'],
    qty: 50, description: 'Fun and vibrant printed casual shirt. Pair it with jeans for an instant cool look.',
    color: 'Multi-print', material: 'Rayon',
    img: 'https://images.unsplash.com/photo-1563630423918-b58f07336ac9?w=400&q=80'
  },
  {
    id: 'SHT004', name: 'Formal Slim Fit Shirt', category: 'Shirts',
    price: 1299, sizes: ['S','M','L','XL'],
    qty: 30, description: 'Sharp slim-fit formal shirt with a clean collar. Business-ready and polished.',
    color: 'Navy Blue', material: 'Poplin',
    img: 'https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=400&q=80'
  },
  {
    id: 'SHT005', name: 'Flannel Check Shirt', category: 'Shirts',
    price: 999, sizes: ['M','L','XL','XXL'],
    qty: 20, description: 'Cozy flannel check shirt for autumn and winter styling. Rugged and comfortable.',
    color: 'Red Check', material: 'Flannel',
    img: 'https://images.unsplash.com/photo-1589310243389-96a5483213a8?w=400&q=80'
  },
  // ── PANTS ────────────────────────────────────────────────
  {
    id: 'PNT001', name: 'Slim Fit Chinos', category: 'Pants',
    price: 1099, sizes: ['28','30','32','34','36'],
    qty: 25, description: 'Classic slim-fit chinos that pair well with any top. Versatile and comfortable.',
    color: 'Khaki', material: 'Cotton Twill',
    img: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400&q=80'
  },
  {
    id: 'PNT002', name: 'Straight Leg Jeans', category: 'Pants',
    price: 1499, sizes: ['28','30','32','34','36','38'],
    qty: 45, description: 'Classic straight-leg blue jeans with a comfortable mid-rise fit for everyday wear.',
    color: 'Blue Denim', material: 'Denim',
    img: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&q=80'
  },
  {
    id: 'PNT003', name: 'Formal Trouser', category: 'Pants',
    price: 1299, sizes: ['28','30','32','34','36'],
    qty: 20, description: 'Tailored formal trousers with a sharp crease. Perfect for office and events.',
    color: 'Charcoal', material: 'Polyester blend',
    img: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&q=80'
  },
  {
    id: 'PNT004', name: 'Track Pants', category: 'Pants',
    price: 699, sizes: ['S','M','L','XL','XXL'],
    qty: 60, description: 'Comfortable and sporty track pants for workouts and casual wear at home.',
    color: 'Black', material: 'Polyester',
    img: 'https://images.unsplash.com/photo-1519058082700-08a0b56da9b4?w=400&q=80'
  },
  {
    id: 'PNT005', name: 'Linen Wide-Leg Pants', category: 'Pants',
    price: 1199, sizes: ['S','M','L','XL'],
    qty: 15, description: 'Flowy wide-leg linen pants — the ultimate in relaxed, resort-style fashion.',
    color: 'Beige', material: 'Linen',
    img: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4545?w=400&q=80'
  },
  // ── GIRLS DRESSES ─────────────────────────────────────────
  {
    id: 'GRL001', name: 'Princess Frock', category: "Girls' Dresses",
    price: 749, sizes: ['2Y','4Y','6Y','8Y','10Y'],
    qty: 18, description: 'Adorable princess-style frock with tulle skirt and sparkle. Every little girl\'s dream!',
    color: 'Pink', material: 'Net & Satin',
    img: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf3?w=400&q=80'
  },
  {
    id: 'GRL002', name: 'Floral Midi Frock', category: "Girls' Dresses",
    price: 649, sizes: ['3Y','5Y','7Y','9Y','11Y'],
    qty: 22, description: 'Sweet floral-print midi frock for girls. Comfortable and cheerful for everyday wear.',
    color: 'Floral Mix', material: 'Cotton',
    img: 'https://images.unsplash.com/photo-1476234251651-f353703a034d?w=400&q=80'
  },
  {
    id: 'GRL003', name: 'Party Dress with Bow', category: "Girls' Dresses",
    price: 999, sizes: ['4Y','6Y','8Y','10Y','12Y'],
    qty: 14, description: 'Elegant party dress with a large bow at the back. Perfect for birthdays and celebrations.',
    color: 'Lavender', material: 'Taffeta',
    img: 'https://images.unsplash.com/photo-1519238360766-7f6f396f2e6d?w=400&q=80'
  },
  {
    id: 'GRL004', name: 'Casual Dungaree Dress', category: "Girls' Dresses",
    price: 849, sizes: ['2Y','4Y','6Y','8Y'],
    qty: 25, description: 'Trendy and playful dungaree dress for girls who love adventure. Easy to wear and wash.',
    color: 'Denim Blue', material: 'Denim',
    img: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=400&q=80'
  },
  {
    id: 'GRL005', name: 'Ethnic Lehenga Set', category: "Girls' Dresses",
    price: 1499, sizes: ['4Y','6Y','8Y','10Y','12Y'],
    qty: 10, description: 'Traditional ethnic lehenga set with intricate embroidery. Ideal for festivals and weddings.',
    color: 'Red & Gold', material: 'Silk blend',
    img: 'https://images.unsplash.com/photo-1571736772567-2e69d2c67f3f?w=400&q=80'
  },
];

// ── Product helpers ───────────────────────────────────────────
function initProducts() {
  if (!localStorage.getItem(PRODUCTS_KEY)) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
  }
}

function getProducts() {
  initProducts();
  return JSON.parse(localStorage.getItem(PRODUCTS_KEY));
}

function getProductById(id) {
  return getProducts().find(p => p.id === id);
}

function updateProductQty(id, delta) {
  const products = getProducts();
  const idx = products.findIndex(p => p.id === id);
  if (idx !== -1) {
    products[idx].qty = Math.max(0, products[idx].qty + delta);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  }
}

// ── Cart helpers ──────────────────────────────────────────────
function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(productId, size) {
  const cart = getCart();
  const existing = cart.find(i => i.id === productId && i.size === size);
  if (existing) {
    existing.qty++;
  } else {
    const product = getProductById(productId);
    if (product) cart.push({ id: productId, size, qty: 1 });
  }
  saveCart(cart);
}

function removeFromCart(productId, size) {
  let cart = getCart();
  cart = cart.filter(i => !(i.id === productId && i.size === size));
  saveCart(cart);
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
}

// ── Wishlist helpers ──────────────────────────────────────────
function getWishlist() {
  return JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
}

function saveWishlist(wl) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(wl));
}

function toggleWishlist(productId) {
  let wl = getWishlist();
  const idx = wl.indexOf(productId);
  if (idx === -1) { wl.push(productId); }
  else { wl.splice(idx, 1); }
  saveWishlist(wl);
  return idx === -1; // true = added
}

function isInWishlist(productId) {
  return getWishlist().includes(productId);
}
