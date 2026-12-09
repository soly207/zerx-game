// ZERX GAME – app logic (Supabase: auth + database + storage)
const C=window.ZERX_CONFIG||{};const sb=window.supabase?.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY);
let founderIds=new Set(),profile={},hist=[],users=[],adminIds=new Set(),stats=null,adminLoaded=false,uid=null,email="",isAdmin=false,games=[],favs=new Set(),loaded=false,cur=null,edit=null,lim=12,q="",cat="",sort="new";
const app=document.getElementById("app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safe=u=>/^https:\/\//.test(u||"")?u:"";
const img=u=>safe(u)?`<img loading="lazy" src="${esc(u)}" alt="">`:"";
const stars=r=>`<span class="star">★</span> ${(+r||0).toFixed(1)}`;
const typeTxt={web:"تشغيل أونلاين",pc:"كمبيوتر",android:"أندرويد"};
const card=g=>`<div class="c" data-g="${esc(g.id)}"><div class="cv">${img(g.cover)||esc((g.name||"?")[0])}</div><div class="i"><b>${esc(g.name)}</b><small>${esc(g.category)} · ${stars(g.rating)}</small></div></div>`;
const grid=(l,e="لا توجد ألعاب بعد.")=>l.length?`<div class="grid">${l.map(card).join("")}</div>`:`<div class="empty">${e}</div>`;
const cats=()=>[...new Set(games.map(g=>g.category).filter(Boolean))];
const by=k=>[...games].sort((a,b)=>(+b[k]||0)-(+a[k]||0)||String(b.added).localeCompare(a.added));
const founders=`<h2>THE FOUNDERS</h2><div class="founders"><div class="f" style="--k:#168BFF"><h3>SOLY</h3><p>المؤسس المشارك</p></div><div class="f" style="--k:#9747FF;animation-delay:.2s"><h3>YAMEN</h3><p>المؤسس المشارك</p></div></div><p class="vis en">TWO FOUNDERS. ONE VISION.</p>`;
const V={
home(){const n=[...games].sort((a,b)=>String(b.added).localeCompare(a.added));return `<section class="hero"><h1 class="en">WELCOME TO <span>ZERX GAME</span></h1><p>منصتك لاكتشاف أفضل الألعاب في مكان واحد، بتجربة فاخرة وسريعة.</p><a class="btn" href="#games">Explore Games</a></section>
${loaded?`<h2>Featured Games</h2>${grid(games.filter(g=>g.featured).slice(0,6),"لم تُحدَّد ألعاب مميزة بعد.")}
<h2>Trending Games</h2>${grid(by("rating").slice(0,6))}<h2>New Releases</h2>${grid(n.slice(0,6))}
<h2>Categories</h2>${cats().length?`<div class="chips">${cats().map(c=>`<button class="chip" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}</div>`:`<div class="empty">لا توجد تصنيفات بعد.</div>`}
<h2>Most Played</h2>${grid(by("plays").slice(0,6))}`:`<div class="empty" id="ld">جارٍ التحميل…</div>`}
<h2>About Us</h2><p class="desc">ZERX GAME منصة لعرض الألعاب واكتشافها، بروابط تشغيل وتحميل رسمية ومرخّصة فقط.</p>${founders}`},
games(){let l=games.filter(g=>(!cat||g.category===cat)&&(g.name||"").toLowerCase().includes(q.toLowerCase()));
l=sort==="new"?l.sort((a,b)=>String(b.added).localeCompare(a.added)):sort==="rate"?l.sort((a,b)=>b.rating-a.rating):l.sort((a,b)=>(b.plays||0)-(a.plays||0));
return `<div class="tools"><input id="q" placeholder="ابحث عن لعبة…" value="${esc(q)}"><select id="cat"><option value="">كل التصنيفات</option>${cats().map(c=>`<option ${c===cat?"selected":""}>${esc(c)}</option>`).join("")}</select><select id="sort"><option value="new">الأحدث</option><option value="rate" ${sort==="rate"?"selected":""}>الأعلى تقييمًا</option><option value="pop" ${sort==="pop"?"selected":""}>الأكثر شعبية</option></select></div>${grid(l.slice(0,lim),"لا توجد نتائج.")}${l.length>lim?`<p style="text-align:center;margin-top:24px"><button class="btn g" id="more">تحميل المزيد</button></p>`:""}`},
detail(){const g=games.find(x=>x.id===cur);if(!g)return `<div class="empty" style="margin-top:30px">اللعبة غير موجودة.</div>`;const link=safe(g.link),f=favs.has(g.id);
return `<div class="ban">${img(g.bg)||img(g.cover)}</div><h1 style="margin-top:20px">${esc(g.name)}</h1><div class="meta"><span>${esc(g.category)}</span><span>${stars(g.rating)}</span><span>${esc(typeTxt[g.type]||"")}</span>${g.plays?`<span>${(+g.plays).toLocaleString("ar")} مرة لعب</span>`:""}<span>${esc((g.added||"").slice(0,10))}</span></div>
<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px">${link?`<a class="btn" data-play="${esc(g.id)}" href="${esc(link)}" target="_blank" rel="noopener">${g.type==="web"?"Play Now":"Download"}</a>`:""}${uid?`<button class="btn g" id="fav">${f?"♥ في المفضلة":"♡ Add to Favorites"}</button>`:""}</div>
<p class="desc">${esc(g.desc)}</p><h2>ألعاب مشابهة</h2>${grid(games.filter(x=>x.category===g.category&&x.id!==g.id).slice(0,6),"لا توجد ألعاب مشابهة.")}<h2>قد تعجبك</h2>${grid(by("rating").filter(x=>x.id!==g.id).slice(0,6))}`},
account(){const hg=k=>hist.filter(h=>h.kind===k).map(h=>games.find(g=>g.id===h.game_id)).filter(Boolean).slice(0,6);
return uid?`<div class="prof"><div class="av">${img(profile.avatar_url)||esc((profile.username||email||"?")[0].toUpperCase())}</div><div><h1>${esc(profile.username||"لاعب جديد")}</h1><small style="color:var(--mu)">${esc(email)}</small>${isAdmin?` <b style="color:var(--b)">· مسؤول</b>`:""}</div></div>
<form id="pf"><label>اسم المستخدم<input name="username" minlength="2" maxlength="24" value="${esc(profile.username)}"></label><label>الصورة الشخصية<input name="avatar" type="file" accept="image/*"></label><div class="w" style="display:flex;gap:10px;align-items:center"><button class="btn">حفظ الملف</button><button type="button" class="btn g" id="out">تسجيل الخروج</button><span id="st" style="color:var(--mu)"></span></div></form>
<h2>المفضلة</h2>${grid(games.filter(g=>favs.has(g.id)),"لا توجد ألعاب مفضلة بعد.")}<h2>لعبتَ مؤخرًا</h2>${grid(hg("play"),"لم تفتح روابط اللعب بعد.")}<h2>شاهدتَ مؤخرًا</h2>${grid(hg("view"),"لم تشاهد ألعابًا بعد.")}`:`<form class="auth" id="au"><h2>الحساب</h2><input name="email" type="email" required placeholder="البريد الإلكتروني"><input name="pw" type="password" minlength="6" required placeholder="كلمة المرور"><button class="btn" name="m" value="in">تسجيل الدخول</button><button class="btn g" name="m" value="up">إنشاء حساب</button><span id="st" style="color:var(--mu)"></span></form>`},
favorites(){return `<h2>المفضلة</h2>${uid?grid(games.filter(g=>favs.has(g.id)),"لم تضف ألعابًا للمفضلة بعد."):`<div class="empty">سجّل الدخول لحفظ المفضلة.</div>`}`},
about(){return `<h2>من نحن</h2><p class="desc">ZERX GAME منصة ألعاب تجمع أفضل الألعاب بتجربة عرض فاخرة. رؤيتنا أن نقدّم مكتبة موثوقة تعرض الألعاب بروابط رسمية ومرخّصة فقط، بتصميم يليق باللاعبين.</p>${founders}`},
admin(){if(!isAdmin)return `<div class="empty" style="margin-top:30px">هذه الصفحة للمسؤولين فقط.</div>`;const g=games.find(x=>x.id===edit)||{};
return `<h2>الإحصائيات</h2><div class="stats"><div><b>${games.length}</b>لعبة</div><div><b>${cats().length}</b>تصنيف</div><div><b>${games.filter(x=>x.featured).length}</b>مميزة</div>${stats?`<div><b>${users.length}</b>مستخدم</div><div><b>${stats.fav}</b>إضافة للمفضلة</div><div><b>${stats.view}</b>مشاهدة</div><div><b>${stats.play}</b>ضغطة تشغيل/تحميل</div>`:""}</div>
<h2>${edit?"تعديل لعبة":"إضافة لعبة"}</h2><form id="fm"><label>الاسم<input name="name" required value="${esc(g.name)}"></label><label>التصنيف<input name="category" required list="cl" value="${esc(g.category)}"><datalist id="cl">${cats().map(c=>`<option value="${esc(c)}">`).join("")}</datalist></label>
<label>النوع<select name="type">${Object.entries(typeTxt).map(([k,v])=>`<option value="${k}" ${g.type===k?"selected":""}>${v}</option>`).join("")}</select></label>
<label>رابط التشغيل/التحميل الرسمي (https)<input name="link" type="url" pattern="https://.*" value="${esc(g.link)}"></label>
<label>التقييم (0-5)<input name="rating" type="number" min="0" max="5" step="0.1" value="${esc(g.rating??"")}"></label><label>عدد مرات اللعب (اختياري)<input name="plays" type="number" min="0" value="${esc(g.plays??"")}"></label>
<label>صورة الغلاف<input name="cover" type="file" accept="image/*"></label><label>صورة الخلفية<input name="bg" type="file" accept="image/*"></label>
<label class="w">الوصف<textarea name="desc" rows="4">${esc(g.desc)}</textarea></label><label class="w" style="display:flex;align-items:center;gap:8px"><input name="featured" type="checkbox" style="width:auto" ${g.featured?"checked":""}> لعبة مميزة</label>
<div class="w" style="display:flex;gap:10px"><button class="btn" id="sv">حفظ</button>${edit?`<button type="button" class="btn g" id="cn">إلغاء</button>`:""}<span id="st" style="color:var(--mu);align-self:center"></span></div></form>
<h2>إدارة الألعاب</h2>${games.map(x=>`<div class="row"><span>${esc(x.name)} <small style="color:var(--mu)">${esc(x.category)}</small></span><button class="btn g" data-ed="${esc(x.id)}">تعديل</button><button class="btn g" data-del="${esc(x.id)}">حذف</button></div>`).join("")||`<div class="empty">لا توجد ألعاب.</div>`}
<h2>إدارة التصنيفات</h2>${cats().map(c=>`<div class="row"><input value="${esc(c)}" aria-label="اسم التصنيف"><small>${games.filter(x=>x.category===c).length}</small><button class="btn g" data-ren="${esc(c)}">إعادة تسمية</button></div>`).join("")||`<div class="empty">تُنشأ التصنيفات تلقائيًا عند إضافة الألعاب.</div>`}
<h2>إدارة المستخدمين</h2>${users.map(x=>`<div class="row"><span>${esc(x.username||"—")} <small style="color:var(--mu)">${esc(x.email)}</small></span>${founderIds.has(x.id)?`<b style="color:var(--p)">مؤسس</b>`:adminIds.has(x.id)?`<b style="color:var(--b)">مسؤول</b>`:""}${(x.id===uid||!founderIds.has(uid)||founderIds.has(x.id))?"":`<button class="btn g" data-adm="${esc(x.id)}">${adminIds.has(x.id)?"إزالة الإدارة":"جعله مسؤولًا"}</button>`}</div>`).join("")||`<div class="empty">لا يوجد مستخدمون.</div>`}`}};
function view(){const h=location.hash.slice(1);return cur?"detail":(V[h]&&h!=="detail"?h:"home")}
function view(){const h=location.hash.slice(1);return cur?"detail":(V[h]&&h!=="detail"?h:"home")}
function render(){const v=view();if(v==="admin"&&isAdmin&&!adminLoaded){adminLoaded=true;loadAdmin()}app.innerHTML=V[v]();document.querySelectorAll("nav .links a").forEach(a=>a.classList.toggle("on",a.hash==="#"+v));document.getElementById("adm").hidden=!isAdmin;document.getElementById("acc").textContent=uid?"حسابي":"تسجيل الدخول";}
async function track(id,kind){if(!uid)return;const at=new Date().toISOString();await sb.from("history").upsert({user_id:uid,game_id:id,kind,at});hist=[{game_id:id,kind,at},...hist.filter(h=>!(h.game_id===id&&h.kind===kind))]}
async function loadAdmin(){const[u,a,st]=await Promise.all([sb.from("profiles").select("id,email,username,created_at").order("created_at",{ascending:false}),sb.from("admins").select("user_id,is_founder"),sb.rpc("admin_stats")]);
users=u.data||[];adminIds=new Set((a.data||[]).map(x=>x.user_id));founderIds=new Set((a.data||[]).filter(x=>x.is_founder).map(x=>x.user_id));const d=st.data||{};stats={fav:d.favorites||0,view:d.views||0,play:d.plays||0};adminLoaded=true;render()}
async function loadGames(){const{data,error}=await sb.from("games").select("*").order("created_at",{ascending:false});loaded=true;
if(error){app.innerHTML=`<div class="empty" style="margin-top:30px">تعذّر الاتصال بقاعدة البيانات. تحقّق من config.js.</div>`;return}
games=data.map(r=>({...r,desc:r.description,added:r.created_at}));render()}
async function loadUser(s){uid=s?.user?.id||null;email=s?.user?.email||"";isAdmin=false;favs=new Set();
if(uid){const[pr,hs]=await Promise.all([sb.from("profiles").select("username,avatar_url").eq("id",uid).maybeSingle(),sb.from("history").select("game_id,kind,at").order("at",{ascending:false})]);profile=pr.data||{};hist=hs.data||[]}else{profile={};hist=[]}adminLoaded=false;if(uid){const a=await sb.from("admins").select("user_id").eq("user_id",uid).maybeSingle();isAdmin=!!a.data;
const f=await sb.from("favorites").select("game_id");favs=new Set((f.data||[]).map(x=>x.game_id))}render()}
addEventListener("hashchange",()=>{cur=null;edit=null;render();scrollTo(0,0)});
app.addEventListener("click",async e=>{const pl=e.target.closest("[data-play]");if(pl)track(pl.dataset.play,"play");const t=e.target.closest("[data-g],[data-cat],#more,#fav,[data-ed],[data-del],[data-ren],[data-adm],#cn,#out");if(!t)return;
if(t.dataset.g){cur=t.dataset.g;track(cur,"view");render();scrollTo(0,0)}else if(t.dataset.cat!=null){cat=t.dataset.cat;location.hash="games"}
else if(t.id==="more"){lim+=12;render()}else if(t.id==="cn"){edit=null;render()}else if(t.id==="out"){await sb.auth.signOut()}
else if(t.id==="fav"){const r=favs.has(cur)?await sb.from("favorites").delete().eq("game_id",cur):await sb.from("favorites").insert({game_id:cur});
if(!r.error){favs.has(cur)?favs.delete(cur):favs.add(cur);render()}}
else if(t.dataset.ren){const n=t.previousElementSibling.previousElementSibling.value.trim();if(n&&n!==t.dataset.ren){const{error}=await sb.from("games").update({category:n}).eq("category",t.dataset.ren);error?t.textContent="فشل":loadGames()}}
else if(t.dataset.adm){const id=t.dataset.adm;const{error}=adminIds.has(id)?await sb.from("admins").delete().eq("user_id",id):await sb.from("admins").insert({user_id:id});error?t.textContent="فشل: "+error.message:(adminLoaded=false,render())}
else if(t.dataset.ed){edit=t.dataset.ed;render();scrollTo(0,0)}
else if(t.dataset.del){if(t.dataset.sure){const{error}=await sb.from("games").delete().eq("id",t.dataset.del);error?t.textContent="فشل الحذف":loadGames()}else{t.dataset.sure=1;t.textContent="تأكيد الحذف؟"}}});
app.addEventListener("input",e=>{if(e.target.id==="q"){q=e.target.value;lim=12;const p=e.target.selectionStart;render();const i=document.getElementById("q");i.focus();i.setSelectionRange(p,p)}});
app.addEventListener("change",e=>{if(e.target.id==="cat"){cat=e.target.value;render()}if(e.target.id==="sort"){sort=e.target.value;render()}});
app.addEventListener("submit",async e=>{e.preventDefault();const st=document.getElementById("st");
if(e.target.id==="au"){const f=new FormData(e.target),cred={email:f.get("email"),password:f.get("pw")};st.textContent="…";
const r=e.submitter?.value==="up"?await sb.auth.signUp(cred):await sb.auth.signInWithPassword(cred);
st.textContent=r.error?"خطأ: "+r.error.message:(r.data.session?"":"تحقّق من بريدك لتأكيد الحساب.");if(r.data?.session)location.hash="home";return}
if(e.target.id==="pf"){const f=new FormData(e.target);st.textContent="جارٍ الحفظ…";try{let url=profile.avatar_url||null;const file=f.get("avatar");
if(file&&file.size){if(file.size>2e6)throw new Error("الصورة أكبر من 2MB");const p=`${uid}/${Date.now()}.${(file.name.split(".").pop()||"jpg").toLowerCase()}`;const u=await sb.storage.from("avatars").upload(p,file);if(u.error)throw u.error;url=sb.storage.from("avatars").getPublicUrl(p).data.publicUrl}
const un=f.get("username").trim()||null;const{error}=await sb.from("profiles").update({username:un,avatar_url:url}).eq("id",uid);if(error)throw error;profile={username:un,avatar_url:url};render()}catch(err){st.textContent="تعذّر الحفظ: "+(err.message||"")}return}
const f=new FormData(e.target),old=games.find(x=>x.id===edit)||{};st.textContent="جارٍ الحفظ…";
const up=async k=>{const file=f.get(k);if(!file||!file.size)return old[k]||null;const path=`${Date.now()}-${Math.random().toString(36).slice(2)}.${(file.name.split(".").pop()||"jpg").toLowerCase()}`;
const{error}=await sb.storage.from("games").upload(path,file,{cacheControl:"31536000"});if(error)throw error;return sb.storage.from("games").getPublicUrl(path).data.publicUrl};
try{const d={name:f.get("name").trim(),category:f.get("category").trim(),type:f.get("type"),link:safe(f.get("link").trim())||null,rating:Math.min(5,+f.get("rating")||0),plays:+f.get("plays")||0,description:f.get("desc"),featured:!!f.get("featured"),cover:await up("cover"),bg:await up("bg")};
const{error}=edit?await sb.from("games").update(d).eq("id",edit):await sb.from("games").insert(d);if(error)throw error;edit=null;await loadGames()}catch(err){st.textContent="تعذّر الحفظ: "+(err.message||"")}});
render();
if(!sb){app.innerHTML=`<div class="empty" style="margin-top:30px">لم يتم إعداد الاتصال. راجع config.js.</div>`}
else{loadGames();sb.auth.getSession().then(({data})=>loadUser(data.session));sb.auth.onAuthStateChange((_e,s)=>{if((s?.user?.id||null)!==uid)loadUser(s)})}
