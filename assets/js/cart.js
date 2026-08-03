document.addEventListener("DOMContentLoaded",()=>{renderCart();updateCartCount();});
function renderCart(){
 const c=Store.cart(),box=qs("#cartItems"); if(!box)return;
 if(!c.length){box.innerHTML='<div class="empty"><h2>Your cart is empty</h2><p class="muted">Add a product to start the payment simulation.</p><a class="btn btn-primary" href="products.html">Browse products</a></div>';qs("#summary")?.classList.add("hidden");return}
 qs("#summary")?.classList.remove("hidden");
 box.innerHTML=c.map(i=>`<div class="cart-row"><div class="cart-thumb">${i.emoji||"📦"}</div><div class="cart-product-info"><strong>${esc(i.name)}</strong><div class="muted">${money(i.price)} each</div></div><div class="qty"><button type="button" onclick="changeQty(${Number(i.id)},-1)">−</button><span>${Number(i.qty)||1}</span><button type="button" onclick="changeQty(${Number(i.id)},1)">+</button></div><button type="button" class="btn btn-danger remove" onclick="removeItem(${Number(i.id)})">Remove</button></div>`).join("");
 const subtotal=c.reduce((s,i)=>s+Number(i.price||0)*Number(i.qty||0),0);
 if(qs("#subtotal"))qs("#subtotal").textContent=money(subtotal);
 if(qs("#total"))qs("#total").textContent=money(subtotal);
}
function changeQty(id,d){id=Number(id);const c=Store.cart(),i=c.find(x=>Number(x.id)===id);if(!i)return;i.qty=Number(i.qty||1)+d;if(i.qty<=0)return removeItem(id);Store.saveCart(c);renderCart();updateCartCount();document.dispatchEvent(new CustomEvent("apay:cart-updated",{detail:{id}}))}
function removeItem(id){id=Number(id);Store.saveCart(Store.cart().filter(i=>Number(i.id)!==id));renderCart();updateCartCount();document.dispatchEvent(new CustomEvent("apay:cart-updated",{detail:{id}}));toast("Product removed from cart")}
function esc(v){return String(v??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
