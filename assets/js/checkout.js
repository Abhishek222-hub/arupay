document.addEventListener('DOMContentLoaded',async()=>{
 const user=Auth.requireCustomer(); if(!user)return; const c=Store.cart(); if(!c.length){location.href='cart.html';return}
 const total=c.reduce((s,i)=>s+i.price*i.qty,0); qs('#checkoutTotal').textContent=money(total); qs('#mrp').textContent=money(total);
 qs('#checkoutItems').innerHTML=c.map(i=>`<div class="checkout-item"><span>${i.emoji||'📦'} ${i.name} × ${i.qty}</span><strong>${money(i.price*i.qty)}</strong></div>`).join('');
 qs('#customerName').value=user.name; qs('#email').value=user.email; qs('#customerName').readOnly=true; qs('#email').readOnly=true;
 const update=()=>{qs('#previewName').textContent=user.name;qs('#previewEmail').textContent=user.email;qs('#previewAddress').textContent=qs('#address').value||'Demo address'}; qs('#address')?.addEventListener('input',update);update();
 qs('#checkoutForm').addEventListener('submit',e=>{e.preventDefault();const address=qs('#address').value.trim();if(!address){toast('Enter delivery address');return}Store.set('apay_checkout',{customer:user.name,email:user.email,userId:user.id,address,amount:total,items:c,createdAt:new Date().toISOString()});location.href='gateway/payment-request.html'});
});
