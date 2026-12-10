const $ = id => document.getElementById(id);
const today = new Date().toISOString().slice(0,10);
let categories = ['Paper Products','Writing Supplies','Filing & Organization','Desk Accessories','Cleaning & Pantry'];
let items = [
 {id:1,code:'PAP-001',name:'A4 Bond Paper',category:'Paper Products',unit:'Ream',qty:42,reorder:15,location:'Supply Room - Shelf A'},
 {id:2,code:'PAP-002',name:'Legal Size Bond Paper',category:'Paper Products',unit:'Ream',qty:8,reorder:10,location:'Supply Room - Shelf A'},
 {id:3,code:'WRT-001',name:'Ballpen - Blue',category:'Writing Supplies',unit:'Box',qty:18,reorder:5,location:'Supply Room - Shelf B'},
 {id:4,code:'WRT-002',name:'Permanent Marker',category:'Writing Supplies',unit:'Piece',qty:4,reorder:8,location:'Supply Room - Shelf B'},
 {id:5,code:'FIL-001',name:'Expanding Folder',category:'Filing & Organization',unit:'Piece',qty:25,reorder:10,location:'Cabinet 2'},
 {id:6,code:'DSK-001',name:'Stapler - Standard',category:'Desk Accessories',unit:'Piece',qty:12,reorder:4,location:'Cabinet 3'},
 {id:7,code:'PAN-001',name:'Hand Soap Refill',category:'Cleaning & Pantry',unit:'Bottle',qty:0,reorder:6,location:'Utility Cabinet'}
];
let transactions = [
 {id:1004,date:today,itemId:1,type:'IN',qty:20,person:'ABC Office Mart',remarks:'Monthly supply delivery'},
 {id:1003,date:today, itemId:4,type:'OUT',qty:2,person:'Admin Department',remarks:'Issued for daily office use'},
 {id:1002,date:'2026-12-08',itemId:2,type:'OUT',qty:5,person:'Accounting Department',remarks:'Department request'},
 {id:1001,date:'2026-12-07',itemId:3,type:'IN',qty:10,person:'City Supplies Co.',remarks:'Purchase order delivery'}
];
let nextItemId=8, nextTxId=1005;
const itemModal=()=>bootstrap.Modal.getOrCreateInstance($('itemModal'));
const stockModal=()=>bootstrap.Modal.getOrCreateInstance($('stockModal'));
function toast(msg){$('toastMessage').textContent=msg;bootstrap.Toast.getOrCreateInstance($('appToast')).show()}
function itemById(id){return items.find(i=>i.id===Number(id))}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function status(i){if(i.qty===0)return ['Out of stock','danger'];if(i.qty<=i.reorder)return ['Low stock','warning'];return ['Available','success']}
function badge(i){let [s,c]=status(i);return `<span class="badge badge-soft-${c}">${s}</span>`}
function showPage(name){document.querySelectorAll('.page').forEach(p=>p.classList.add('d-none'));$(name+'Page').classList.remove('d-none');document.querySelectorAll('.sidebar .nav-link').forEach(a=>a.classList.toggle('active',a.dataset.page===name));$('pageTitle').textContent={dashboard:'Dashboard',inventory:'Inventory',transactions:'Stock In / Out',categories:'Categories'}[name];renderAll()}
document.querySelectorAll('.sidebar .nav-link').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();showPage(a.dataset.page)}));
document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.goto)));
$('loginForm').addEventListener('submit',e=>{e.preventDefault();if($('username').value==='admin'&&$('password').value==='admin123'){$('loginScreen').classList.add('d-none');$('app').classList.remove('d-none');$('todayLabel').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'});renderAll()}else $('loginError').classList.remove('d-none')});
$('logoutBtn').addEventListener('click',()=>{$('app').classList.add('d-none');$('loginScreen').classList.remove('d-none')});
function renderAll(){renderDashboard();renderInventory();renderTransactions();renderCategories();fillItemSelects()}
function renderDashboard(){
 $('statItems').textContent=items.length;$('statUnits').textContent=items.reduce((a,i)=>a+i.qty,0);$('statLow').textContent=items.filter(i=>i.qty<=i.reorder).length;$('statTx').textContent=transactions.filter(t=>t.date===today).length;
 $('recentTransactions').innerHTML=transactions.slice().sort((a,b)=>b.id-a.id).slice(0,5).map(t=>{let i=itemById(t.itemId);return `<tr><td><span class="item-primary">${esc(i?.name||'Deleted item')}</span><div class="item-sub">${esc(i?.code||'')}</div></td><td><span class="badge ${t.type==='IN'?'badge-soft-success':'badge-soft-warning'}">${t.type==='IN'?'Stock in':'Stock out'}</span></td><td class="fw-bold">${t.type==='IN'?'+':'−'}${t.qty}</td><td>${t.date}</td></tr>`}).join('')||'<tr><td colspan="4" class="empty-state">No movements recorded.</td></tr>';
 let low=items.filter(i=>i.qty<=i.reorder);$('lowBadge').textContent=low.length+' alerts';$('lowStockList').innerHTML=low.map(i=>`<div class="low-item"><div><b>${esc(i.name)}</b><small>${esc(i.code)} · Reorder at ${i.reorder}</small></div><span class="low-qty">${i.qty} ${esc(i.unit)}</span></div>`).join('')||'<div class="empty-state">All items are sufficiently stocked.</div>';
}
function renderInventory(){
 let q=($('inventorySearch')?.value||'').toLowerCase(),cat=$('categoryFilter')?.value||'',f=$('stockFilter')?.value||'';
 let list=items.filter(i=>(i.name.toLowerCase().includes(q)||i.code.toLowerCase().includes(q))&&(!cat||i.category===cat)&&(!f||(f==='low'&&i.qty>0&&i.qty<=i.reorder)||(f==='available'&&i.qty>i.reorder)||(f==='out'&&i.qty===0)));
 $('inventoryTable').innerHTML=list.map(i=>`<tr><td class="fw-bold">${esc(i.code)}</td><td><div class="item-primary">${esc(i.name)}</div><div class="item-sub">${esc(i.location||'No location')}</div></td><td>${esc(i.category)}</td><td>${esc(i.unit)}</td><td class="fw-bold">${i.qty}</td><td>${i.reorder}</td><td>${badge(i)}</td><td><button class="action-btn" title="Edit" onclick="editItem(${i.id})"><i class="bi bi-pencil"></i></button><button class="action-btn" title="Record movement" onclick="quickMovement(${i.id})"><i class="bi bi-arrow-left-right"></i></button></td></tr>`).join('')||'<tr><td colspan="8" class="empty-state">No inventory items match your filters.</td></tr>';
 $('inventoryCount').textContent=`Showing ${list.length} of ${items.length} item types`;
}
function renderTransactions(){
 let q=($('txSearch')?.value||'').toLowerCase(),type=$('txTypeFilter')?.value||'';
 let list=transactions.slice().sort((a,b)=>b.id-a.id).filter(t=>{let i=itemById(t.itemId);return (!type||t.type===type)&&(`${i?.name} ${i?.code} ${t.person} ${t.id} ${t.remarks}`.toLowerCase().includes(q))});
 $('transactionTable').innerHTML=list.map(t=>{let i=itemById(t.itemId);return `<tr><td class="fw-bold">TX-${t.id}</td><td>${t.date}</td><td><div class="item-primary">${esc(i?.name||'Deleted item')}</div><div class="item-sub">${esc(i?.code||'')}</div></td><td><span class="badge ${t.type==='IN'?'badge-soft-success':'badge-soft-warning'}">${t.type==='IN'?'Stock in':'Stock out'}</span></td><td class="fw-bold">${t.type==='IN'?'+':'−'}${t.qty} ${esc(i?.unit||'')}</td><td>${esc(t.person||'—')}</td><td>${esc(t.remarks||'—')}</td></tr>`}).join('')||'<tr><td colspan="7" class="empty-state">No transactions found.</td></tr>';
 $('txCount').textContent=`${list.length} transaction record(s)`;
}
function renderCategories(){
 $('categoryCards').innerHTML=categories.map((c,n)=>`<div class="col-sm-6 col-xl-4"><div class="category-card"><div class="cat-icon"><i class="bi bi-${['file-earmark','pen','folder2','paperclip','cup-hot'][n%5]}"></i></div><h6>${esc(c)}</h6><p>${items.filter(i=>i.category===c).length} inventory item(s)</p></div></div>`).join('');
 let opts=categories.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');
 $('categoryFilter').innerHTML='<option value="">All categories</option>'+opts;$('itemCategory').innerHTML=opts;
}
function fillItemSelects(){let old=$('movementItem').value;$('movementItem').innerHTML=items.map(i=>`<option value="${i.id}">${esc(i.code)} — ${esc(i.name)} (${i.qty} ${esc(i.unit)} available)</option>`).join('');if(itemById(old))$('movementItem').value=old;updateAvailable()}
function updateAvailable(){let i=itemById($('movementItem').value);$('availableStock').textContent=i?`Current available stock: ${i.qty} ${i.unit}`:''}
$('movementItem').addEventListener('change',updateAvailable);
$('movementType').addEventListener('change',()=>{$('personLabel').textContent=$('movementType').value==='IN'?'Received from / Supplier':'Issued to / Department';$('movementPerson').placeholder=$('movementType').value==='IN'?'Supplier or source':'Employee or department'});
document.querySelectorAll('[data-bs-target="#stockModal"]').forEach(b=>b.addEventListener('click',()=>{$('movementType').value=b.dataset.mode||'IN';$('movementDate').value=today;$('movementPerson').value='';$('movementRemarks').value='';$('movementQty').value='';$('movementType').dispatchEvent(new Event('change'))}));
$('stockForm').addEventListener('submit',e=>{e.preventDefault();let i=itemById($('movementItem').value),qty=Number($('movementQty').value),type=$('movementType').value;if(!i||qty<1)return;if(type==='OUT'&&qty>i.qty){alert(`Not enough stock. Only ${i.qty} ${i.unit} available.`);return}i.qty+=type==='IN'?qty:-qty;transactions.push({id:nextTxId++,date:$('movementDate').value,itemId:i.id,type,qty,person:$('movementPerson').value,remarks:$('movementRemarks').value});bootstrap.Modal.getInstance($('stockModal')).hide();renderAll();toast(`Stock ${type==='IN'?'received':'issued'} successfully.`)});
$('itemForm').addEventListener('submit',e=>{e.preventDefault();let id=Number($('editItemId').value),data={code:$('itemCode').value.trim(),name:$('itemName').value.trim(),category:$('itemCategory').value,unit:$('itemUnit').value,reorder:Number($('itemReorder').value),location:$('itemLocation').value.trim()};if(items.some(i=>i.code.toLowerCase()===data.code.toLowerCase()&&i.id!==id)){alert('Item code already exists. Please use a unique code.');return}if(id){let i=itemById(id);Object.assign(i,data)}else{items.push({id:nextItemId++,...data,qty:Number($('itemQty').value)})}bootstrap.Modal.getInstance($('itemModal')).hide();renderAll();toast(id?'Item details updated.':'New item added.')});
function editItem(id){let i=itemById(id);if(!i)return;$('editItemId').value=id;$('itemCode').value=i.code;$('itemName').value=i.name;$('itemCategory').value=i.category;$('itemUnit').value=i.unit;$('itemQty').value=i.qty;$('itemQty').disabled=true;$('itemReorder').value=i.reorder;$('itemLocation').value=i.location;document.querySelector('#itemModal .modal-title').textContent='Edit inventory item';itemModal().show()}
function quickMovement(id){fillItemSelects();$('movementItem').value=id;$('movementType').value='OUT';$('movementDate').value=today;$('movementType').dispatchEvent(new Event('change'));updateAvailable();stockModal().show()}
$('itemModal').addEventListener('hidden.bs.modal',()=>{$('itemForm').reset();$('editItemId').value='';$('itemQty').disabled=false;$('itemQty').value=0;document.querySelector('#itemModal .modal-title').textContent='Add inventory item'});
$('categoryForm').addEventListener('submit',e=>{e.preventDefault();let c=$('newCategory').value.trim();if(categories.some(x=>x.toLowerCase()===c.toLowerCase())){alert('That category already exists.');return}categories.push(c);bootstrap.Modal.getInstance($('categoryModal')).hide();$('categoryForm').reset();renderAll();toast('Category added.')});
$('inventorySearch').addEventListener('input',renderInventory);$('categoryFilter').addEventListener('change',renderInventory);$('stockFilter').addEventListener('change',renderInventory);$('txSearch').addEventListener('input',renderTransactions);$('txTypeFilter').addEventListener('change',renderTransactions);
