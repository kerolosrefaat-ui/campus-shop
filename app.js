const KEY='campusShopDataV1';
const seed={products:[
{id:1,name:'Notebook A5',category:'Stationery',price:45,cost:28,qty:32,reorder:8},
{id:2,name:'Blue Pen',category:'Stationery',price:12,cost:5,qty:7,reorder:10},
{id:3,name:'Bottled Water',category:'Food & Drinks',price:10,cost:6,qty:45,reorder:12},
{id:4,name:'Cheese Sandwich',category:'Food & Drinks',price:35,cost:22,qty:4,reorder:8},
{id:5,name:'USB Flash Drive 32GB',category:'Accessories',price:180,cost:125,qty:9,reorder:5},
{id:6,name:'Highlighter',category:'Stationery',price:18,cost:9,qty:0,reorder:6},
{id:7,name:'Phone Cable',category:'Accessories',price:95,cost:58,qty:14,reorder:5}
],sales:[
{id:1001,productId:1,productName:'Notebook A5',qty:2,price:45,cost:28,total:90,profit:34,date:new Date(Date.now()-86400000*5).toISOString()},
{id:1002,productId:3,productName:'Bottled Water',qty:4,price:10,cost:6,total:40,profit:16,date:new Date(Date.now()-86400000*4).toISOString()},
{id:1003,productId:2,productName:'Blue Pen',qty:3,price:12,cost:5,total:36,profit:21,date:new Date(Date.now()-86400000*2).toISOString()},
{id:1004,productId:4,productName:'Cheese Sandwich',qty:2,price:35,cost:22,total:70,profit:26,date:new Date().toISOString()}
]};
let data;try{data=JSON.parse(localStorage.getItem(KEY))||seed}catch(e){data=seed}
const $=id=>document.getElementById(id), money=n=>'EGP '+Number(n||0).toLocaleString('en-EG',{minimumFractionDigits:2,maximumFractionDigits:2});
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)}
function status(p){return p.qty===0?['Out of stock','out']:p.qty<=p.reorder?['Low stock','low']:['Healthy','good']}
function go(page){document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id===page));document.querySelectorAll('.nav-link').forEach(x=>x.classList.toggle('active',x.dataset.page===page));$('page-title').textContent=({dashboard:'Dashboard',products:'Products & stock',sales:'Sales transactions',reports:'Reports & insights'})[page];}
document.querySelectorAll('.nav-link').forEach(b=>b.onclick=()=>go(b.dataset.page));
document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>go(b.dataset.goto));
function render(){const revenue=data.sales.reduce((s,x)=>s+x.total,0),profit=data.sales.reduce((s,x)=>s+x.profit,0),low=data.products.filter(p=>p.qty<=p.reorder);
$('stat-revenue').textContent=money(revenue);$('stat-profit').textContent=money(profit);$('stat-products').textContent=data.products.length;$('stat-low').textContent=low.length;
const max=Math.max(1,...Array.from({length:7},(_,i)=>daySales(i)));
$('sales-chart').innerHTML=Array.from({length:7},(_,i)=>{const v=daySales(i),d=new Date();d.setDate(d.getDate()-(6-i));return `<div class="bar-item"><b>${Math.round(v)}</b><div class="bar" style="height:${Math.max(3,v/max*125)}px"></div><small>${d.toLocaleDateString('en',{weekday:'short'})}</small></div>`}).join('');
const healthy=data.products.filter(p=>p.qty>p.reorder).length,lowCount=data.products.filter(p=>p.qty>0&&p.qty<=p.reorder).length,out=data.products.filter(p=>p.qty===0).length,total=Math.max(1,data.products.length);
$('stock-breakdown').innerHTML=[[healthy,'green'],[lowCount,'amber'],[out,'red']].map(([v,c])=>`<div class="stock-segment ${c}" title="${v}" style="height:${Math.max(4,v/total*130)}px"></div>`).join('');
$('low-stock-table').innerHTML=low.slice(0,6).map(p=>`<tr><td class="product-name">${esc(p.name)}</td><td>${esc(p.category)}</td><td>${p.qty}</td><td>${p.reorder}</td><td>${badge(p)}</td></tr>`).join('')||'<tr><td colspan="5" class="muted">All products are above reorder level.</td></tr>';
const search=$('product-search').value.toLowerCase(),cat=$('category-filter').value;
$('products-table').innerHTML=data.products.filter(p=>(p.name.toLowerCase().includes(search)||p.category.toLowerCase().includes(search))&&(!cat||p.category===cat)).map(p=>`<tr><td class="product-name">${esc(p.name)}</td><td>${esc(p.category)}</td><td>${money(p.price)}</td><td>${money(p.cost)}</td><td>${p.qty}</td><td>${badge(p)}</td><td><button class="action-btn" onclick="editProduct(${p.id})">Edit</button><button class="action-btn delete" onclick="deleteProduct(${p.id})">Delete</button></td></tr>`).join('')||'<tr><td colspan="7" class="muted">No matching products.</td></tr>';
$('sales-table').innerHTML=[...data.sales].sort((a,b)=>b.date.localeCompare(a.date)).map(s=>`<tr><td>#${s.id}</td><td>${new Date(s.date).toLocaleString()}</td><td class="product-name">${esc(s.productName)}</td><td>${s.qty}</td><td>${money(s.price)}</td><td>${money(s.total)}</td><td>${money(s.profit)}</td></tr>`).join('')||'<tr><td colspan="7" class="muted">No sales recorded yet.</td></tr>';
const units=data.sales.reduce((s,x)=>s+x.qty,0);$('report-units').textContent=units;$('report-count').textContent=data.sales.length;$('report-average').textContent=money(data.sales.length?revenue/data.sales.length:0);$('report-stock-value').textContent=money(data.products.reduce((s,p)=>s+p.qty*p.cost,0));
$('recommendations').innerHTML=(low.length?`<li>Review ${low.length} low or out-of-stock product(s) and prepare a restock order.</li>`:'<li>Current stock levels are above reorder points.</li>')+(profit<0?'<li>Review pricing and purchase costs because recorded profit is negative.</li>':'<li>Compare product margins before setting discounts or promotions.</li>')+'<li>Export the sales report regularly and keep a separate backup.</li>';
$('sale-product').innerHTML=data.products.filter(p=>p.qty>0).map(p=>`<option value="${p.id}">${esc(p.name)} · ${p.qty} available</option>`).join('');if(!$('sale-product').value&&data.products.some(p=>p.qty>0))$('sale-product').value=data.products.find(p=>p.qty>0).id;syncSalePrice();}
function daySales(daysAgo){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-daysAgo);const next=new Date(d);next.setDate(next.getDate()+1);return data.sales.filter(s=>new Date(s.date)>=d&&new Date(s.date)<next).reduce((a,s)=>a+s.total,0)}
function badge(p){const [t,c]=status(p);return `<span class="status ${c}">${t}</span>`}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function openProduct(p){$('product-dialog-title').textContent=p?'Edit product':'Add product';$('edit-id').value=p?.id||'';$('p-name').value=p?.name||'';$('p-category').value=p?.category||'Stationery';$('p-qty').value=p?.qty??0;$('p-price').value=p?.price??'';$('p-cost').value=p?.cost??'';$('p-reorder').value=p?.reorder??5;$('product-dialog').showModal()}
window.editProduct=id=>openProduct(data.products.find(p=>p.id===id));
window.deleteProduct=id=>{if(data.sales.some(s=>s.productId===id)){toast('Cannot delete a product with sales history.');return}if(confirm('Delete this product?')){data.products=data.products.filter(p=>p.id!==id);save();toast('Product deleted.')}};
$('add-product').onclick=()=>openProduct();$('product-form').onsubmit=e=>{e.preventDefault();const id=Number($('edit-id').value),p={id:id||Date.now(),name:$('p-name').value.trim(),category:$('p-category').value,qty:Number($('p-qty').value),price:Number($('p-price').value),cost:Number($('p-cost').value),reorder:Number($('p-reorder').value)};if(!p.name||p.price<=0||p.cost<0||p.qty<0){toast('Please check the product details.');return}const i=data.products.findIndex(x=>x.id===id);if(i>=0)data.products[i]=p;else data.products.push(p);$('product-dialog').close();save();toast(i>=0?'Product updated.':'Product added.')};
function syncSalePrice(){const p=data.products.find(x=>x.id===Number($('sale-product').value));if(p)$('sale-price').value=p.price}
$('sale-product').onchange=syncSalePrice;$('add-sale').onclick=$('quick-sale').onclick=()=>{render();if(!data.products.some(p=>p.qty>0)){toast('Add stock before recording a sale.');return}$('sale-qty').value=1;$('sale-dialog').showModal()};
$('sale-form').onsubmit=e=>{e.preventDefault();const p=data.products.find(x=>x.id===Number($('sale-product').value)),qty=Number($('sale-qty').value),price=Number($('sale-price').value);if(!p||qty<1||!Number.isInteger(qty)||qty>p.qty||price<=0){toast('Check quantity, price and available stock.');return}const total=qty*price;data.sales.push({id:Math.max(1000,...data.sales.map(s=>s.id))+1,productId:p.id,productName:p.name,qty,price,cost:p.cost,total,profit:total-qty*p.cost,date:new Date().toISOString()});p.qty-=qty;$('sale-dialog').close();save();toast('Sale recorded and stock updated.')};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
$('product-search').oninput=render;$('category-filter').onchange=render;
$('export-csv').onclick=()=>{const rows=[['Sale ID','Date','Product','Quantity','Unit Price','Total','Profit'],...data.sales.map(s=>[s.id,s.date,s.productName,s.qty,s.price,s.total,s.profit])];const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='campus-shop-sales.csv';a.click();URL.revokeObjectURL(a.href);toast('Sales CSV exported.')};
$('today').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short',year:'numeric'});render();
