document.addEventListener('DOMContentLoaded', async ()=>{
  const u=Auth.requireMerchant(); if(!u)return;
  const t=await API.seedTransactions();
  const success=t.filter(x=>String(x.status).toUpperCase()==='SUCCESS');
  const failed=t.filter(x=>String(x.status).toUpperCase()==='FAILED');
  const pending=t.filter(x=>!['SUCCESS','FAILED'].includes(String(x.status).toUpperCase()));
  const revenue=success.reduce((a,x)=>a+Number(x.amount||0),0);
  const pendingValue=pending.reduce((a,x)=>a+Number(x.amount||0),0);
  const failedValue=failed.reduce((a,x)=>a+Number(x.amount||0),0);
  const fmtDate=x=>x.dateLabel||new Date(x.date).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'});
  const set=(id,v)=>{const el=qs('#'+id);if(el)el.textContent=v};
  set('total',money(revenue));set('count',t.length);set('success',success.length);set('failed',failed.length);
  set('settled',money(revenue));set('pending',money(pendingValue));set('successValue',money(revenue));set('failedValue',money(failedValue));set('pendingValue',money(pendingValue));
  set('todayCount',t.filter(x=>new Date(x.date).toDateString()===new Date().toDateString()).length);
  const badge=x=>{const st=String(x.status||'PENDING').toUpperCase();const cls=st==='SUCCESS'?'badge-success':st==='FAILED'?'badge-danger':'badge-warning';return `<span class="badge ${cls}">${st}</span>`};
  const row=x=>`<tr><td><strong>${esc(x.id||'—')}</strong></td><td>${esc(x.orderId||'—')}</td><td>${esc(x.userId||'—')}</td><td><strong>${esc(x.customer||'—')}</strong><br><span class="small muted">${esc(x.email||'')}</span></td><td><strong>${money(x.amount)}</strong></td><td>${esc(x.method||'—')}<br><span class="small muted">${esc(x.detail||'')}</span></td><td>${badge(x)}</td><td>${esc(fmtDate(x))}</td></tr>`;
  if(qs('#recent'))qs('#recent').innerHTML=t.slice(0,10).map(row).join('')||emptyRow(8);
  if(qs('#transactions'))qs('#transactions').innerHTML=t.map(row).join('')||emptyRow(8);
  renderMethods(t);renderActivity(t);renderStatus(t);renderRevenue(t);renderSettlement(t);renderCustomerSummary(t);
});
function emptyRow(n){return `<tr><td colspan="${n}" class="muted">No transaction history available yet.</td></tr>`}
function esc(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]))}
function renderMethods(t){const el=qs('#methods');if(!el)return;const m={};t.forEach(x=>{const k=x.method||'Unknown';m[k]=(m[k]||0)+1});const total=t.length||1;el.innerHTML=Object.entries(m).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="metric-line"><div><span>${esc(k)}</span><strong>${v}</strong></div><div class="metric-track"><i style="width:${Math.max(6,v/total*100)}%"></i></div></div>`).join('')||'<p class="muted">No payment data yet.</p>'}
function renderActivity(t){const el=qs('#chart');if(!el)return;const d={};t.slice().reverse().forEach(x=>{const k=new Date(x.date).toLocaleDateString('en-IN',{day:'2-digit',month:'short'});d[k]=(d[k]||0)+Number(x.amount||0)});const vals=Object.values(d),max=Math.max(...vals,1);el.innerHTML=Object.entries(d).slice(-14).map(([k,v])=>`<div class="chart-col"><div class="bar" style="height:${Math.max(24,v/max*180)}px" title="${money(v)}"></div><small>${k}</small></div>`).join('')||'<p class="muted">No chart data yet.</p>'}
function renderStatus(t){const el=qs('#statusChart');if(!el)return;const counts={SUCCESS:0,FAILED:0,PENDING:0};t.forEach(x=>{const s=String(x.status||'PENDING').toUpperCase();if(counts[s]===undefined)counts[s]=0;counts[s]++});const max=Math.max(...Object.values(counts),1);el.innerHTML=Object.entries(counts).map(([k,v])=>`<div class="status-bar-row"><span>${k}</span><div><i style="width:${v?Math.max(7,v/max*100):0}%"></i></div><strong>${v}</strong></div>`).join('')}
function renderRevenue(t){const el=qs('#revenueChart');if(!el)return;const days={};t.forEach(x=>{const k=new Date(x.date).toLocaleDateString('en-IN',{day:'2-digit',month:'short'});days[k]=(days[k]||0)+(String(x.status).toUpperCase()==='SUCCESS'?Number(x.amount||0):0)});const vals=Object.values(days),max=Math.max(...vals,1);el.innerHTML=Object.entries(days).slice(-10).map(([k,v])=>`<div class="chart-col"><div class="bar revenue-bar" style="height:${Math.max(v?20:4,v/max*170)}px" title="${money(v)}"></div><small>${k}</small></div>`).join('')||'<p class="muted">No revenue data yet.</p>'}
function renderSettlement(t){const el=qs('#settlementRows');if(!el)return;const rows=t.filter(x=>String(x.status).toUpperCase()==='SUCCESS').map((x,i)=>`<tr><td>SET-${String(i+1).padStart(5,'0')}</td><td>${esc(x.id||'—')}</td><td>${esc(x.orderId||'—')}</td><td>${esc(x.customer||'—')}</td><td>${money(x.amount)}</td><td><span class="badge badge-success">SETTLED</span></td><td>${esc(x.dateLabel||new Date(x.date).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}))}</td><td>T+1 Demo</td></tr>`).join('');el.innerHTML=rows||emptyRow(8)}
function renderCustomerSummary(t){const el=qs('#customerSummary');if(!el)return;const m={};t.forEach(x=>{const key=x.userId||'DEMO-USER';if(!m[key])m[key]={name:x.customer||'Demo Customer',count:0,value:0};m[key].count++;m[key].value+=Number(x.amount||0)});el.innerHTML=Object.entries(m).slice(0,8).map(([id,v])=>`<div class="customer-row"><div><strong>${esc(v.name)}</strong><span class="small muted">${esc(id)}</span></div><div><strong>${v.count}</strong><span class="small muted">${money(v.value)}</span></div></div>`).join('')||'<p class="muted">No customer data yet.</p>'}
