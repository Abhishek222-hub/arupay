window.APP_ROOT = window.APP_ROOT || '';

function money(n) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(Number(n) || 0);
}

function qs(s, r = document) {
    return r.querySelector(s);
}

function qsa(s, r = document) {
    return [...r.querySelectorAll(s)];
}

function toast(msg) {
    const x = document.createElement('div');
    x.className = 'toast';
    x.textContent = msg;
    document.body.appendChild(x);
    setTimeout(() => x.remove(), 2400);
}

function cartCount() {
    return Store.cart().reduce((a, x) => a + (Number(x.qty) || 0), 0);
}

function updateCartCount() {
    qsa('[data-cart-count]').forEach(x => x.textContent = cartCount());
}

function cartTotal() {
    return Store.cart().reduce(
        (a, x) => a + (Number(x.price) || 0) * (Number(x.qty) || 0),
        0
    );
}

async function addCart(id) {
    const p = (await API.products()).find(
        x => Number(x.id) === Number(id)
    );

    if (!p) {
        toast('Product not found');
        return false;
    }

    const c = Store.cart();
    const i = c.find(x => Number(x.id) === Number(id));

    if (i) {
        i.qty = Number(i.qty || 0) + 1;
    } else {
        c.push({
            id: p.id,
            name: p.name,
            price: Number(p.price) || 0,
            emoji: p.emoji || '📦',
            category: p.category || '',
            qty: 1
        });
    }

    Store.saveCart(c);
    updateCartCount();

    document.dispatchEvent(
        new CustomEvent('apay:cart-updated', {
            detail: {
                id: Number(id)
            }
        })
    );

    toast(`${p.name} added to cart`);

    return true;
}

function productCard(p) {
    const item = Store.cart().find(
        x => Number(x.id) === Number(p.id)
    );

    const qty = item ? Number(item.qty || 1) : 0;
    const root = window.APP_ROOT || '';
    const id = Number(p.id);

    return `<article class="card product-card">
        <div class="product-visual">${p.emoji || '📦'}</div>
        <span class="eyebrow">${escHtml(p.category || 'Product')}</span>
        <h3>${escHtml(p.name)}</h3>
        <p class="muted small">${escHtml(p.description || '')}</p>
        <div class="price">${money(p.price)}</div>
        ${
            qty
                ? `<div class="product-cart-panel">
                    <div class="cart-added">✓ In Cart · ${qty}</div>
                    <div class="quantity-control">
                        <button class="qty-btn" type="button" onclick="changeGlobalCartQty(${id},-1)">−</button>
                        <strong>${qty}</strong>
                        <button class="qty-btn" type="button" onclick="changeGlobalCartQty(${id},1)">+</button>
                    </div>
                    <button class="btn btn-danger full-btn" type="button" onclick="removeGlobalCartItem(${id})">🗑 Remove from Cart</button>
                </div>`
                : `<button class="btn btn-primary full-btn" type="button" onclick="addCart(${id})">🛒 Add to Cart</button>`
        }
        <div class="actions product-card-actions">
            <a class="btn btn-outline" href="${root}product-details.html?id=${id}">View Details</a>
            ${
                qty
                    ? `<a class="btn btn-secondary" href="${root}cart.html">Go to Cart</a>`
                    : ''
            }
        </div>
    </article>`;
}

function escHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

window.changeGlobalCartQty = function(id, delta) {
    const cart = Store.cart();
    const item = cart.find(x => Number(x.id) === Number(id));

    if (!item) return;

    item.qty = Number(item.qty || 1) + Number(delta || 0);

    if (item.qty <= 0) {
        Store.saveCart(
            cart.filter(x => Number(x.id) !== Number(id))
        );
        toast('Product removed from cart');
    } else {
        Store.saveCart(cart);
    }

    updateCartCount();

    document.dispatchEvent(
        new CustomEvent('apay:cart-updated', {
            detail: {
                id: Number(id)
            }
        })
    );

    if (typeof window.renderHomeProducts === 'function') {
        window.renderHomeProducts();
    }
};

window.removeGlobalCartItem = function(id) {
    const item = Store.cart().find(
        x => Number(x.id) === Number(id)
    );

    Store.saveCart(
        Store.cart().filter(
            x => Number(x.id) !== Number(id)
        )
    );

    updateCartCount();

    toast(`${item?.name || 'Product'} removed from cart`);

    document.dispatchEvent(
        new CustomEvent('apay:cart-updated', {
            detail: {
                id: Number(id)
            }
        })
    );

    if (typeof window.renderHomeProducts === 'function') {
        window.renderHomeProducts();
    }
};

function nav() {
    const r = window.APP_ROOT || '';
    const u = Store.user();

    const displayName = escHtml(
        u?.name || 'Customer'
    );

    const account = u
        ? `<div class="nav-dropdown">
            <button class="nav-btn white" id="accountBtn">
                ${displayName} ▾
            </button>

            <div class="dropdown-menu" id="accountMenu">
                <div class="account-head">
                    <strong>${escHtml(u.name || 'Customer')}</strong>
                    
                </div>

                <a href="${r}account/profile.html">👤 Profile</a>
                <a href="${r}account/orders.html">📦 My Orders</a>
                <a href="${r}account/cards.html">💳 My Cards</a>
                <a href="${r}account/wishlist.html">❤️ Wishlist</a>
                <a href="${r}account/rewards.html">🎁 Rewards</a>

                ${
                    u.role === 'merchant'
                        ? `<a href="${r}dashboard/dashboard.html">📊 Admin Dashboard</a>`
                        : ''
                }

                <button onclick="Auth.logout()">↪ Logout</button>
            </div>
        </div>`
        : `<div class="nav-dropdown">
            <button class="nav-btn white" id="accountBtn">
                Login ▾
            </button>

            <div class="dropdown-menu" id="accountMenu">
                <a href="${r}login.html">🔐 Login</a>
                <a href="${r}register.html">✨ New Customer? Sign Up</a>
            </div>
        </div>`;

    const h = qs('[data-navbar]');

    if (!h) return;

    const currentPath = window.location.pathname.toLowerCase();
    const isGatewayPage = currentPath.includes('/gateway/');
    const moduleLogo = isGatewayPage
        ? `${r}assets/images/logo-gateway.svg`
        : `${r}assets/images/logo-bazaar-merchant.svg`;

    h.innerHTML = `<div class="container nav-inner">
        <a class="brand" href="${r}index.html" aria-label="${isGatewayPage ? 'A₹Pay Gateway' : 'A₹Bazaar'}">
            <img class="brand-logo" src="${moduleLogo}" alt="${isGatewayPage ? 'A₹Pay Gateway' : 'A₹Bazaar'}">
        </a>

        <form class="search-box" id="globalSearch">
            <input
                id="globalSearchInput"
                placeholder="Search for products, brands and more..."
            >
            <button aria-label="Search">🔍</button>
        </form>

        <div class="nav-actions">
            ${account}

            <div class="nav-dropdown">
                <button class="nav-btn" id="moreBtn">
                    More ▾
                </button>

                <div class="dropdown-menu" id="moreMenu">
                    <a href="${r}gateway/workflow.html">Payment Gateway Demo</a>
                    <a href="${r}dashboard/login.html">Admin / Merchant Login</a>
                    <a href="${r}dashboard/transactions.html">Transaction History</a>
                    <a href="${r}dashboard/analytics.html">Analytics</a>
                    <a href="${r}dashboard/settlement.html">Settlement</a>
                </div>
            </div>

            <a class="nav-btn" href="${r}cart.html">
                🛒 Cart <span data-cart-count>0</span>
            </a>
        </div>
    </div>

    <nav class="nav-main-links">
        <div class="container">
            <a href="${r}index.html">Home</a>
            <a href="${r}products.html?category=Fashion">Fashion</a>
            <a href="${r}products.html?category=Mobiles">Mobiles</a>
            <a href="${r}products.html?category=Electronics">Electronics</a>
            <a href="${r}products.html?category=Beauty">Beauty</a>
            <a href="${r}products.html?category=Home">Home & Kitchen</a>
            <a href="${r}products.html?category=Books">Books</a>
        </div>
    </nav>`;

    const accountBtn = qs('#accountBtn');
    const accountMenu = qs('#accountMenu');
    const moreBtn = qs('#moreBtn');
    const moreMenu = qs('#moreMenu');

    function toggle(menu) {
        qsa('.dropdown-menu').forEach(
            x => x.classList.remove('show')
        );

        menu?.classList.toggle('show');
    }

    accountBtn?.addEventListener('click', e => {
        e.stopPropagation();
        toggle(accountMenu);
    });

    moreBtn?.addEventListener('click', e => {
        e.stopPropagation();
        toggle(moreMenu);
    });

    document.addEventListener(
        'click',
        () =>
            qsa('.dropdown-menu').forEach(
                x => x.classList.remove('show')
            )
    );

    qs('#globalSearch')?.addEventListener('submit', e => {
        e.preventDefault();

        const q = qs('#globalSearchInput').value.trim();

        location.href =
            r +
            'products.html' +
            (q ? '?search=' + encodeURIComponent(q) : '');
    });

    updateCartCount();
}

function footer() {
    const r = window.APP_ROOT || '';
    const f = qs('[data-footer]');

    if (!f) return;

    // Static footer markup is present in customer pages as a no-JS fallback.
    // Only render dynamically when the target is empty, preventing flicker and preserving the professional layout.
    if (f.innerHTML.trim()) return;

    const currentPath = window.location.pathname.toLowerCase();
    const isGatewayPage = currentPath.includes('/gateway/');
    const footerLogo = isGatewayPage
        ? `${r}assets/images/logo-gateway.svg`
        : `${r}assets/images/logo-bazaar-merchant.svg`;
    const footerName = isGatewayPage ? 'A₹Pay' : 'A₹Bazaar';
    const footerDescription = isGatewayPage
        ? 'Educational payment-gateway simulation for understanding secure payment processing, verification, authorization and transaction results.'
        : 'Educational ecommerce and payment-gateway simulation for understanding the complete online payment lifecycle.';

    f.innerHTML = `<div class="container">
        <div class="footer-grid">

            <div class="footer-brand">
                <div class="footer-logo">
                    <img class="footer-module-logo" src="${footerLogo}" alt="${footerName}">
                </div>

                <p>
                    ${footerDescription}
                </p>

                <span class="footer-demo-badge">
                    Academic Demo · No real payment
                </span>
            </div>

            <div>
                <h3>Shop</h3>
                <a href="${r}index.html">Home</a>
                <a href="${r}products.html">All Products</a>
                <a href="${r}products.html?category=Fashion">Fashion</a>
                <a href="${r}products.html?category=Mobiles">Mobiles</a>
                <a href="${r}products.html?category=Electronics">Electronics</a>
                <a href="${r}cart.html">Cart</a>
            </div>

            <div>
                <h3>Customer</h3>
                <a href="${r}account/profile.html">Profile</a>
                <a href="${r}account/orders.html">My Orders</a>
                <a href="${r}account/cards.html">My Cards</a>
                <a href="${r}account/wishlist.html">Wishlist</a>
                <a href="${r}account/customer-care.html">Customer Care</a>
            </div>

            <div>
                <h3>Payment & Admin</h3>
                <a href="${r}gateway/workflow.html">Payment Flow</a>
                <a href="${r}gateway/payment-method.html">Payment Methods</a>
                <a href="${r}dashboard/login.html">A₹Pay Admin</a>
                <a href="${r}dashboard/transactions.html">Transactions</a>
                <a href="${r}dashboard/analytics.html">Analytics</a>
                <a href="${r}dashboard/settlement.html">Settlement</a>
            </div>

        </div>

        <div class="footer-bottom">
            <span>© 2026 A₹Pay · Final Year Semester Project</span>
            <span>Simulation only · No real money is processed</span>
        </div>
    </div>`;
}

document.addEventListener('DOMContentLoaded', () => {
    nav();
    footer();
});