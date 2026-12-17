import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './config.js';

const app = document.getElementById('app');
const modalRoot = document.getElementById('modal-root');
const toastRoot = document.getElementById('toast-root');
let db = null;
const S = {
  user:null,profile:null,org:null,visitors:[],visits:[],profiles:[],audit:[],
  page:'dashboard',search:'',status:'all',authTab:'login',checkInMode:'new',
  pendingOrg:'',pendingName:'',loading:false,routeVisit:null
};
const ROLES={admin:'Administrator',reception:'Resepshn',security:'Qo‘riqlash',viewer:'Kuzatuvchi'};
const nav=[['dashboard','layout-dashboard','Bosh sahifa'],['visits','calendar-check','Tashriflar'],['visitors','users','Mehmonlar'],['team','user-round-cog','Xodimlar'],['reports','chart-column','Hisobotlar'],['settings','settings','Sozlamalar']];
const glyph={
 'layout-dashboard':'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
 'calendar-check':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 6 2 2 4-4"/>',
 'users':'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm10 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
 'user-round-cog':'<circle cx="10" cy="7" r="4"/><path d="M2 21v-2a8 8 0 0 1 12-6.9M19 13v2m0 4v2m-4-4h2m4 0h2"/>',
 'chart-column':'<path d="M3 3v18h18M7 17v-5m6 5V7m6 10V4"/>',
 'settings':'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21h-4v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-2.8-2.8.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2v-4h1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 2.8-2.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V3h4v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 2.8 2.8-.1.1a1.7 1.7 0 0 0-.3 1.9A1.7 1.7 0 0 0 21 10h1v4h-1a1.7 1.7 0 0 0-1.6 1z"/>',
 'plus':'<path d="M12 5v14M5 12h14"/>', 'arrow-up-right':'<path d="M7 17 17 7M7 7h10v10"/>',
 'log-out':'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
 'search':'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 'check':'<path d="m5 12 4 4L19 6"/>','arrow-right':'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 'clock':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
 'activity':'<path d="M3 12h4l3-7 4 14 3-7h4"/>',
 'download':'<path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4"/>',
 'refresh-cw':'<path d="M20 11a8 8 0 0 0-14-5L4 8m0-5v5h5M4 13a8 8 0 0 0 14 5l2-2m0 5v-5h-5"/>',
 'qr-code':'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M6 6h1m10 0h1M6 17h1m7-3h3v3m4-3v3m-7 4h3m4 0v-1m-4-3v4"/>',
 'shield-check':'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
 'building-2':'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h1m6 0h1M8 10h1m6 0h1M8 14h1m6 0h1"/>',
 'menu':'<path d="M4 6h16M4 12h16M4 18h16"/>',
 'x':'<path d="M18 6 6 18M6 6l12 12"/>','copy':'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
 'id-card':'<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16c1-2 5-2 6 0m4-6h4m-4 4h4"/>',
 'calendar-days':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18M8 14h2m4 0h2m-8 4h2"/>',
 'user-plus':'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm10-3v6m-3-3h6"/>',
 'sparkles':'<path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3Zm7 13 .5 2 2 .5-2 .5-.5 2-.5-2-2-.5 2-.5.5-2ZM4 15l.7 2.3L7 18l-2.3.7L4 21l-.7-2.3L1 18l2.3-.7L4 15Z"/>',
 'info':'<circle cx="12" cy="12" r="10"/><path d="M12 11v5M12 8h.01"/>',
 'chevron-right':'<path d="m9 18 6-6-6-6"/>','external-link':'<path d="M14 3h7v7M10 14 21 3M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6"/>'
};
function ic(name,size=20){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyph[name]||glyph.info}</svg>`}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function initials(v){return (v||'TP').split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase();}
const MONTHS=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
const WEEKDAYS=['yakshanba','dushanba','seshanba','chorshanba','payshanba','juma','shanba'];
const DAYS_SHORT=['Ya','Du','Se','Cho','Pa','Ju','Sha'];
function date(v){if(!v)return '—';const d=new Date(v);return `${String(d.getDate()).padStart(2,'0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;}
function dt(v){if(!v)return '—';const d=new Date(v);return `${date(v)}, ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;}
function isToday(v){return new Date(v).toDateString()===new Date().toDateString();}
function byId(id){return S.visitors.find(v=>v.id===id);}
function canCheck(){return ['admin','reception','security'].includes(S.profile?.role);}
function canEdit(){return ['admin','reception'].includes(S.profile?.role);}
function admin(){return S.profile?.role==='admin';}
function logo(){return `<div class="brand-icon">${ic('shield-check',23)}</div><span>Tashrif<span class="brand-highlight">Pro</span></span>`;}
function statCard(label,value,icon,tone,extra){return `<article class="metric-card"><div class="metric-top"><span>${esc(label)}</span><div class="metric-icon ${tone}">${ic(icon,22)}</div></div><div class="metric-value">${value}</div><div class="metric-caption">${extra}</div></article>`;}
function badge(status){return status==='in' ? '<span class="status status-in"><i></i>Bino ichida</span>':'<span class="status status-out"><i></i>Chiqib ketgan</span>';}
function btn(action,text,icon,style='primary',attrs=''){return `<button type="button" class="btn btn-${style}" data-action="${action}" ${attrs}>${icon?ic(icon,17):''}<span>${text}</span></button>`;}
function toast(msg,type='success'){
 const el=document.createElement('div'); el.className=`toast toast-${type}`;el.textContent=msg; toastRoot.append(el);
 window.setTimeout(()=>el.remove(),5000);
}
function setLoading(val){S.loading=val; document.querySelectorAll('button[type=submit]').forEach(b=>b.disabled=val);}
function errMsg(e){const x=String(e?.message||e||'Noma’lum xato'); if(x.includes('Invalid login credentials'))return 'Email yoki parol noto‘g‘ri.'; if(x.includes('Email not confirmed'))return 'Avval emailingizni tasdiqlang.'; if(x.includes('User already registered'))return 'Bu email bilan hisob mavjud.'; return x;}
function spinner(){return `<div class="boot"><div class="spinner"></div><p>Ma’lumotlar yuklanmoqda...</p></div>`;}
function configured(){return /^https:\/\//.test(SUPABASE_URL) && !SUPABASE_URL.includes('YOUR_') && SUPABASE_PUBLISHABLE_KEY && !SUPABASE_PUBLISHABLE_KEY.includes('YOUR_');}

async function boot(){
 try{
  if(!configured()) {renderConfig();return;}
  const mod=await import('https://esm.sh/@supabase/supabase-js@2');
  db=mod.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  const {data:{user},error}=await db.auth.getUser(); if(error && !/Auth session missing/.test(error.message))throw error;
  S.user=user; if(user) await loadAccount(); else renderAuth();
  db.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT'){S.user=null;S.profile=null;S.org=null;renderAuth();}});
 }catch(e){app.innerHTML=`<div class="center-page"><div class="error-card"><h2>Ulanishda xatolik</h2><p>${esc(errMsg(e))}</p>${btn('retry','Qayta urinish','refresh-cw')}</div></div>`;}
}
function renderConfig(){
 app.innerHTML=`<div class="center-page"><div class="setup-card"><div class="setup-logo">${logo()}</div><span class="eyebrow">ISHGA TUSHIRISH UCHUN SOZLASH</span><h1>TashrifPro tayyor.<br><span>Ma’lumotlar bazasini ulang.</span></h1><p>Bu namoyish maketi emas. Ilova Supabase bilan haqiqiy ishlaydi. Uni ishga tushirish uchun quyidagi 3 qadam kerak:</p><ol class="setup-list"><li><strong>Supabase</strong>’da yangi loyiha yarating.</li><li><strong>SQL Editor</strong>’da <code>schema.sql</code> faylini bir marta bajaring.</li><li><code>config.js</code> ichida <code>SUPABASE_URL</code> va <code>SUPABASE_PUBLISHABLE_KEY</code> qiymatlarini o‘zgartiring.</li></ol><p class="setup-foot">Secret/service_role kalitini hech qachon brauzer kodiga yozmang. Batafsil: <strong>README.md</strong>.</p><a class="btn btn-primary" href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer">Supabase’ni ochish ${ic('external-link',17)}</a></div></div>`;
}
async function loadAccount(){
 app.innerHTML=spinner();
 try{
  const {data:{user},error:ue}=await db.auth.getUser();if(ue||!user){S.user=null;renderAuth();return;}S.user=user;
  const {data:p,error:e}=await db.from('profiles').select('*').eq('id',user.id).maybeSingle();if(e)throw e;
  if(!p){S.profile=null;renderOnboard();return;}
  S.profile=p;await loadData();render();
  const hash=location.hash.match(/^#\/visit\/([0-9a-f-]{36})$/i);if(hash){location.hash='';showVisitDetail(hash[1]);}
 }catch(e){toast(errMsg(e),'error');app.innerHTML=`<div class="center-page"><div class="error-card"><h2>Ma’lumotlarni ochib bo‘lmadi</h2><p>${esc(errMsg(e))}</p>${btn('reload','Qayta yuklash','refresh-cw')}</div></div>`;}
}
async function loadData(){
 const queries=[
  db.from('organizations').select('*').eq('id',S.profile.org_id).single(),
  db.from('visitors').select('*').order('created_at',{ascending:false}).limit(2000),
  db.from('visits').select('*').order('checked_in_at',{ascending:false}).limit(2000),
  db.from('profiles').select('id,full_name,role,created_at').order('created_at',{ascending:true})
 ];
 if(admin())queries.push(db.from('audit_logs').select('action,actor_id,created_at,detail').order('created_at',{ascending:false}).limit(100));
 const out=await Promise.all(queries);out.forEach(x=>{if(x.error)throw x.error});
 S.org=out[0].data;S.visitors=out[1].data||[];S.visits=out[2].data||[];S.profiles=out[3].data||[];S.audit=out[4]?.data||[];
}
function renderAuth(){
 app.innerHTML=`<div class="auth-layout"><div class="auth-showcase"><div class="brand brand-on-dark">${logo()}</div><div class="auth-showcase-content"><span class="hero-pill">${ic('sparkles',15)} Aqlli tashrif boshqaruvi</span><h1>Har bir tashrif<br><span>nazorat ostida.</span></h1><p>Tashkilotingiz mehmonlarini yagona, qulay va xavfsiz tizim orqali boshqaring.</p><div class="showcase-widget"><div class="fake-avatars"><b>AA</b><b>BM</b><b>SH</b></div><div><strong>Markazlashgan nazorat</strong><small>Bir nechta qurilmada bir xil ma’lumot</small></div><span class="pulse-dot"></span></div></div><div class="auth-copyright">© 2026 TashrifPro · Tashriflarni boshqarish platformasi</div></div><div class="auth-main"><div class="auth-mobile-logo brand">${logo()}</div><div class="auth-panel"><div class="auth-eyebrow">XUSH KELIBSIZ</div><h2>${S.authTab==='login'?'Hisobingizga kiring':'Yangi hisob yarating'}</h2><p>${S.authTab==='login'?'Boshqaruv paneliga kirish uchun ma’lumotlarni kiriting.':'Tashkilotingizni bir necha qadamda tizimga ulang.'}</p><div class="tabs"><button class="${S.authTab==='login'?'active':''}" data-action="auth-tab" data-tab="login">Kirish</button><button class="${S.authTab==='signup'?'active':''}" data-action="auth-tab" data-tab="signup">Ro‘yxatdan o‘tish</button></div><form id="auth-form" class="form-stack">${S.authTab==='signup'?`<label>To‘liq ismingiz<input required name="full_name" autocomplete="name" maxlength="120" placeholder="Masalan, Aziz Karimov"></label><label>Tashkilot nomi<input required name="org_name" maxlength="120" placeholder="Masalan, IT Park Andijon"></label>`:''}<label>Email manzil<input required name="email" type="email" autocomplete="email" placeholder="you@example.com"></label><label>Parol<input required name="password" type="password" minlength="6" autocomplete="${S.authTab==='login'?'current-password':'new-password'}" placeholder="Kamida 6 ta belgi"></label><button class="btn btn-primary btn-block" type="submit">${S.authTab==='login'?'Tizimga kirish':'Hisob yaratish'} ${ic('arrow-right',18)}</button></form><div class="auth-note">${ic('shield-check',16)} Ma’lumotlaringiz faqat ruxsatli xodimlarga ko‘rinadi</div></div></div></div>`;
}
function renderOnboard(){
 app.innerHTML=`<div class="center-page onboard-bg"><div class="setup-card onboard-card"><div class="setup-logo">${logo()}</div><span class="eyebrow">XUSH KELIBSIZ</span><h1>Tashkilotingizni <span>ulang</span></h1><p>Hisobingiz yaratildi. Endi tashkilot oching yoki administrator bergan taklif kodi bilan mavjud tashkilotga qo‘shiling.</p><div class="tabs"><button class="active" data-action="onboard-tab" data-tab="create">Yangi tashkilot</button><button data-action="onboard-tab" data-tab="join">Taklif kodi bilan</button></div><form id="onboard-create" class="form-stack"><label>To‘liq ismingiz<input name="full_name" required minlength="2" maxlength="120" value="${esc(S.pendingName)}" placeholder="Ism va familiya"></label><label>Tashkilot nomi<input name="org_name" required minlength="3" maxlength="120" value="${esc(S.pendingOrg)}" placeholder="Tashkilot nomi"></label><button class="btn btn-primary btn-block" type="submit">Tashkilot yaratish ${ic('arrow-right',17)}</button></form><form id="onboard-join" class="form-stack hidden"><label>To‘liq ismingiz<input name="full_name" required minlength="2" maxlength="120" value="${esc(S.pendingName)}" placeholder="Ism va familiya"></label><label>Taklif kodi<input name="code" required maxlength="64" autocomplete="off" placeholder="Administrator bergan kod"></label><button class="btn btn-primary btn-block" type="submit">Jamoaga qo‘shilish ${ic('arrow-right',17)}</button></form><button class="btn btn-ghost" data-action="logout">${ic('log-out',16)} Hisobdan chiqish</button></div></div>`;
}
function layout(){
 const active=nav.find(n=>n[0]===S.page)||nav[0];
 return `<div class="app-shell"><aside class="sidebar"><div class="brand brand-sidebar">${logo()}</div><div class="org-chip"><div class="org-avatar">${esc(initials(S.org?.name))}</div><div class="org-name"><strong title="${esc(S.org?.name)}">${esc(S.org?.name)}</strong><span>Tashkilot kabineti</span></div>${ic('chevron-right',16)}</div><div class="sidebar-label">BOSHQARUV</div><nav class="sidenav">${nav.map(([page,icon,title])=>`<button type="button" class="nav-link ${page===S.page?'selected':''}" data-action="nav" data-page="${page}">${ic(icon,19)}<span>${title}</span>${page===S.page?'<i></i>':''}</button>`).join('')}</nav><div class="sidebar-bottom"><div class="help-tile">${ic('shield-check',23)}<strong>Himoyalangan tizim</strong><span>Har bir tashkilotning ma’lumotlari alohida saqlanadi.</span></div><button class="profile-nav" data-action="logout"><div class="user-avatar">${esc(initials(S.profile?.full_name))}</div><span><strong>${esc(S.profile?.full_name)}</strong><small>${esc(ROLES[S.profile?.role])}</small></span>${ic('log-out',18)}</button></div></aside><div class="workspace"><header class="topbar"><div class="crumb"><span>Platforma</span>${ic('chevron-right',15)}<strong>${esc(active[2])}</strong></div><div class="top-actions"><div class="online-indicator"><i></i> Tizim faol</div><button title="Yangilash" class="icon-btn" data-action="reload">${ic('refresh-cw',19)}</button><div class="top-avatar">${esc(initials(S.profile?.full_name))}</div></div></header><main class="content" id="page-content">${pageContent()}</main></div><nav class="bottom-nav">${nav.slice(0,5).map(([page,icon,title])=>`<button class="${page===S.page?'selected':''}" data-action="nav" data-page="${page}">${ic(icon,21)}<span>${title}</span></button>`).join('')}</nav></div>`;
}
function pageHeader(eyebrow,title,subtitle,actions=''){return `<div class="page-header"><div><div class="section-eyebrow">${eyebrow}</div><h1>${title}</h1><p>${subtitle}</p></div><div class="header-actions">${actions}</div></div>`;}
function pageContent(){switch(S.page){case 'visits':return pageVisits();case 'visitors':return pageVisitors();case 'team':return pageTeam();case 'reports':return pageReports();case 'settings':return pageSettings();default:return pageDashboard();}}
function render(){app.innerHTML=layout();}
function recentVisits(limit=6){return S.visits.slice(0,limit);}
function visitRow(v){const visitor=byId(v.visitor_id);return `<div class="data-record visit-record"><div class="record-person"><div class="person-avatar">${esc(initials(visitor?.full_name))}</div><div><strong>${esc(visitor?.full_name||'Noma’lum')}</strong><span>${esc(visitor?.company||visitor?.phone||'Mehmon')}</span></div></div><div class="record-detail"><span class="small-label">Qabul qiluvchi</span><strong>${esc(v.host_name)}</strong><span>${esc(v.purpose)}</span></div><div class="record-time"><span class="small-label">Kirish vaqti</span><strong>${dt(v.checked_in_at)}</strong></div><div class="record-status">${badge(v.status)}</div><div class="record-actions"><button class="mini-btn" data-action="visit-detail" data-id="${v.id}" title="Batafsil">${ic('arrow-up-right',18)}</button>${v.status==='in'&&canCheck()?`<button class="mini-btn mini-out" data-action="check-out" data-id="${v.id}" title="Chiqishni qayd etish">${ic('check',18)}</button>`:''}</div></div>`;}
function visitsList(data){return data.length?`<div class="record-list">${data.map(visitRow).join('')}</div>`:`<div class="empty-state"><div class="empty-icon">${ic('calendar-days',29)}</div><h3>Tashriflar topilmadi</h3><p>Birinchi mehmonni ro‘yxatdan o‘tkazing yoki filtrni o‘zgartiring.</p>${canCheck()?btn('new-checkin','Yangi tashrif','plus'):''}</div>`;}
function pageDashboard(){
 const today=S.visits.filter(v=>isToday(v.checked_in_at));const inside=S.visits.filter(v=>v.status==='in');const total= S.visitors.length;
 const hrs = `${date(new Date())}, ${WEEKDAYS[new Date().getDay()]}`;
 const lastSeven=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));return {date:d,short:DAYS_SHORT[d.getDay()],n:S.visits.filter(v=>new Date(v.checked_in_at).toDateString()===d.toDateString()).length};});
 const max=Math.max(...lastSeven.map(v=>v.n),1);
 return `${pageHeader('UMUMIY KO‘RINISH','Assalomu alaykum, '+esc(S.profile.full_name.split(' ')[0])+' 👋','Bugun '+esc(hrs)+' · Tashkilotingizdagi so‘nggi faollik',canCheck()?btn('new-checkin','Yangi tashrif','plus'):'')}
 <div class="metrics">${statCard('Bugungi tashriflar',today.length,'calendar-check','indigo','Bugun ro‘yxatdan o‘tganlar')}${statCard('Hozir bino ichida',inside.length,'users','mint','Faol tashriflar soni')}${statCard('Bugun chiqib ketgan',today.filter(v=>v.status==='out').length,'check','amber','Yakunlangan tashriflar')}${statCard('Mehmonlar bazasi',total,'id-card','violet','Ro‘yxatdagi mehmonlar')}</div>
 <div class="dashboard-grid"><section class="surface analytics"><div class="card-head"><div><h2>Haftalik faollik</h2><p>So‘nggi 7 kunlik tashriflar</p></div><span class="period-pill">7 kun</span></div><div class="chart">${lastSeven.map(x=>`<div class="bar-item"><span class="bar-number">${x.n}</span><div class="bar-track"><div class="bar-fill" style="height:${Math.max(7,x.n/max*100)}%"></div></div><span class="bar-label">${esc(x.short)}</span></div>`).join('')}</div></section><section class="surface shortcuts"><div class="card-head"><div><h2>Tezkor amallar</h2><p>Eng ko‘p ishlatiladigan bo‘limlar</p></div></div><div class="shortcut-list">${canCheck()?`<button data-action="new-checkin"><span class="shortcut-icon indigo">${ic('user-plus',21)}</span><span><strong>Mehmonni kiriting</strong><small>Yangi tashrif qayd etish</small></span>${ic('chevron-right',18)}</button>`:''}<button data-action="nav" data-page="visits"><span class="shortcut-icon mint">${ic('calendar-check',21)}</span><span><strong>Tashriflar jurnali</strong><small>Kirish-chiqish tarixini ko‘rish</small></span>${ic('chevron-right',18)}</button><button data-action="nav" data-page="reports"><span class="shortcut-icon violet">${ic('chart-column',21)}</span><span><strong>Hisobotlar</strong><small>Statistika va eksport</small></span>${ic('chevron-right',18)}</button></div></section></div>
 <section class="surface table-surface"><div class="card-head"><div><h2>So‘nggi tashriflar</h2><p>Oxirgi qayd etilgan mehmonlar</p></div><button class="text-btn" data-action="nav" data-page="visits">Barchasi ${ic('arrow-right',17)}</button></div>${visitsList(recentVisits())}</section>
 <p class="data-note">${ic('info',15)} Jadval so‘nggi 2000 ta tashrif va mehmon yozuvlari asosida ko‘rsatiladi. Kengaytirilgan hisobotda serverli sahifalash qo‘shiladi.</p>`;
}
function filteredVisits(){let a=S.visits;const q=S.search.trim().toLowerCase();if(q)a=a.filter(v=>[byId(v.visitor_id)?.full_name,byId(v.visitor_id)?.phone,v.purpose,v.host_name].some(x=>String(x||'').toLowerCase().includes(q)));if(S.status!=='all')a=a.filter(v=>v.status===S.status);return a;}
function pageVisits(){return `${pageHeader('KIRISH-CHIQISH NAZORATI','Tashriflar jurnali','Barcha tashriflarni bir joydan boshqaring.',canCheck()?btn('new-checkin','Yangi tashrif','plus'):'')}<section class="surface table-surface"><div class="card-head card-head-wrap"><div><h2>Tashriflar ro‘yxati</h2><p id="record-count">${filteredVisits().length} ta yozuv</p></div><div class="filters"><label class="search-field">${ic('search',18)}<input type="search" data-search placeholder="Mehmon, maqsad, xodim..." value="${esc(S.search)}" aria-label="Tashriflarni qidirish"></label><select id="status-filter" aria-label="Tashrif holati"><option value="all" ${S.status==='all'?'selected':''}>Barchasi</option><option value="in" ${S.status==='in'?'selected':''}>Bino ichida</option><option value="out" ${S.status==='out'?'selected':''}>Chiqib ketgan</option></select></div></div><div id="data-list">${visitsList(filteredVisits())}</div></section>`;}
function visitorsList(list){return list.length?`<div class="visitor-grid">${list.map(v=>{let n=S.visits.filter(x=>x.visitor_id===v.id);let active=n.find(x=>x.status==='in');return `<article class="visitor-card"><div class="visitor-head"><div class="person-avatar large">${esc(initials(v.full_name))}</div><div><strong>${esc(v.full_name)}</strong><span>${esc(v.company||'Tashrif buyuruvchi')}</span></div></div><div class="visitor-details"><div><span>Telefon</span><strong>${esc(v.phone||'Ko‘rsatilmagan')}</strong></div><div><span>Tashriflar</span><strong>${n.length} marta</strong></div></div><div class="visitor-foot">${active?badge('in'):`<small>${n[0]?date(n[0].checked_in_at):'Hali tashrif yo‘q'}</small>`}<div>${canEdit()?`<button class="mini-btn" title="Tahrirlash" data-action="edit-visitor" data-id="${v.id}">${ic('settings',17)}</button>`:''}${canCheck()&&!active?`<button class="mini-btn mini-out" title="Tashrif yaratish" data-action="checkin-existing" data-id="${v.id}">${ic('plus',18)}</button>`:''}</div></div></article>`}).join('')}</div>`:`<div class="empty-state"><div class="empty-icon">${ic('users',29)}</div><h3>Mehmonlar topilmadi</h3><p>Qidiruvni o‘zgartiring yoki yangi mehmon qo‘shing.</p></div>`;}
function pageVisitors(){const list=S.visitors.filter(v=>[v.full_name,v.phone,v.company].some(x=>String(x||'').toLowerCase().includes(S.search.toLowerCase())));return `${pageHeader('MEHMONLAR BAZASI','Mehmonlar','Ro‘yxatdan o‘tgan mehmonlarning kontaktlari.',canEdit()?btn('new-visitor','Mehmon qo‘shish','plus'):'')}<section class="surface table-surface"><div class="card-head card-head-wrap"><div><h2>Mehmonlar katalogi</h2><p id="record-count">${list.length} ta mehmon</p></div><label class="search-field">${ic('search',18)}<input data-search type="search" value="${esc(S.search)}" placeholder="Ism yoki telefon..." aria-label="Mehmonlarni qidirish"></label></div><div id="data-list">${visitorsList(list)}</div></section>`;}
function pageTeam(){return `${pageHeader('FOYDALANUVCHILAR','Xodimlar va rollar','Har bir xodimga vazifasiga mos kirish ruxsatini bering.',admin()?btn('invite','Xodimni taklif qilish','user-plus'):'')}<div class="permission-note">${ic('shield-check',21)}<div><strong>Ruxsatlar ma’lumotlar bazasi darajasida himoyalangan</strong><span>Admin — to‘liq boshqaruv, Resepshn — mehmonlar va tashriflar, Qo‘riqlash — kirish-chiqish, Kuzatuvchi — faqat ko‘rish.</span></div></div><section class="surface table-surface"><div class="card-head"><div><h2>Jamoa a’zolari</h2><p>${S.profiles.length} ta faol hisob</p></div></div><div class="team-list">${S.profiles.map(p=>`<div class="team-item"><div class="person-avatar">${esc(initials(p.full_name))}</div><div><strong>${esc(p.full_name)}</strong><span>Qo‘shilgan: ${date(p.created_at)}</span></div><span class="role-chip">${esc(ROLES[p.role])}</span></div>`).join('')}</div></section>${admin()?`<div class="tip-card">${ic('info',20)}<p>Taklif kodi 7 kun amal qiladi va faqat bir marta ishlatiladi. Yangi xodim koddan foydalanish uchun avval email bilan ro‘yxatdan o‘tishi kerak.</p></div>`:''}`;}
function pageReports(){const now=new Date(); const thisMonth=S.visits.filter(v=>{const d=new Date(v.checked_in_at);return d.getFullYear()===now.getFullYear()&&d.getMonth()===now.getMonth();});const completed=thisMonth.filter(v=>v.status==='out');const durations=completed.map(v=>(new Date(v.checked_out_at)-new Date(v.checked_in_at))/60000).filter(x=>x>=0);const avg=durations.length?Math.round(durations.reduce((a,b)=>a+b,0)/durations.length):0;const purposes=new Map();S.visits.forEach(v=>purposes.set(v.purpose,(purposes.get(v.purpose)||0)+1));return `${pageHeader('TAHLIL VA EKSPORT','Hisobotlar','Tashriflar statistikasi va ma’lumotlarni yuklab olish.',btn('export','CSV eksport','download'))}<div class="metrics reports-metrics">${statCard('Joriy oy tashriflari',thisMonth.length,'calendar-days','indigo','Shu oydagi kirishlar')}${statCard('Joriy oy yakunlangan',completed.length,'check','mint','Chiqish qayd etilgan')}${statCard('O‘rtacha tashrif',avg+' daq','clock','amber','Shu oy, yakunlangan tashriflar')}</div><div class="dashboard-grid"><section class="surface"><div class="card-head"><div><h2>Tashrif maqsadlari</h2><p>Eng ko‘p qayd etilgan sabablar</p></div></div>${[...purposes.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6).map(([label,count])=>`<div class="purpose-item"><div><span>${esc(label)}</span><strong>${count}</strong></div><div class="purpose-track"><div style="width:${100*count/Math.max(...purposes.values())}%"></div></div></div>`).join('')||'<p class="muted padded">Hozircha ma’lumot yo‘q.</p>'}</section><section class="surface"><div class="card-head"><div><h2>Ma’lumotlar eksporti</h2><p>Excel orqali ochiladigan CSV format</p></div></div><div class="export-panel"><div class="export-icon">${ic('download',30)}</div><h3>Tashriflar jurnalini yuklab oling</h3><p>Mehmonlar, kirish-chiqish va maqsadlar. Excel uchun UTF-8 CSV.</p>${btn('export','CSV yuklab olish','download')}</div></section></div><p class="data-note">${ic('info',15)} Bu versiyada ko‘rsatkichlar so‘nggi 2000 ta tashrif asosida hisoblanadi. Katta tashkilotlar uchun serverda hisoblash va sahifalash talab etiladi.</p>`;}
function pageSettings(){return `${pageHeader('TIZIM PARAMETRLARI','Sozlamalar','Tashkilot ma’lumotlari va hisob sozlamalari.')}<div class="settings-grid"><section class="surface settings-panel"><div class="card-head"><div><h2>Tashkilot profili</h2><p>Tizimda ko‘rinadigan nom</p></div></div><form id="org-form" class="form-stack"><label>Tashkilot nomi<input name="name" value="${esc(S.org.name)}" required minlength="3" maxlength="120" ${admin()?'':'disabled'}></label><label>Hisob ID<input readonly value="${esc(S.org.id)}"></label>${admin()?'<button class="btn btn-primary" type="submit">O‘zgarishlarni saqlash</button>':'<p class="muted">Bu bo‘limni faqat administrator o‘zgartira oladi.</p>'}</form></section><section class="surface settings-panel"><div class="card-head"><div><h2>Shaxsiy hisob</h2><p>Kirish va vakolat ma’lumotlari</p></div></div><div class="detail-lines"><div><span>Email</span><strong>${esc(S.user.email)}</strong></div><div><span>Ism-familiya</span><strong>${esc(S.profile.full_name)}</strong></div><div><span>Roli</span><strong>${esc(ROLES[S.profile.role])}</strong></div></div><button class="btn btn-quiet" data-action="logout">${ic('log-out',17)} Chiqish</button></section></div>`;}

function modal(title,subtitle,body,footer=''){
 modalRoot.innerHTML=`<div class="modal-backdrop" data-action="close-modal"><section class="modal-card" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header class="modal-header"><div><h2>${title}</h2><p>${subtitle}</p></div><button type="button" class="icon-btn" data-action="close-modal" aria-label="Yopish">${ic('x',21)}</button></header><div class="modal-body">${body}</div>${footer?`<div class="modal-footer">${footer}</div>`:''}</section></div>`;
 document.body.classList.add('modal-open');
 const first=modalRoot.querySelector('input:not([type=hidden]),select,button'); first?.focus();
}
function closeModal(){modalRoot.innerHTML='';document.body.classList.remove('modal-open');}
function newCheckIn(existingId=null, forcedMode=null){
 if(!canCheck())return; S.checkInMode=forcedMode||(existingId?'existing':'new');
 const activeIds=new Set(S.visits.filter(v=>v.status==='in').map(v=>v.visitor_id));
 const available=S.visitors.filter(v=>!activeIds.has(v.id));
 const tabs=`<div class="tabs modal-tabs"><button type="button" class="${S.checkInMode==='new'?'active':''}" data-action="checkin-tab" data-tab="new">Yangi mehmon</button><button type="button" class="${S.checkInMode==='existing'?'active':''}" data-action="checkin-tab" data-tab="existing">Bazadagi mehmon</button></div>`;
 const visitorFields=S.checkInMode==='new'?`<div class="two-col"><label>Mehmon F.I.Sh. *<input name="full_name" required minlength="2" maxlength="120" placeholder="Ism va familiya"></label><label>Telefon<input name="phone" maxlength="40" placeholder="+998 ..." autocomplete="tel"></label></div><label>Korxona / tashkilot<input name="company" maxlength="150" placeholder="Ixtiyoriy"></label>`:`<label>Bazadagi mehmon *<select required name="visitor_id"><option value="">Mehmonni tanlang</option>${available.map(v=>`<option value="${v.id}" ${v.id===existingId?'selected':''}>${esc(v.full_name)}${v.phone?' · '+esc(v.phone):''}</option>`).join('')}</select></label>${available.length?'':'<p class="muted">Hozircha faol tashrifga ega bo‘lmagan mehmon yo‘q. “Yangi mehmon”dan foydalaning.</p>'}`;
 modal('Tashrifni qayd etish','Mehmonning kirish ma’lumotlarini kiriting.',`<form id="checkin-form" class="form-stack">${tabs}${visitorFields}<div class="form-divider">TASHRIF MA’LUMOTLARI</div><div class="two-col"><label>Qabul qiluvchi xodim *<input name="host_name" required minlength="2" maxlength="120" placeholder="Masalan, Ali Valiyev"></label><label>Tashrif maqsadi *<input name="purpose" required minlength="2" maxlength="200" placeholder="Uchrashuv, suhbat..."></label></div><label>Qo‘shimcha izoh<textarea name="notes" maxlength="1000" rows="3" placeholder="Ixtiyoriy"></textarea></label><button type="submit" class="btn btn-primary btn-block">${ic('check',18)} Kirishni qayd etish</button></form>`);
}
function newVisitor(id=null){if(!canEdit())return;const v=id?byId(id):null;modal(v?'Mehmonni tahrirlash':'Yangi mehmon','Mehmon ma’lumotlarini kiriting.',`<form id="visitor-form" class="form-stack"><input type="hidden" name="id" value="${esc(v?.id||'')}"><label>Ism-familiya *<input name="full_name" value="${esc(v?.full_name||'')}" required minlength="2" maxlength="120" placeholder="Ism va familiya"></label><div class="two-col"><label>Telefon<input name="phone" value="${esc(v?.phone||'')}" maxlength="40" placeholder="+998 ..."></label><label>Korxona<input name="company" value="${esc(v?.company||'')}" maxlength="150" placeholder="Ixtiyoriy"></label></div><label>Izoh<textarea name="notes" maxlength="1000" rows="3">${esc(v?.notes||'')}</textarea></label><button type="submit" class="btn btn-primary btn-block">${ic('check',18)} ${v?'Saqlash':'Mehmon qo‘shish'}</button></form>`);}
function showVisitDetail(id){const v=S.visits.find(x=>x.id===id);if(!v){toast('Tashrif topilmadi yoki sizga ruxsat yo‘q','error');return;}const visitor=byId(v.visitor_id);modal('Tashrif tafsilotlari','Kirish va chiqish ma’lumotlari.',`<div class="detail-person"><div class="person-avatar large">${esc(initials(visitor?.full_name))}</div><div><h3>${esc(visitor?.full_name||'Noma’lum')}</h3><span>${esc(visitor?.phone||visitor?.company||'Mehmon')}</span></div>${badge(v.status)}</div><div class="detail-lines"><div><span>Qabul qiluvchi</span><strong>${esc(v.host_name)}</strong></div><div><span>Maqsad</span><strong>${esc(v.purpose)}</strong></div><div><span>Kirish vaqti</span><strong>${dt(v.checked_in_at)}</strong></div><div><span>Chiqish vaqti</span><strong>${dt(v.checked_out_at)}</strong></div><div><span>Izoh</span><strong>${esc(v.notes||'—')}</strong></div></div><div class="qr-panel"><div id="qr-here" class="qr-placeholder">${ic('qr-code',39)}</div><div><strong>Mehmon QR kodi</strong><p>Telefon kamerasida ochilganda xodim loginidan keyin shu tashrif ko‘rinadi.</p><button class="text-btn" data-action="qr" data-id="${v.id}">QR kodni yaratish ${ic('arrow-right',16)}</button></div></div>${v.status==='in'&&canCheck()?`<button type="button" class="btn btn-primary btn-block" data-action="check-out" data-id="${v.id}">Chiqishni qayd etish ${ic('check',18)}</button>`:''}`);}
function invite(){if(!admin())return;modal('Xodimni taklif qilish','Bir martalik taklif kodi bilan jamoaga qo‘shing.',`<form id="invite-form" class="form-stack"><label>Xodim roli<select name="role"><option value="reception">Resepshn — mehmonlar va tashriflar</option><option value="security">Qo‘riqlash — kirish/chiqish</option><option value="viewer">Kuzatuvchi — faqat ko‘rish</option></select></label><button type="submit" class="btn btn-primary btn-block">${ic('user-plus',17)} Taklif kodini yaratish</button></form>`);}
function refreshList(){const node=document.getElementById('data-list');if(!node)return;const data=S.page==='visits'?filteredVisits():S.visitors.filter(v=>[v.full_name,v.phone,v.company].some(x=>String(x||'').toLowerCase().includes(S.search.toLowerCase())));node.innerHTML=S.page==='visits'?visitsList(data):visitorsList(data);document.getElementById('record-count').textContent=`${data.length} ta ${S.page==='visits'?'yozuv':'mehmon'}`;}
function downloadCsv(){const cols=['Mehmon','Telefon','Korxona','Qabul qiluvchi','Maqsad','Kirish','Chiqish','Holat','Izoh'];const lines=S.visits.map(v=>{const p=byId(v.visitor_id);return [p?.full_name||'',p?.phone||'',p?.company||'',v.host_name,v.purpose,dt(v.checked_in_at),dt(v.checked_out_at),v.status==='in'?'Bino ichida':'Chiqib ketgan',v.notes||''];});const safe=(v)=>{let s=String(v??'');if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};const content='\uFEFF'+[cols,...lines].map(x=>x.map(safe).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=`tashrifpro_hisobot_${new Date().toISOString().slice(0,10)}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);toast('CSV hisobot yuklandi');}
async function showQr(id){const holder=document.getElementById('qr-here');if(!holder)return;holder.innerHTML='<div class="spinner small-spinner"></div>';try{const qr=await import('https://esm.sh/qrcode@1.5.4');const canvas=document.createElement('canvas');await qr.toCanvas(canvas,location.origin+location.pathname+'#/visit/'+id,{width:172,margin:2,color:{dark:'#142448',light:'#ffffff'}});holder.replaceChildren(canvas);}catch(e){holder.textContent='QR kodni yuklab bo‘lmadi';toast(errMsg(e),'error');}}

// Event delegation: yangidan chizilgan sahifalarda ham tugmalar ishlaydi.
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-action]');if(!el)return;
 if(el.dataset.action==='close-modal' && e.target.closest('.modal-card') && el.classList.contains('modal-backdrop'))return;
 const action=el.dataset.action;try{
 switch(action){
 case 'retry':case 'reload':if(db&&S.profile){await loadData();render();toast('Ma’lumotlar yangilandi');}else await boot();break;
 case 'auth-tab':S.authTab=el.dataset.tab;renderAuth();break;
 case 'onboard-tab':document.querySelectorAll('[data-action="onboard-tab"]').forEach(b=>b.classList.toggle('active',b===el));document.getElementById('onboard-create').classList.toggle('hidden',el.dataset.tab!=='create');document.getElementById('onboard-join').classList.toggle('hidden',el.dataset.tab!=='join');break;
 case 'logout':if(db){await db.auth.signOut();closeModal();S.user=null;S.profile=null;renderAuth();}break;
 case 'nav':S.page=el.dataset.page;S.search='';S.status='all';render();window.scrollTo({top:0,behavior:'instant'});break;
 case 'new-checkin':newCheckIn();break;
 case 'checkin-existing':newCheckIn(el.dataset.id);break;
 case 'checkin-tab':newCheckIn(null,el.dataset.tab);break;
 case 'new-visitor':newVisitor();break;
 case 'edit-visitor':newVisitor(el.dataset.id);break;
 case 'visit-detail':showVisitDetail(el.dataset.id);break;
 case 'close-modal':closeModal();break;
 case 'invite':invite();break;
 case 'export':downloadCsv();break;
 case 'qr':await showQr(el.dataset.id);break;
 case 'copy-invite':await navigator.clipboard.writeText(el.dataset.code);toast('Taklif kodi nusxalandi');break;
 case 'check-out':{
  if(!window.confirm('Mehmonning chiqishi qayd etilsinmi?'))break;
  el.disabled=true;const {error}=await db.rpc('check_out',{p_visit_id:el.dataset.id});if(error)throw error;
  closeModal();await loadData();render();toast('Mehmonning chiqishi qayd etildi');break;
 }
 }
 }catch(err){toast(errMsg(err),'error');if(el)el.disabled=false;}
});
// tab state for checkin modal: newCheckIn uses existingId to decide; re-render selected mode accordingly.
document.addEventListener('input',e=>{if(e.target.matches('[data-search]')){S.search=e.target.value;refreshList();}});
document.addEventListener('change',e=>{if(e.target.id==='status-filter'){S.status=e.target.value;refreshList();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
document.addEventListener('submit',async e=>{
 const form=e.target;if(!['auth-form','onboard-create','onboard-join','checkin-form','visitor-form','invite-form','org-form'].includes(form.id))return;
 e.preventDefault();if(S.loading)return;setLoading(true);
 const f=Object.fromEntries(new FormData(form).entries());
 try{
  if(form.id==='auth-form'){
   if(S.authTab==='login'){
    const {error}=await db.auth.signInWithPassword({email:f.email.trim(),password:f.password});if(error)throw error;
    await loadAccount();
   }else{
    S.pendingOrg=f.org_name.trim();S.pendingName=f.full_name.trim();
    const {data,error}=await db.auth.signUp({email:f.email.trim(),password:f.password});if(error)throw error;
    if(data.session){const {error:x}=await db.rpc('create_organization',{p_name:S.pendingOrg,p_full_name:S.pendingName});if(x)throw x;await loadAccount();}
    else {S.authTab='login';renderAuth();toast('Emailingizga kelgan tasdiqlash havolasini oching, so‘ng login qiling.','success');}
   }
  }else if(form.id==='onboard-create'){
   const {error}=await db.rpc('create_organization',{p_name:f.org_name.trim(),p_full_name:f.full_name.trim()});if(error)throw error;await loadAccount();toast('Tashkilotingiz yaratildi!');
  }else if(form.id==='onboard-join'){
   const {error}=await db.rpc('join_organization',{p_code:f.code.trim(),p_full_name:f.full_name.trim()});if(error)throw error;await loadAccount();toast('Jamoaga muvaffaqiyatli qo‘shildingiz!');
  }else if(form.id==='checkin-form'){
   const {error}=await db.rpc('check_in',{p_visitor_id:f.visitor_id||null,p_full_name:f.full_name||null,p_phone:f.phone||null,p_company:f.company||null,p_host_name:f.host_name.trim(),p_purpose:f.purpose.trim(),p_notes:f.notes||null});if(error)throw error;
   closeModal();await loadData();render();toast('Tashrif muvaffaqiyatli qayd etildi!');
  }else if(form.id==='visitor-form'){
   const payload={full_name:f.full_name.trim(),phone:f.phone.trim()||null,company:f.company.trim()||null,notes:f.notes.trim()||null};
   const r=f.id?await db.from('visitors').update(payload).eq('id',f.id):await db.from('visitors').insert({...payload,org_id:S.profile.org_id,created_by:S.user.id});if(r.error)throw r.error;
   closeModal();await loadData();render();toast(f.id?'Mehmon ma’lumotlari yangilandi':'Yangi mehmon qo‘shildi');
  }else if(form.id==='invite-form'){
   const {data,error}=await db.rpc('create_invite',{p_role:f.role});if(error)throw error;
   modal('Taklif kodi tayyor','Xodimga ushbu kodni xavfsiz usulda yuboring.',`<div class="invite-result">${ic('shield-check',34)}<h3>Taklif kodi</h3><div class="invite-code">${esc(data)}</div><p>Kod bir marta ishlatiladi va 7 kun amal qiladi.</p><button class="btn btn-primary btn-block" type="button" data-action="copy-invite" data-code="${esc(data)}">${ic('copy',17)} Nusxalash</button></div>`);
  }else if(form.id==='org-form'){
   const {error}=await db.from('organizations').update({name:f.name.trim()}).eq('id',S.profile.org_id);if(error)throw error;await loadData();render();toast('Tashkilot nomi saqlandi');
  }
 }catch(err){toast(errMsg(err),'error');}finally{setLoading(false);}
});
boot();
