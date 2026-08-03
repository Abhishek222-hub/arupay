document.addEventListener("DOMContentLoaded", async () => {
  try {
    const products = await API.products();
    const box = qs("#featured");
    if (box) box.innerHTML = products.slice(0, 8).map(productCard).join("");
    updateCartCount();
  } catch (e) { console.warn("Home products unavailable", e); }
});

window.renderHomeProducts = async function () {
  try {
    const p = await API.products();
    const render = list => list.slice(0, 4).map(productCard).join("");
    const sets = {
      featured: p.slice(0, 8),
      flash: p.filter(x => x.discount).length ? p.filter(x => x.discount) : p.slice().reverse(),
      today: p.filter((x, i) => i % 2 === 0),
      trending: p.slice(6, 14),
      rated: p.slice().sort((a,b) => (b.rating || 0) - (a.rating || 0)),
      new: p.slice().reverse(),
      recommended: p.filter(x => ["Mobiles","Electronics","Fashion"].includes(x.category))
    };
    Object.entries(sets).forEach(([id, list]) => { const el = document.getElementById(id); if (el) el.innerHTML = render(list); });
    updateCartCount();
  } catch (e) { console.warn("Unable to render home products", e); }
};

document.addEventListener("apay:cart-updated", () => window.renderHomeProducts?.());
