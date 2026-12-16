const $=s=>document.querySelector(s), today=()=>new Date().toISOString().slice(0,10);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const seed={users:[
 {name:'Admin',email:'admin@assethub.com',password:'admin123',role:'Admin'},
 {name:'Lokesh',email:'lokesh@gmail.com',password:'lokesh123',role:'Employee',department:'IT',phone:'+91 9876543210'}],
 assets:[['AST-1001','Dell Latitude 5420','Laptop','Assigned','lokesh@gmail.com'],['AST-1002','HP Monitor','Monitor','Assigned','lokesh@gmail.com'],['AST-1003','Logitech Keyboard','Keyboard','Repair','lokesh@gmail.com'],['AST-1004','Wireless Mouse','Mouse','Available','']].map(([id,name,category,status,owner])=>({id,name,category,status,owner})),
 requests:[],returns:[],issues:[]};
let db=JSON.parse(localStorage.getItem('assethub')||'null')||seed, me=db.users.find(u=>u.email===localStorage.getItem('assethubUser')), mode='login';
const save=()=>{try{localStorage.setItem('assethub',JSON.stringify(db))}catch{alert('Browser storage is full. Use a smaller photo.')}};
const isAdmin=()=>me.role==='Admin', mine=list=>isAdmin()?list:list.filter(x=>x.owner===me.email);
const asset=id=>db.assets.find(a=>a.id===id)||{};
const tag=s=>`<span class="tag ${esc(s).split(' ')[0]}">${esc(s)}</span>`;
const avatar=()=>me.photo?`<img class="av" src="${me.photo}" alt="">`:`<div class="av">${esc(me.name[0])}</div>`;
const table=(heads,rows)=>rows.length?`<table><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`:'<p>Nothing here yet.</p>';
const card=(t,body)=>`<section class="card"><h2>${t}</h2>${body}</section>`;
const field=(label,name,type='text',value='',req='required')=>`<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${req}></label>`;
const select=(label,name,opts)=>`<label>${label}<select name="${name}" required>${opts.map(o=>{const[v,t]=[].concat(o);return`<option value="${esc(v)}">${esc(t??v)}</option>`}).join('')}</select></label>`;
const form=(id,body,btn)=>`<form id="${id}">${body}<button>${btn}</button></form>`;
const cats=['Laptop','Monitor','Keyboard','Mouse','Printer'];
const actions=(kind,x)=>isAdmin()&&['Pending','Open'].includes(x.status)?(kind==='issues'?`<button data-act="issues|${x.id}|Resolved">Resolve</button>`:`<button data-act="${kind}|${x.id}|Approved">Approve</button> <button class="alt" data-act="${kind}|${x.id}|Rejected">Reject</button>`):'';
const history=(kind,title)=>card(title,table(['ID','Employee','Details','Date','Status',''],mine(db[kind]).map(x=>[x.id,esc(x.owner),esc(x.details),x.date,tag(x.status),actions(kind,x)])));
const myAssetOptions=()=>mine(db.assets).filter(a=>a.status==='Assigned').map(a=>[a.id,`${a.id}, ${a.name}`]);
const assetTable=()=>table(['Asset ID','Name','Category','Assigned to','Status'],mine(db.assets).map(a=>[a.id,esc(a.name),a.category,esc(a.owner)||'Nobody',tag(a.status)]));

const pages={
 dashboard:['Dashboard',()=>{const a=mine(db.assets),n=(k,s)=>mine(db[k]).filter(x=>x.status===s).length;
  return`<div class="grid">${[[isAdmin()?'Total assets':'My assets',a.length],['Pending requests',n('requests','Pending')],['Pending returns',n('returns','Pending')],['Open issues',n('issues','Open')]].map(([t,v])=>`<div class="card">${t}<div class="num">${v}</div></div>`).join('')}</div>`+history('requests','Asset requests')+card(isAdmin()?'All assets':'My assigned assets',assetTable())}],
 assets:['Assets',()=>(isAdmin()?card('Add an asset',form('addAsset',field('Asset name','name')+select('Category','category',cats),'Add asset')):'')+card(isAdmin()?'All assets':'My assets','<input id="search" placeholder="Search by name, ID or category" aria-label="Search assets">'+assetTable())],
 requests:['Asset requests',()=>(isAdmin()?'':card('Request an asset',form('requests',select('Category','category',cats)+select('Priority','priority',['Medium','High','Low'])+field('Needed by','needed','date')+field('Reason','reason'),'Submit request')))+history('requests','Request history')],
 returns:['Returns',()=>(isAdmin()?'':card('Return an asset',form('returns',select('Asset','assetId',myAssetOptions())+select('Condition','condition',['Good','Excellent','Minor damage','Needs repair'])+field('Comments','comments','text','',''),'Request return')))+history('returns','Return history')],
 issues:['Issues',()=>(isAdmin()?'':card('Report an issue',form('issues',select('Asset','assetId',myAssetOptions())+select('Type','type',['Hardware','Software','Network','Battery','Display'])+field('Description','description'),'Submit report')))+history('issues','Reported issues')],
 profile:['My profile',()=>card('Personal details',form('profile',field('Full name','name','text',me.name)+field('Phone','phone','tel',me.phone,'')+field('Department','department','text',me.department,'')+'<label>Photo<input type="file" id="photo" accept="image/*"></label>','Save changes'))+card('Change password',form('password',field('Current password','current','password')+field('New password (6 or more characters)','next','password','','required minlength="6"'),'Update password'))]
};

function render(){
 if(!me){const reg=mode==='register';
  $('#root').innerHTML=`<div class="auth"><div class="hero"><h1>Every asset,<br>accounted for.</h1><p>Track, assign and maintain your office equipment.</p></div><div class="box"><h2>${reg?'Create account':'Welcome back'}</h2>${form(mode,(reg?field('Full name','name'):'')+field('Email','email','email')+field('Password','password','password','',reg?'required minlength="6"':'required'),reg?'Create account':'Log in')}<button class="alt" data-mode="${reg?'login':'register'}">${reg?'I already have an account':'Create an account'}</button></div></div>`;return}
 const key=pages[location.hash.slice(1)]?location.hash.slice(1):'dashboard';
 $('#root').innerHTML=`<div class="app"><aside><div class="logo">AssetHub</div>${Object.entries(pages).map(([k,[t]])=>`<a href="#${k}" class="${k===key?'on':''}">${t}</a>`).join('')}<a href="#" data-out>Log out</a></aside><main><header><div><h1>${pages[key][0]}</h1><p>${esc(me.name)}, ${me.role}</p></div>${avatar()}</header>${pages[key][1]()}</main></div>`;
}
const login=u=>{me=u;localStorage.setItem('assethubUser',u.email);location.hash='dashboard';render()};

document.addEventListener('submit',e=>{e.preventDefault();const f=e.target.id,d=Object.fromEntries(new FormData(e.target));
 if(d.email)d.email=d.email.trim().toLowerCase();
 if(f==='login'){const u=db.users.find(u=>u.email===d.email&&u.password===d.password);return u?login(u):alert('Email or password is wrong.')}
 if(f==='register'){if(db.users.some(u=>u.email===d.email))return alert('This email is already registered. Log in instead.');const u={...d,role:'Employee'};db.users.push(u);save();return login(u)}
 if(f==='profile')Object.assign(me,d);
 else if(f==='password'){if(d.current!==me.password)return alert('Current password is wrong.');me.password=d.next;alert('Password updated.')}
 else if(f==='addAsset')db.assets.push({...d,id:'AST-'+(1001+db.assets.length),status:'Available',owner:''});
 else{const a=asset(d.assetId);
  const details=f==='requests'?`${d.category}, ${d.priority} priority, needed ${d.needed}: ${d.reason}`:f==='returns'?`${a.name}, ${d.condition}. ${d.comments}`:`${a.name}, ${d.type}: ${d.description}`;
  db[f].unshift({...d,details,id:f.slice(0,3).toUpperCase()+'-'+(db[f].length+1),owner:me.email,date:today(),status:f==='issues'?'Open':'Pending'});
  if(f==='returns')a.status='Return pending';if(f==='issues')a.status='Repair'}
 save();render()});

document.addEventListener('click',e=>{const t=e.target.closest('[data-act],[data-mode],[data-out]');if(!t)return;
 if(t.dataset.mode){mode=t.dataset.mode;return render()}
 if('out' in t.dataset){e.preventDefault();me=null;mode='login';localStorage.removeItem('assethubUser');return render()}
 const[kind,id,status]=t.dataset.act.split('|'),x=db[kind].find(i=>i.id===id);
 if(kind==='requests'&&status==='Approved'){const a=db.assets.find(a=>a.category===x.category&&a.status==='Available');if(!a)return alert(`No ${x.category} is available. Add one on the Assets page first.`);Object.assign(a,{status:'Assigned',owner:x.owner})}
 if(kind==='returns')Object.assign(asset(x.assetId),status==='Approved'?{status:'Available',owner:''}:{status:'Assigned'});
 if(kind==='issues')asset(x.assetId).status='Assigned';
 x.status=status;save();render()});

document.addEventListener('input',e=>{if(e.target.id!=='search')return;const q=e.target.value.toLowerCase();document.querySelectorAll('tr+tr').forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(q))});
document.addEventListener('change',e=>{if(e.target.id!=='photo'||!e.target.files[0])return;const r=new FileReader();r.onload=()=>{me.photo=r.result;save();render()};r.readAsDataURL(e.target.files[0])});
addEventListener('hashchange',render);render();
