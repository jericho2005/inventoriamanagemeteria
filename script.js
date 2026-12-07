const state={
  categories:['Pet supplies','Hygiene','Food','Beverage','Personal care','Accessory','Clothing'],
  manufacturers:['PetStuff','SoapMkerz','Carisma Industry'],
  locations:['Tonet warehouse','AbbyTheGreat warehouse','Bea warehouse','Warehouse A','Warehouse B'],
  products:[
    {sku:'DOGCOL',name:'Dog collar',desc:'A collar for your dog, adjustable and durable.',category:'Pet supplies',manufacturer:'PetStuff',cost:325,price:350,qty:2,location:'Warehouse A'},
    {sku:'SPRSP',name:'Super Soap',desc:'Soap that is gentle on skin.',category:'Hygiene',manufacturer:'SoapMkerz',cost:50,price:40,qty:0,location:'Warehouse B'}
  ],
  sales:[870,565,415,105,620,820,580,620,1025,360,130,1050],
  top:[['Bea plushie',1000],['Calunsag lipbalm',900],['Tonet eyeshadow',500]],
  activity:[['Product added','Bea_admin','9/20/2026 12:01 AM'],['Stock updated','Tonet_employee','9/19/2026 9:23 AM']],
  report:[['001','Mouse',300,2],['002','Clothes',550,6],['003','Lanyard',150,1]],
  view:'grid',query:'',filter:'',showFilter:false,editing:null
};
const $=s=>document.querySelector(s), app=$('#app'), modal=$('#modal'), form=$('#productForm');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=n=>'₱'+Number(n).toLocaleString();
const LOW=5;

const views={
dashboard(){
  const now=new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
  const time=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const ticks=[0,100,200,300,400,500,600,700,800,900,1000].map(t=>`<span>${t}</span>`).join('');
  const bars=state.sales.map((v,i)=>`<div class="bar" style="height:${Math.min(v,1050)/1050*100}%" title="${months[i]}: ${v}"><span>${months[i]}</span></div>`).join('');
  const low=state.products.filter(p=>p.qty<=LOW);
  const alerts=['Accessory','Food','Clothing','Pet supplies','Hygiene'].map(c=>{
    const items=low.filter(p=>p.category===c);
    return `<details><summary>${c}</summary><ul>${items.length?items.map(p=>`<li>${esc(p.name)}: ${p.qty} left</li>`).join(''):'<li style="color:#555">No low stock</li>'}</ul></details>`}).join('');
  return `<div class="card welcome"><span class="wave">👋</span><div><h1>Welcome back, Bea!</h1><p>${now}<br>${time}</p></div></div>
  <div class="grid2"><div class="card"><h2>Monthly sales</h2><div class="chart"><div class="yaxis">${ticks}</div><div class="bars">${bars}</div></div></div>
  <div class="card alerts"><h2>Low stock alerts</h2>${alerts}</div></div>
  <div class="grid3"><div class="card"><h2>Recent activity</h2><table><tr><th>Action</th><th>By</th><th>DateTime</th></tr>
  ${state.activity.map(a=>`<tr><td>${a[0]}</td><td>${a[1]}</td><td>${a[2]}</td></tr>`).join('')}</table></div>
  <div class="card"><h2>Top products</h2><table>${state.top.map((t,i)=>`<tr><td>${i+1}</td><td>${t[0]}</td><td style="text-align:right">${t[1]}</td></tr>`).join('')}</table></div></div>`;
},
stock(){
  const q=state.query.toLowerCase();
  const list=state.products.map((p,i)=>({...p,i})).filter(p=>(!q||(p.name+p.sku).toLowerCase().includes(q))&&(!state.filter||p.category===state.filter));
  const filter=`<div class="filterrow"><button class="filterbtn" id="filterBtn">☰ Filter</button>${state.showFilter?`<select id="filterSel"><option value="">All categories</option>${state.categories.map(c=>`<option ${c===state.filter?'selected':''}>${esc(c)}</option>`).join('')}</select>`:''}</div>`;
  const bar=`<div class="toolbar"><div class="search"><i>🔍</i><input id="search" placeholder="Search products" aria-label="Search products" value="${esc(state.query)}"></div><div class="spacer"></div>
  <div class="seg"><button data-mode="grid" class="${state.view=='grid'?'on':''}">▦ Grid</button><button data-mode="list" class="${state.view=='list'?'on':''}">☰ List</button></div><button class="addbtn" id="addBtn">＋ Add</button></div>${filter}`;
  if(!list.length)return bar+'<div class="card empty">No products found. Try another search or add a product.</div>';
  if(state.view=='grid')return bar+`<div class="products">${list.map(p=>`<article class="pcard"><div class="pimg"><b>⋮</b></div><div class="pbody"><div class="ptitle"><span>${esc(p.name)}</span><em>PHP ${p.price}</em></div><div class="pcat">${esc(p.category)}</div><p class="pdesc">${esc(p.desc)}</p>
  <div class="pfoot"><span class="st ${p.qty>0?'ok':'out'}">${p.qty>0?'In stock':'Out of stock'}</span><button class="btn" data-edit="${p.i}">Edit</button><button class="btn" data-view="${p.i}">View</button></div></div></article>`).join('')}</div>`;
  return bar+`<div class="card tablecard"><table><tr>${['SKU','Product name','Description','Category','Manufacturer','Cost','Price','Quantity','Location','Actions'].map(h=>`<th>${h} ${h=='Actions'?'':'<small style="color:var(--blue2)">▼</small>'}</th>`).join('')}</tr>
  ${list.map(p=>`<tr><td>${esc(p.sku)}</td><td>${esc(p.name)}</td><td>${esc(p.desc.slice(0,14))}…</td><td>${esc(p.category)}</td><td>${esc(p.manufacturer)}</td><td>${fmt(p.cost)}</td><td>${fmt(p.price)}</td><td>${p.qty}</td><td>${esc(p.location)}</td><td><button class="icon" data-edit="${p.i}" aria-label="Edit ${esc(p.name)}">✎</button></td></tr>`).join('')}</table></div>`;
},
report(){
  const total=state.report.reduce((s,r)=>s+r[2]*r[3],0);
  return `<div class="card report"><div class="rhead"><span>Sales Summary</span><span>${new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</span></div>
  <div class="rrows">${state.report.map(r=>`<div class="rrow"><span>${r[0]}</span><span>${r[1]}</span><span>PHP ${r[2]}</span><span>X${r[3]}</span></div>`).join('')}</div>
  <div class="rtotal"><span>TOTAL</span><hr><span>PHP ${total.toLocaleString()}</span></div></div>`;
},
attributes(){
  const col=(key,title)=>`<section class="card attrcard"><h2>${title}</h2><ul>${state[key].map((v,i)=>`<li>${esc(v)}<button data-del="${key}:${i}" aria-label="Remove ${esc(v)}">✕</button></li>`).join('')}</ul><button class="plus" data-add="${key}" aria-label="Add to ${title}">+</button></section>`;
  return `<div class="attr">${col('categories','Categories')}${col('manufacturers','Manufacturers')}${col('locations','Locations')}</div>`;
}};

function render(){
  const v=location.hash.slice(1)||'dashboard';
  const name=views[v]?v:'dashboard';
  document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('active',a.dataset.view===name));
  const keep=document.activeElement&&document.activeElement.id==='search';
  app.innerHTML=views[name]();
  if(keep){const s=$('#search');s.focus();s.setSelectionRange(s.value.length,s.value.length)}
}
function fillSelect(n,arr,val){form[n].innerHTML=arr.map(o=>`<option ${o===val?'selected':''}>${esc(o)}</option>`).join('')}
function openForm(i){
  state.editing=i;const p=i==null?{}:state.products[i];
  $('#modalTitle').textContent=i==null?'Add product':'Edit product';
  ['sku','name','desc','cost','price','qty'].forEach(k=>form[k].value=p[k]??'');
  fillSelect('category',state.categories,p.category);fillSelect('manufacturer',state.manufacturers,p.manufacturer);fillSelect('location',state.locations,p.location);
  modal.showModal();
}
form.addEventListener('submit',e=>{
  const d=Object.fromEntries(new FormData(form));
  ['cost','price','qty'].forEach(k=>d[k]=+d[k]);
  const edit=state.editing!=null;
  if(edit)state.products[state.editing]=d;else state.products.push(d);
  state.activity.unshift([edit?'Stock updated':'Product added','Bea_admin',new Date().toLocaleString('en-US')]);
  render();
});
$('#cancelBtn').onclick=()=>modal.close();

app.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  if(t.id==='addBtn')openForm(null);
  else if(t.id==='filterBtn'){state.showFilter=!state.showFilter;render()}
  else if(t.dataset.mode){state.view=t.dataset.mode;render()}
  else if(t.dataset.edit!=null)openForm(+t.dataset.edit);
  else if(t.dataset.view!=null){const p=state.products[+t.dataset.view];alert(`${p.name} (${p.sku})\n${p.desc}\nCategory: ${p.category}\nManufacturer: ${p.manufacturer}\nCost: ${fmt(p.cost)}  Price: ${fmt(p.price)}\nQuantity: ${p.qty} at ${p.location}`)}
  else if(t.dataset.del){const[k,i]=t.dataset.del.split(':');state[k].splice(+i,1);render()}
  else if(t.dataset.add){const v=prompt('Add new item:');if(v&&v.trim()){state[t.dataset.add].push(v.trim());render()}}
});
app.addEventListener('input',e=>{if(e.target.id==='search'){state.query=e.target.value;render()}});
app.addEventListener('change',e=>{if(e.target.id==='filterSel'){state.filter=e.target.value;render()}});
window.addEventListener('hashchange',render);
const AUTH={email:'ruzteedog@gmail.com',pass:'admin123'};
const isIn=()=>{try{return sessionStorage.getItem('ims_auth')==='1'}catch(e){return false}};
const setIn=v=>{try{v?sessionStorage.setItem('ims_auth','1'):sessionStorage.removeItem('ims_auth')}catch(e){}};
function gate(){const on=isIn();document.body.classList.toggle('locked',!on);if(on)render();else $('#email').focus()}
$('#loginForm').addEventListener('submit',e=>{
  e.preventDefault();
  const em=$('#email').value.trim().toLowerCase(),pw=$('#password').value,err=$('#loginError');
  if(!em||!pw){err.textContent='Enter your email and password.';return}
  if(em===AUTH.email&&pw===AUTH.pass){err.textContent='';setIn(true);location.hash='dashboard';gate()}
  else err.textContent='Incorrect email or password. Check your details and try again.';
});
$('#togglePw').onclick=e=>{const p=$('#password'),s=p.type==='password';p.type=s?'text':'password';e.target.textContent=s?'Hide':'Show'};
$('#logout').onclick=()=>{setIn(false);$('#loginForm').reset();$('#loginError').textContent='';gate()};
gate();
