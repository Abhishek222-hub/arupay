document.addEventListener('DOMContentLoaded', async () => {
  const box = qs('#details');
  if (!box) return;

  const id = Number(new URLSearchParams(location.search).get('id'));

  try {
    const products = await API.products();
    const p = products.find(x => Number(x.id) === id);

    if (!p) {
      box.innerHTML = `<div class="card empty"><h2>Product not found</h2><p class="muted">The product link is invalid or the demo catalogue could not find this item.</p><a class="btn btn-primary" href="products.html">Back to Products</a></div>`;
      return;
    }

    render(p);
    document.addEventListener('apay:cart-updated', () => render(p));
  } catch (e) {
    console.error(e);
    box.innerHTML = `<div class="card empty"><h2>Unable to load product</h2><p class="muted">Run the project with VS Code Live Server and try again.</p><a class="btn btn-primary" href="products.html">Back to Products</a></div>`;
  }

  function render(p) {
    const item = Store.cart().find(x => Number(x.id) === Number(p.id));
    const qty = item ? Number(item.qty || 1) : 0;

    box.innerHTML = `<div class="product-detail-wrap">
      <div class="product-detail-image">${p.emoji || '📦'}</div>
      <div class="product-detail-info">
        <span class="eyebrow">${esc(p.category || 'Product')}</span>
        <h1>${esc(p.name)}</h1>
        <div class="rating">★ ${p.rating || 4.5} <span>· A₹Pay Demo Store</span></div>
        <p class="muted detail-desc">${esc(p.description || '')}</p>
        <div class="price detail-price">${money(p.price)}</div>
        ${p.discount ? `<div class="discount-badge">${p.discount}% OFF · Demo offer</div>` : ''}
        <div class="detail-points">
          <div>✓ Dummy product for academic simulation</div>
          <div>✓ No real payment or delivery involved</div>
          <div>✓ Continue to checkout to see the gateway lifecycle</div>
        </div>

        <div class="detail-cart-panel">
          ${qty > 0 ? `
            <div class="detail-cart-status">✓ Product is in your cart</div>
            <div class="detail-quantity-row">
              <span>Quantity</span>
              <div class="detail-quantity">
                <button type="button" class="qty-btn" id="detailMinus">−</button>
                <strong>${qty}</strong>
                <button type="button" class="qty-btn" id="detailPlus">+</button>
              </div>
            </div>
            <div class="actions detail-cart-actions">
              <button type="button" class="btn btn-danger" id="detailRemove">🗑 Remove</button>
              <a class="btn btn-primary" href="cart.html">🛒 View Cart <span data-cart-count>${cartCount()}</span></a>
            </div>` : `
            <div class="actions detail-cart-actions">
              <button type="button" class="btn btn-primary" id="detailAdd">🛒 Add to Cart</button>
              <a class="btn btn-secondary" href="cart.html">🛒 View Cart <span data-cart-count>${cartCount()}</span></a>
            </div>`}
        </div>

        <div class="detail-navigation">
          <a class="btn btn-outline" href="products.html?category=${encodeURIComponent(p.category || '')}">← More ${esc(p.category || 'Products')}</a>
          <a class="btn btn-outline" href="products.html">All Products</a>
        </div>
      </div>
    </div>`;

    qs('#detailAdd')?.addEventListener('click', () => addDetail(p));
    qs('#detailPlus')?.addEventListener('click', () => changeQty(p, 1));
    qs('#detailMinus')?.addEventListener('click', () => changeQty(p, -1));
    qs('#detailRemove')?.addEventListener('click', () => removeDetail(p));
    updateCartCount();
  }

  async function addDetail(p) {
    const cart = Store.cart();
    const item = cart.find(x => Number(x.id) === Number(p.id));
    if (item) item.qty = Number(item.qty || 0) + 1;
    else cart.push({ id: p.id, name: p.name, price: Number(p.price) || 0, emoji: p.emoji || '📦', category: p.category || '', qty: 1 });

    Store.saveCart(cart);
    updateCartCount();
    toast(`${p.name} added to cart`);
    render(p);
  }

  function changeQty(p, delta) {
    const cart = Store.cart();
    const item = cart.find(x => Number(x.id) === Number(p.id));
    if (!item) return addDetail(p);

    item.qty = Number(item.qty || 1) + delta;
    if (item.qty <= 0) {
      Store.saveCart(cart.filter(x => Number(x.id) !== Number(p.id)));
      toast(`${p.name} removed from cart`);
    } else {
      Store.saveCart(cart);
    }
    updateCartCount();
    render(p);
  }

  function removeDetail(p) {
    Store.saveCart(Store.cart().filter(x => Number(x.id) !== Number(p.id)));
    updateCartCount();
    toast(`${p.name} removed from cart`);
    render(p);
  }

  function cartCount() {
    return Store.cart().reduce((sum, x) => sum + Number(x.qty || 0), 0);
  }

  function esc(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }
});
