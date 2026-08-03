document.addEventListener("DOMContentLoaded", async () => {

    // Load all products
    const all = await API.products();

    // Get page elements
    const params = new URLSearchParams(location.search);

    const search = qs("#search");
    const category = qs("#category");
    const grid = qs("#productGrid");
    const title = qs("#productsTitle");
    const desc = qs("#productsDescription");


    // --------------------------------------------------
    // Read search and category from URL
    // --------------------------------------------------

    if (search) {
        search.value = params.get("search") || "";
    }

    if (category) {
        category.value =
            params.get("category") ||
            params.get("cat") ||
            "";
    }


    // --------------------------------------------------
    // Draw Products
    // --------------------------------------------------

    function draw() {

        const q =
            (search?.value || "")
                .trim()
                .toLowerCase();

        const cat =
            (category?.value || "")
                .trim()
                .toLowerCase();


        // Filter products
        let list = all.filter(product => {

            const productText =
                `${product.name || ""} 
                 ${product.category || ""} 
                 ${product.description || ""}`
                    .toLowerCase();

            const searchMatch =
                !q || productText.includes(q);

            const categoryMatch =
                !cat ||
                String(product.category || "")
                    .toLowerCase() === cat;

            return searchMatch && categoryMatch;
        });


        // --------------------------------------------------
        // Sorting
        // --------------------------------------------------

        const sort = params.get("sort");

        if (sort === "new") {

            list = list
                .slice()
                .reverse();

        }

        if (sort === "rated") {

            list = list
                .slice()
                .sort(
                    (a, b) =>
                        (b.rating || 0) -
                        (a.rating || 0)
                );

        }

        if (
            sort === "flash" ||
            sort === "today"
        ) {

            list = list.filter(
                product => product.discount
            );

        }

        if (sort === "trending") {

            list = list.slice(0, 12);

        }


        // --------------------------------------------------
        // Page title
        // --------------------------------------------------

        if (title) {

            if (cat) {

                title.textContent =
                    `${category.value} Products`;

            } else if (q) {

                title.textContent =
                    `Search Results for "${search.value}"`;

            } else {

                title.textContent =
                    "All Products";

            }

        }


        // --------------------------------------------------
        // Product count
        // --------------------------------------------------

        if (desc) {

            desc.textContent =
                `${list.length} demo product${
                    list.length === 1 ? "" : "s"
                } available`;

        }


        // --------------------------------------------------
        // Show products
        // --------------------------------------------------

        if (!grid) return;


        if (!list.length) {

            grid.innerHTML = `
                <div class="empty">

                    <h2>No products found</h2>

                    <p>
                        Try another category or search.
                    </p>

                    <a
                        class="btn btn-primary"
                        href="products.html"
                    >
                        View All Products
                    </a>

                </div>
            `;

        } else {

            grid.innerHTML =
                list.map(productCard).join("");

        }


        updateCartCount();
    }



    // ==================================================
    // ADD PRODUCT TO CART
    // ==================================================

    window.addProductFromProducts =
        async function (id) {

            try {

                const product =
                    all.find(
                        p =>
                            Number(p.id) ===
                            Number(id)
                    );

                if (!product) {

                    toast("Product not found");

                    return false;
                }


                // Use common cart function
                const result =
                    await addCart(id);


                if (result !== false) {

                    toast(
                        `${product.name} added to cart`
                    );

                    draw();

                    updateCartCount();

                    return true;
                }


                return false;

            } catch (error) {

                console.error(
                    "Add to cart error:",
                    error
                );

                toast(
                    "Unable to add product to cart"
                );

                return false;
            }
        };



    // ==================================================
    // BUY NOW
    // ==================================================

    window.buyProductNow =
        async function (id) {

            try {

                const product =
                    all.find(
                        p =>
                            Number(p.id) ===
                            Number(id)
                    );


                if (!product) {

                    toast("Product not found");

                    return;
                }


                /*
                 * Add product to cart.
                 * If product already exists,
                 * increase its quantity.
                 */

                const cart =
                    Store.cart();

                const existing =
                    cart.find(
                        item =>
                            Number(item.id) ===
                            Number(id)
                    );


                if (existing) {

                    existing.qty =
                        Number(existing.qty || 1) + 1;

                } else {

                    cart.push({

                        id: product.id,

                        name: product.name,

                        price:
                            Number(product.price) || 0,

                        emoji:
                            product.emoji || "📦",

                        category:
                            product.category || "",

                        qty: 1

                    });

                }


                // Save cart
                Store.saveCart(cart);

                updateCartCount();


                /*
                 * Directly open cart.
                 * User can then continue to checkout.
                 */

                window.location.href =
                    "cart.html";


            } catch (error) {

                console.error(
                    "Buy now error:",
                    error
                );

                toast(
                    "Unable to continue to checkout"
                );
            }
        };



    // ==================================================
    // CHANGE QUANTITY
    // ==================================================

    window.changeProductQty =
        function (id, delta) {

            const cart =
                Store.cart();


            const item =
                cart.find(
                    x =>
                        Number(x.id) ===
                        Number(id)
                );


            if (!item) return;


            item.qty =
                Number(item.qty || 1) +
                Number(delta);


            // Remove product when quantity becomes zero
            if (item.qty <= 0) {

                Store.saveCart(
                    cart.filter(
                        x =>
                            Number(x.id) !==
                            Number(id)
                    )
                );

                toast(
                    "Product removed from cart"
                );

            } else {

                Store.saveCart(cart);

            }


            updateCartCount();

            draw();
        };



    // ==================================================
    // REMOVE PRODUCT
    // ==================================================

    window.removeProductFromCart =
        function (id) {

            const updatedCart =
                Store.cart().filter(
                    item =>
                        Number(item.id) !==
                        Number(id)
                );


            Store.saveCart(updatedCart);

            updateCartCount();

            toast(
                "Product removed from cart"
            );

            draw();
        };



    // ==================================================
    // PRODUCT CARD
    // ==================================================

    function productCard(p) {

        const item =
            Store.cart().find(
                x =>
                    Number(x.id) ===
                    Number(p.id)
            );


        const qty =
            item
                ? Number(item.qty || 1)
                : 0;


        return `

        <article class="card product-card">


            <!-- Product Image / Emoji -->

            <div class="product-visual">

                ${p.emoji || "📦"}

            </div>



            <!-- Category -->

            <span class="eyebrow">

                ${esc(
                    p.category || "Product"
                )}

            </span>



            <!-- Product Name -->

            <h3>

                ${esc(p.name)}

            </h3>



            <!-- Description -->

            <p class="muted small">

                ${esc(
                    p.description || ""
                )}

            </p>



            <!-- Rating -->

            <div class="rating">

                ★ ${p.rating || 4.5}

            </div>



            <!-- Price -->

            <div class="price">

                ${money(p.price)}

            </div>



            ${
                qty

                    ?

                `

                <!-- Product already in cart -->

                <div class="product-cart-panel">

                    <div class="cart-added">

                        ✓ In Cart · ${qty}

                    </div>


                    <div class="quantity-control">

                        <button
                            class="qty-btn"
                            type="button"
                            onclick="changeProductQty(${p.id}, -1)"
                        >
                            −
                        </button>


                        <strong>

                            ${qty}

                        </strong>


                        <button
                            class="qty-btn"
                            type="button"
                            onclick="changeProductQty(${p.id}, 1)"
                        >
                            +
                        </button>

                    </div>


                    <button
                        class="btn btn-danger full-btn"
                        type="button"
                        onclick="removeProductFromCart(${p.id})"
                    >

                        🗑 Remove from Cart

                    </button>

                </div>

                `

                    :

                `

                <!-- Add To Cart -->

                <button
                    class="btn btn-primary full-btn"
                    type="button"
                    onclick="addProductFromProducts(${p.id})"
                >

                    🛒 Add to Cart

                </button>

                `
            }



            <!-- Product Actions -->

            <div class="actions product-card-actions">


                <!-- View Details -->

                <a
                    class="btn btn-outline"
                    href="product-details.html?id=${p.id}"
                >

                    👁 View Details

                </a>


                <!-- Buy Now -->

                <button
                    class="btn btn-primary"
                    type="button"
                    onclick="buyProductNow(${p.id})"
                >

                    ⚡ Buy Now

                </button>


                ${
                    qty

                        ?

                    `

                    <a
                        class="btn btn-secondary"
                        href="cart.html"
                    >

                        🛒 Go to Cart

                    </a>

                    `

                        :

                    ""
                }

            </div>

        </article>

        `;
    }



    // ==================================================
    // SEARCH
    // ==================================================

    search?.addEventListener(
        "input",
        draw
    );


    // ==================================================
    // CATEGORY
    // ==================================================

    category?.addEventListener(
        "change",
        function () {

            const value =
                category.value;

            const url =
                new URL(
                    window.location.href
                );


            if (value) {

                url.searchParams.set(
                    "category",
                    value
                );

            } else {

                url.searchParams.delete(
                    "category"
                );

            }


            window.history.replaceState(
                {},
                "",
                url
            );


            draw();
        }
    );


    // ==================================================
    // CART UPDATE EVENT
    // ==================================================

    document.addEventListener(
        "apay:cart-updated",
        draw
    );


    // ==================================================
    // ESCAPE HTML
    // ==================================================

    function esc(value) {

        return String(value)

            .replace(
                /&/g,
                "&amp;"
            )

            .replace(
                /</g,
                "&lt;"
            )

            .replace(
                />/g,
                "&gt;"
            )

            .replace(
                /"/g,
                "&quot;"
            )

            .replace(
                /'/g,
                "&#039;"
            );
    }



    // ==================================================
    // INITIAL LOAD
    // ==================================================

    draw();

});