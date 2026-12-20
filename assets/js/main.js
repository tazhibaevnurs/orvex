{
const PROJECTS = window.PROJECTS || [];

const I18N={
 ru:{title:"Orvex — студия разработки",cats:{site:"Сайты",auto:"Автоматизация",mobile:"Мобильные",ai:"AI-агенты"},all:"Все",open:"Открыть проект",soon:"Ссылка скоро",empty:"Ничего не найдено. Попробуйте другой фильтр или запрос.",copyFail:"Не удалось скопировать",needName:"Укажите имя",needMail:"Укажите Telegram или телефон",msgCopied:"Текст заявки скопирован — вставьте его в Telegram",
  ind:[["Финтех","Платежи, кошельки, KYC"],["Медицина","Телемедицина, записи, медкарты"],["E-commerce","Маркетплейсы и D2C-магазины"],["Логистика","Склады, доставка, трекинг"],["Образование","Платформы и LMS"],["Недвижимость","CRM, каталоги, 3D-туры"],["Гостиничный бизнес","Бронирование и сервис гостей"],["SaaS","B2B-продукты по подписке"]],
  msg:(o)=>[`Здравствуйте! Меня зовут ${o.n}, хочу обсудить проект.`,o.c&&`Я представляю компанию «${o.c}».`,o.s&&`Нас интересует: ${o.s}.`,o.b&&`Ориентировочный бюджет: ${o.b}.`,o.t&&`Коротко о задаче: ${o.t}`,`Для связи: ${o.m}`,"Буду рад обсудить детали и сроки."].filter(Boolean).join("\n")},
 en:{title:"Orvex — product engineering studio",cats:{site:"Websites",auto:"Automation",mobile:"Mobile",ai:"AI agents"},all:"All",open:"View project",soon:"Link coming soon",empty:"Nothing found. Try another filter or search.",copyFail:"Couldn’t copy",needName:"Please enter your name",needMail:"Please enter a Telegram or phone",msgCopied:"Request copied — paste it into Telegram",
  ind:[["Fintech","Payments, wallets, KYC"],["Healthcare","Telemedicine, booking, records"],["E-commerce","Marketplaces and D2C stores"],["Logistics","Warehousing, delivery, tracking"],["EdTech","Learning platforms and LMS"],["Real estate","CRM, listings, 3D tours"],["Hospitality","Booking and guest services"],["SaaS","Subscription B2B products"]],
  msg:(o)=>[`Hello! My name is ${o.n}, and I’d like to discuss a project.`,o.c&&`I’m with ${o.c}.`,o.s&&`We’re interested in: ${o.s}.`,o.b&&`Approximate budget: ${o.b}.`,o.t&&`In short: ${o.t}`,`Contact: ${o.m}`,"Happy to go through the details and timeline."].filter(Boolean).join("\n")}
};
const IND_ICONS=['<rect x="4" y="8" width="24" height="16" rx="3"/><path d="M4 13h24"/><circle cx="22" cy="19" r="2" fill="#ff4d2e" stroke="none"/>','<path d="M16 6v20M6 16h20" stroke="#ff4d2e"/><rect x="4" y="4" width="24" height="24" rx="6"/>','<path d="M5 7h3l3 13h13l3-9H10"/><circle cx="13" cy="25" r="2"/><circle cx="22" cy="25" r="2" fill="#ff4d2e" stroke="none"/>','<rect x="3" y="10" width="16" height="11" rx="1"/><path d="M19 14h5l4 4v3h-9"/><circle cx="9" cy="23" r="2.5"/><circle cx="23" cy="23" r="2.5" fill="#ff4d2e" stroke="none"/>','<path d="M3 12l13-6 13 6-13 6z"/><path d="M8 15v6c3 3 13 3 16 0v-6" stroke="#ff4d2e"/>','<path d="M5 27V13l11-8 11 8v14z"/><rect x="13" y="18" width="6" height="9" stroke="#ff4d2e"/>','<path d="M4 24h24M7 24v-7a9 9 0 0118 0v7"/><circle cx="16" cy="7" r="2" fill="#ff4d2e" stroke="none"/>','<rect x="4" y="5" width="24" height="18" rx="3"/><path d="M10 28h12M16 23v5"/><path d="M9 17l4-4 3 3 6-6" stroke="#ff4d2e"/>'];
const PAL={site:["#ff4d2e","#ffb199"],auto:["#3d6bff","#a9bcff"],mobile:["#12b89a","#a3eedc"],ai:["#ff2e88","#ffc0db"]};
const TECH=["React","Next.js","TypeScript","Three.js","Swift","Kotlin","Flutter","Node.js","Python","Go","PostgreSQL","AWS","Google Cloud","Docker","Kubernetes","Claude","OpenAI","LangGraph","n8n","Stripe"];
const CIS=["RU","KG","KZ","BY","UZ","TJ","AM","AZ","MD","TM"];
const CIS_TZ=/^(Europe\/(Moscow|Minsk|Kaliningrad|Samara|Volgograd|Saratov|Ulyanovsk|Astrakhan|Kirov|Chisinau)|Asia\/(Bishkek|Almaty|Aqtau|Aqtobe|Atyrau|Oral|Qostanay|Qyzylorda|Tashkent|Samarkand|Dushanbe|Ashgabat|Yerevan|Baku|Yekaterinburg|Omsk|Novosibirsk|Barnaul|Tomsk|Novokuznetsk|Krasnoyarsk|Irkutsk|Chita|Yakutsk|Khandyga|Vladivostok|Ust-Nera|Magadan|Sakhalin|Srednekolymsk|Kamchatka|Anadyr))$/;

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl=u=>/^https?:\/\//i.test(String(u||""))?u:"";
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let lang="ru";
const L=()=>I18N[lang];
const tr=v=>v&&typeof v==="object"?(v[lang]||v.ru||v.en||""):(v??"");
const toast=t=>{const el=$("#toast");el.textContent=t;el.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("on"),2600)};

/* ---------- language ---------- */
function detectLang(){
 const saved=store.get("orvex-lang");if(saved==="ru"||saved==="en")return saved;
 let tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
 if(CIS_TZ.test(tz))return "ru";
 const first=((navigator.languages&&navigator.languages[0])||navigator.language||"en").toLowerCase();
 return /^(ru|ky|kk|be|uz|tg)/.test(first)?"ru":"en";
}
function splitHero(){const h=$("#htitle");h.innerHTML=h.textContent.split(" ").map((w,i)=>`<span class="w"><span style="transition-delay:${.12+i*.06}s">${esc(w)}</span></span>`).join(" ")}
function setLang(l,manual){
 lang=l;document.documentElement.lang=l;document.title=L().title;
 if(manual)store.set("orvex-lang",l);
 $$("[data-en]").forEach(el=>{if(el.dataset.ru===undefined)el.dataset.ru=el.textContent;el.textContent=l==="en"?el.dataset.en:el.dataset.ru});
 $$("[data-en-ph]").forEach(el=>{if(el.dataset.ruPh===undefined)el.dataset.ruPh=el.placeholder;el.placeholder=l==="en"?el.dataset.enPh:el.dataset.ruPh});
 $$(".lang button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.lang===l));
 splitHero();renderStatic();renderProjects();
}
$$(".lang button").forEach(b=>b.addEventListener("click",()=>setLang(b.dataset.lang,true)));

/* ---------- covers & cards ---------- */
let uid=0;
function cover(p){
 const [a,b]=PAL[p.cat]||PAL.site,id="g"+(uid++),seed=[...String(p.title)].reduce((s,c)=>s+c.charCodeAt(0),0),rx=30+seed%40,ry=20+seed%30;
 let art="";
 if(p.cat==="site")art=`<g transform="translate(70 38)"><rect width="260" height="170" rx="12" fill="#0d0f17" stroke="${b}" stroke-opacity=".35"/><rect width="260" height="26" rx="12" fill="${a}" fill-opacity=".18"/><circle cx="16" cy="13" r="4" fill="${a}"/><circle cx="30" cy="13" r="4" fill="${b}" opacity=".6"/><circle cx="44" cy="13" r="4" fill="#fff" opacity=".3"/><rect x="20" y="48" width="130" height="14" rx="4" fill="#fff" opacity=".85"/><rect x="20" y="70" width="96" height="14" rx="4" fill="#fff" opacity=".85"/><rect x="20" y="98" width="110" height="6" rx="3" fill="#fff" opacity=".3"/><rect x="20" y="110" width="84" height="6" rx="3" fill="#fff" opacity=".3"/><rect x="20" y="132" width="64" height="20" rx="10" fill="${a}"/><circle cx="200" cy="96" r="44" fill="url(#${id}b)"/></g>`;
 else if(p.cat==="auto"){const n=[[90,70],[200,50],[310,80],[140,160],[260,170],[200,115]];art=`<g stroke="${b}" stroke-opacity=".5" stroke-width="1.5">${[[0,5],[1,5],[2,5],[3,5],[4,5],[0,3],[2,4],[0,1],[1,2]].map(([i,j])=>`<line x1="${n[i][0]}" y1="${n[i][1]}" x2="${n[j][0]}" y2="${n[j][1]}"/>`).join("")}</g>${n.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===5?26:15}" fill="#0d0f17" stroke="${i===5?a:b}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${i===5?9:5}" fill="${i===5?a:b}"/>`).join("")}`;}
 else if(p.cat==="mobile")art=`<g transform="translate(150 22) rotate(-8 50 100)"><rect width="104" height="200" rx="20" fill="#0d0f17" stroke="${b}" stroke-opacity=".5" stroke-width="2"/><rect x="38" y="9" width="28" height="6" rx="3" fill="#fff" opacity=".25"/><rect x="12" y="28" width="80" height="58" rx="10" fill="url(#${id}b)"/><rect x="12" y="96" width="60" height="8" rx="4" fill="#fff" opacity=".8"/><rect x="12" y="112" width="44" height="6" rx="3" fill="#fff" opacity=".3"/>${[0,1,2].map(i=>`<rect x="12" y="${132+i*20}" width="80" height="14" rx="5" fill="${b}" opacity="${.18-i*.04}"/>`).join("")}</g><g transform="translate(238 70) rotate(10)"><rect width="70" height="130" rx="14" fill="#0d0f17" stroke="${a}" stroke-opacity=".5"/><circle cx="35" cy="48" r="18" fill="${a}" opacity=".7"/></g>`;
 else art=`<g transform="translate(200 125)">${[90,64,40].map((r,i)=>`<circle r="${r}" fill="none" stroke="${b}" stroke-opacity="${.18+i*.12}" ${i===0?'stroke-dasharray="3 7"':""}/>`).join("")}${Array.from({length:14},(_,i)=>{const t=i/14*Math.PI*2+seed,r=i%2?64:90;return `<line x1="0" y1="0" x2="${(Math.cos(t)*r).toFixed(1)}" y2="${(Math.sin(t)*r).toFixed(1)}" stroke="${b}" stroke-opacity=".14"/><circle cx="${(Math.cos(t)*r).toFixed(1)}" cy="${(Math.sin(t)*r).toFixed(1)}" r="${i%3?3:5}" fill="${i%3?b:a}"/>`}).join("")}<circle r="22" fill="url(#${id}b)"/></g>`;
 return `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="${id}" cx="${rx}%" cy="${ry}%" r="90%"><stop offset="0" stop-color="${a}" stop-opacity=".55"/><stop offset=".55" stop-color="${a}" stop-opacity=".08"/><stop offset="1" stop-color="#0b0c12" stop-opacity="0"/></radialGradient><radialGradient id="${id}b"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></radialGradient></defs><rect width="400" height="250" fill="#10121a"/><rect width="400" height="250" fill="url(#${id})"/>${art}</svg>`;
}
function card(p){
 const u=safeUrl(p.url),t=L(),cl=tr(p.client);
 return `<article class="pc rv"><div class="cov">${cover(p)}</div><div class="bd"><div class="top"><span>${esc(t.cats[p.cat]||"")}</span><span>${esc(p.year)}</span></div><h3>${esc(p.title)}</h3>${cl?`<div class="note">${esc(cl)}</div>`:""}<p>${esc(tr(p.desc))}</p><div class="tags">${(p.tags||[]).map(x=>`<span class="pill">${esc(x)}</span>`).join("")}</div><div class="go">${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${t.open} <span>↗</span></a>`:`<span class="nolink">${t.soon}</span>`}</div></div></article>`;
}

let filter="all",q="";
function renderStatic(){
 $("#featured").innerHTML=PROJECTS.slice(0,3).map(p=>card(p)).join("");
 $("#ind").innerHTML=L().ind.map(([h,p],i)=>`<div class="card rv"><svg viewBox="0 0 32 32" fill="none" stroke="#ffb199" stroke-width="1.5">${IND_ICONS[i]}</svg><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("");
 $("#pfilter").innerHTML=[["all",L().all],...Object.entries(L().cats)].map(([k,v])=>`<button class="chip" type="button" data-f="${k}" aria-pressed="${k===filter}">${esc(v)}</button>`).join("");
 observe();
}
function renderProjects(){
 const list=PROJECTS.filter(p=>(filter==="all"||p.cat===filter)&&(!q||[p.title,tr(p.desc),tr(p.client),(p.tags||[]).join(" ")].join(" ").toLowerCase().includes(q)));
 $("#pgrid").innerHTML=list.length?list.map(p=>card(p)).join(""):`<div class="empty">${L().empty}</div>`;
 observe();
}
$("#marq").innerHTML=[...TECH,...TECH].map(t=>`<span>${esc(t)}</span>`).join("");
$("#pfilter").addEventListener("click",e=>{const b=e.target.closest("[data-f]");if(!b)return;filter=b.dataset.f;$$("#pfilter .chip").forEach(c=>c.setAttribute("aria-pressed",c===b));renderProjects()});
$("#psearch").addEventListener("input",e=>{q=e.target.value.trim().toLowerCase();renderProjects()});
async function copyText(t,ok){try{await navigator.clipboard.writeText(t);toast(ok)}catch(e){const ta=document.createElement("textarea");ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand("copy");toast(ok)}catch(_){toast(L().copyFail)}ta.remove()}}

/* ---------- contact ---------- */
$("#cchips").addEventListener("click",e=>{const b=e.target.closest(".chip");if(b)b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")!=="true")});
let msg="";
const TG="https://t.me/tazhibaevn";
$("#cform").addEventListener("submit",e=>{
 e.preventDefault();const n=$("#c-name"),m=$("#c-mail");
 if(!n.value.trim()){n.focus();toast(L().needName);return}
 if(!m.value.trim()){m.focus();toast(L().needMail);return}
 const sel=$("#c-bud");
 msg=L().msg({n:n.value.trim(),m:m.value.trim(),c:$("#c-co").value.trim(),s:$$("#cchips .chip[aria-pressed=true]").map(c=>c.textContent).join(", "),b:sel.selectedIndex?sel.options[sel.selectedIndex].text:"",t:$("#c-msg").value.trim()});
 const opened=window.open(TG+"?text="+encodeURIComponent(msg),"_blank","noopener");
 $("#sent").classList.add("on");
 if(!opened)copyText(msg,L().msgCopied);
});

/* ---------- nav / routing ---------- */
const nav=$("#nav");
$("#burger").addEventListener("click",()=>{const o=nav.classList.toggle("open");$("#burger").setAttribute("aria-expanded",o)});
$("#links").addEventListener("click",()=>nav.classList.remove("open"));
function route(){
 const h=location.hash.slice(1),pv=h==="projects";
 document.body.classList.toggle("pv",pv);
 $$(".links a").forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+h));
 if(pv){renderProjects();scrollTo(0,0)}
 else{const el=h&&document.getElementById(h);if(el&&h!=="home")requestAnimationFrame(()=>el.scrollIntoView({behavior:reduce?"auto":"smooth"}));else scrollTo(0,0)}
 observe();onScroll();
}
addEventListener("hashchange",route);
const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target)}}),{threshold:.12,rootMargin:"0px 0px -6% 0px"});
function observe(){$$(".rv:not(.in)").forEach(el=>io.observe(el))}

/* ---------- camera path (state shared with the 3D scene) ---------- */
const S=window.ORVEX_STATE={camT:[7,0],mouse:{x:0,y:0},scrollV:0,reduce};
let lastY=scrollY;
function onScroll(){
 nav.classList.toggle("solid",scrollY>30);
 S.scrollV+=(scrollY-lastY)*.002;lastY=scrollY;
 if(document.body.classList.contains("pv")){S.camT=[-152-Math.min(scrollY*.004,6),0];return}
 const vc=innerHeight/2,pts=$$("#v-home [data-cam]").map(el=>{const r=el.getBoundingClientRect();return{c:r.top+r.height/2,v:el.dataset.cam.split(",").map(Number)}});
 if(!pts.length)return;
 if(vc<=pts[0].c){S.camT=pts[0].v;return}
 for(let i=0;i<pts.length-1;i++){if(vc>=pts[i].c&&vc<pts[i+1].c){const t=(vc-pts[i].c)/(pts[i+1].c-pts[i].c),e=t*t*(3-2*t);S.camT=pts[i].v.map((x,k)=>x+(pts[i+1].v[k]-x)*e);return}}
 S.camT=pts[pts.length-1].v;
}
addEventListener("scroll",onScroll,{passive:true});
addEventListener("pointermove",e=>{S.mouse.x=e.clientX/innerWidth*2-1;S.mouse.y=e.clientY/innerHeight*2-1},{passive:true});


/* ---------- init ---------- */
setLang(detectLang(),false);
route();
requestAnimationFrame(()=>document.body.classList.add("ready"));
setTimeout(()=>{if(!window.__orvex3d)document.documentElement.classList.add("fallback")},9000);
// Гео по IP: срабатывает на вашем домене (в предпросмотре Claude внешние запросы заблокированы — тогда язык берётся из часового пояса и языка браузера).
if(!store.get("orvex-lang")&&window.fetch&&window.AbortController){const ac=new AbortController();setTimeout(()=>ac.abort(),2500);
 fetch("https://ipapi.co/json/",{signal:ac.signal}).then(r=>r.json()).then(d=>{const l=CIS.includes(String(d.country_code||"").toUpperCase())?"ru":"en";if(l!==lang&&!store.get("orvex-lang")){setLang(l,false);document.body.classList.add("ready")}}).catch(()=>{});}
}
