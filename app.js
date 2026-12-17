let siteData;
const THEMES=['light','dark','amoled'],THEME_LABEL={light:'Paper',dark:'Ink',amoled:'Black'};
function setTheme(t){
  document.documentElement.dataset.theme=t;try{localStorage.setItem('theme',t);}catch(e){}
  let m=document.querySelector('meta[name=theme-color]');if(!m){m=document.createElement('meta');m.name='theme-color';document.head.appendChild(m);}
  m.content=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
}
const DEFAULTS={name:'Farhan Labib',tagline:'My personal corner of the internet',aboutTitle:'About Me',aboutText:'',email:'',location:'',socials:[],posts:[],photo:'',accent:'#8b5cf6',roles:[],stats:[],skills:[],projects:[],timeline:[],announcement:'',announcementLink:'',showTools:true,countdowns:[]};
async function getData(){
  try{const r=await fetch('./site-data.json?updated='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;return {...DEFAULTS,...await r.json()};}
  catch(e){return {...DEFAULTS};}
}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^(https?:\/\/|\/|mailto:)/.test(u)?u:'#';
function markdown(text){
  let v=esc(text||'');
  v=v.replace(/```([\s\S]*?)```/g,(m,c)=>`<pre><code>${c.trim()}</code></pre>`)
   .replace(/!\[([^\]]*)\]\(((?:https?:\/\/|\/)[^)\s]+)\)/g,'<img src="$2" alt="$1" loading="lazy">')
   .replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
   .replace(/^### (.+)$/gm,'<h3>$1</h3>').replace(/^## (.+)$/gm,'<h2>$1</h2>').replace(/^# (.+)$/gm,'<h1>$1</h1>')
   .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/`([^`\n]+)`/g,'<code>$1</code>');
  return v.split(/\n{2,}/).map(b=>{
    b=b.trim();if(!b)return '';
    if(/^<(h[1-3]|pre|img)/.test(b))return b.replace(/\n/g,'');
    const L=b.split('\n');
    if(L.every(l=>/^- /.test(l)))return '<ul>'+L.map(l=>`<li>${l.slice(2)}</li>`).join('')+'</ul>';
    if(L.every(l=>/^&gt; ?/.test(l)))return '<blockquote>'+L.map(l=>l.replace(/^&gt; ?/,'')).join('<br>')+'</blockquote>';
    return '<p>'+b.replace(/\n/g,'<br>')+'</p>';
  }).join('');
}
const plain=t=>String(t||'').replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/[#*_`>\[\]()]/g,' ').replace(/\s+/g,' ').trim();
const readTime=t=>Math.max(1,Math.ceil(plain(t).split(' ').length/200));
const tagChips=tags=>(tags||[]).map(t=>`<span class="chip">${esc(t)}</span>`).join('');
const sortedPosts=()=>[...(siteData.posts||[]).filter(p=>!p.draft)].sort((a,b)=>String(b.date).localeCompare(String(a.date)));

function nav(){
  const cur=location.pathname.split('/').pop()||'index.html';
  const links=[['Home','index.html'],['About','about.html'],['Attendance','attendance-cloud.html'],['Nexus','Nexus'],['Projects','projects.html'],['Blog','blog.html'],['Social','social.html'],['Routine','routine.html'],['Contact','contact.html']];
  return `${siteData.announcement?`<div class="banner">${esc(siteData.announcement)} ${siteData.announcementLink?`<a href="${esc(safeUrl(siteData.announcementLink))}">Learn more →</a>`:''}</div>`:''}
  <header><nav><a class="brand" href="index.html">${esc((siteData.name||'Farhan').split(' ')[0])}<span>.</span></a>
  <button class="icon-btn menu-btn" aria-label="Menu" onclick="document.querySelector('.navlinks').classList.toggle('open')">☰</button>
  <div class="navlinks">${links.map(([l,u])=>`<a class="${cur===u?'active':''}" href="${u}">${l}</a>`).join('')}</div>
  <button class="icon-btn" id="theme" aria-label="Change theme">Theme</button><a class="admin-btn" href="admin/">Admin</a></nav></header>`;
}
const footer=()=>`<footer><div>© <a href="money.html" tabindex="-1" aria-hidden="true" style="color:inherit;text-decoration:none;cursor:default;-webkit-tap-highlight-color:transparent">${new Date().getFullYear()}</a> ${esc(siteData.name)} · Made with care</div><div class="foot-links">${(siteData.socials||[]).map(s=>`<a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a>`).join('')}<a href="admin/">Admin</a></div></footer><div id="progress"></div><button id="top" aria-label="Back to top">↑</button>`;
const photo=()=>siteData.photo?`<img class="avatar" src="${esc(siteData.photo)}" alt="${esc(siteData.name)}">`:`<div class="avatar">${esc((siteData.name||'F').trim().charAt(0).toUpperCase())}</div>`;

function postCard(p){
  const url=`post.html?slug=${encodeURIComponent(p.slug||'')}`,t=plain(p.body);
  return `<article class="card reveal post-card">${p.cover?`<img class="cover" src="${esc(p.cover)}" alt="" loading="lazy">`:''}<div class="post-date">${esc((p.date||'').slice(0,10))} · ${readTime(p.body)} min read</div><h3><a href="${url}">${esc(p.title||'Untitled')}</a></h3><p class="muted">${esc(t.slice(0,150))}${t.length>150?'…':''}</p><div>${tagChips(p.tags)}</div><a href="${url}">Read post →</a></article>`;
}
const projectCard=p=>`<article class="card reveal proj">${p.image?`<img class="cover" src="${esc(p.image)}" alt="" loading="lazy">`:''}<h3>${esc(p.title)}</h3><p class="muted">${esc(p.description||'')}</p><div>${tagChips(p.tags)}</div>${p.link?`<a class="button" href="${esc(safeUrl(p.link))}" target="_blank" rel="noopener noreferrer">View project ↗</a>`:''}</article>`;
const statsBlock=()=>{
  const all=[{value:sortedPosts().length,label:'Blog posts'},{value:(siteData.socials||[]).length,label:'Social links'},...(siteData.stats||[])];
  return `<section class="stats reveal">${all.map(s=>`<div class="stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('')}</section>`;
};
const skillsBlock=()=>(siteData.skills||[]).length?`<section class="reveal"><h2 class="section-title">Skills</h2><div class="panel">${siteData.skills.map(s=>`<div class="skill"><div><span>${esc(s.name)}</span><span>${esc(s.level)}%</span></div><div class="bar"><i style="--w:${Math.min(100,+s.level||0)}%"></i></div></div>`).join('')}</div></section>`:'';
const timelineBlock=()=>(siteData.timeline||[]).length?`<section class="reveal"><h2 class="section-title">Journey</h2><div class="timeline">${siteData.timeline.map(t=>`<div class="t-item"><div class="post-date">${esc(t.year)}</div><h3>${esc(t.title)}</h3><p class="muted">${esc(t.text||'')}</p></div>`).join('')}</div></section>`:'';
const empty=m=>`<p class="muted">${m}</p>`;

/* ===== Attendance widget (home page) — set show:false to hide it ===== */
const ATT={show:true,url:'https://fhfqytpubeixinrygmyi.supabase.co',key:'sb_publishable_01Bp2oqptmLLM8lXr_nQeQ_yzEmv2RQ'};
async function attendanceWidget(){
  const box=document.getElementById('attw');if(!box)return;
  if(!ATT.show){box.remove();return;}
  try{
    const h={apikey:ATT.key};if(!ATT.key.startsWith('sb_'))h.Authorization='Bearer '+ATT.key;
    const r=await fetch(`${ATT.url}/rest/v1/attendance_state?id=eq.1&select=data`,{headers:h});
    if(!r.ok)throw 0;const rows=await r.json();if(!rows.length)throw 0;
    const S={start:'2026-09-24',target:75,baseAtt:0,baseTot:0,marks:{},holidays:{},...rows[0].data};
    const pad=n=>String(n).padStart(2,'0'),key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
    const t=new Date();t.setHours(0,0,0,0);const tk=key(t);let att=+S.baseAtt||0,tot=+S.baseTot||0;
    const[a,b,c]=S.start.split('-').map(Number);
    for(let d=new Date(a,b-1,c);d<=t;d.setDate(d.getDate()+1)){
      if(d.getDay()===5||d.getDay()===6||S.holidays[key(d)]!==undefined)continue;
      const k=key(d),m=S.marks[k];if(k===tk&&!m)continue;tot++;if(m==='p')att++;
    }
    const pct=tot?att/tot*100:0,T=+S.target||75,col=pct>=T?'var(--ok)':pct>=T-10?'var(--warn)':'var(--bad)';
    box.innerHTML=`<style>.att-widget{display:flex;align-items:center;gap:18px;padding:18px 22px;max-width:420px;border:1px solid var(--line);border-radius:14px;background:var(--sheet);color:var(--ink);text-decoration:none}.att-widget:hover{border-color:var(--accent);color:var(--ink)}.att-widget b{display:block;font:700 2rem/1.1 var(--head)}.att-widget span{display:block;font-weight:600}.att-widget small{color:var(--muted)}</style>
    <a class="att-widget" href="attendance-cloud.html"><svg viewBox="0 0 120 120" width="84" height="84"><circle cx="60" cy="60" r="52" fill="none" style="stroke:var(--grid)" stroke-width="10"/><circle cx="60" cy="60" r="52" fill="none" style="stroke:${col}" stroke-width="10" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="${326.7*(1-pct/100)}" transform="rotate(-90 60 60)"/></svg><div><b>${tot?pct.toFixed(1)+'%':'—'}</b><span>College attendance</span><small>${att} of ${tot} days · target ${T}%</small></div></a>`;
  }catch(e){box.remove();}
}

/* ===== Handy tools (home page): focus timer, attendance calculator, countdown ===== */
const toolsBlock=()=>siteData.showTools===false?'':`<section class="reveal" id="tools"><h2 class="section-title">Handy tools</h2><div class="panel tools">
  <div id="toolTabs" role="tablist"><button class="on" data-tab="focus">Focus timer</button><button data-tab="att">Attendance</button><button data-tab="cd">Countdown</button></div>
  <div class="tool on" id="t-focus">
    <div class="seg-s" id="ftModes"><button class="on" data-min="25">Focus</button><button data-min="5">Short break</button><button data-min="15">Long break</button></div>
    <div class="ft-time" id="ftTime">25:00</div><div class="meter"><i id="ftBar"></i></div>
    <div class="tool-row"><button class="button" id="ftGo">Start</button><button class="button secondary" id="ftReset">Reset</button><label class="inl">Minutes <input id="ftMin" type="number" min="1" max="180" value="25"></label></div>
    <p class="muted" id="ftInfo"></p>
  </div>
  <div class="tool" id="t-att">
    <p class="muted">Find out how many classes you can still miss, or how many you must attend in a row, to keep your target.</p>
    <div class="tool-grid"><label>Classes held<input id="aHeld" type="number" min="0" inputmode="numeric" placeholder="e.g. 40"></label><label>Classes attended<input id="aAtt" type="number" min="0" inputmode="numeric" placeholder="e.g. 34"></label><label>Target %<input id="aTgt" type="number" min="1" max="100" value="75"></label></div>
    <div class="result" id="aOut">Enter your numbers above.</div>
  </div>
  <div class="tool" id="t-cd">
    <div id="cdList"></div>
    <div class="tool-grid"><label>Title<input id="cdT" maxlength="40" placeholder="e.g. Midterm exam"></label><label>Date<input id="cdD" type="date"></label></div>
    <button class="button secondary" id="cdAdd">Add countdown</button>
    <p class="muted" style="font-size:.85rem;margin:10px 0 0">Countdowns you add here stay on this device only.</p>
  </div>
</div></section>`;

function initTools(){
  const q=s=>document.querySelector(s);if(!q('#tools'))return;
  q('#toolTabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;
    document.querySelectorAll('#toolTabs button').forEach(x=>x.classList.toggle('on',x===b));
    document.querySelectorAll('.tool').forEach(t=>t.classList.toggle('on',t.id==='t-'+b.dataset.tab));};
  initFocus();initAtt();initCd();
}

/* Focus timer (Pomodoro) */
function initFocus(){
  const q=s=>document.querySelector(s),pad=n=>String(n).padStart(2,'0'),baseTitle=document.title;
  let total=25*60,left=total,end=0,timer=null,isFocus=true,done=false;
  const day=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
  const sess=()=>{try{const v=JSON.parse(localStorage.getItem('tools.focus')||'{}');return v.d===day()?v.n:0}catch(e){return 0}};
  const addSess=()=>{try{localStorage.setItem('tools.focus',JSON.stringify({d:day(),n:sess()+1}))}catch(e){}};
  const fmt=s=>pad(Math.floor(s/60))+':'+pad(s%60);
  const draw=()=>{
    q('#ftTime').textContent=fmt(left);q('#ftBar').style.width=(100-left/total*100)+'%';
    q('#ftGo').textContent=timer?'Pause':(left<total?'Resume':'Start');
    q('#ftInfo').textContent=(done?'Time is up! ':'')+`Focus sessions finished today: ${sess()}`;
    document.title=timer?`${fmt(left)} · ${baseTitle}`:baseTitle;
  };
  const beep=()=>{try{const a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.value=.15;o.start();setTimeout(()=>{o.stop();a.close();},700);}catch(e){}};
  const stop=()=>{clearInterval(timer);timer=null};
  const setMin=m=>{stop();done=false;total=left=m*60;q('#ftMin').value=m;draw()};
  const tick=()=>{left=Math.max(0,Math.round((end-Date.now())/1000));
    if(left===0){stop();beep();if(isFocus)addSess();left=total;done=true;}
    draw();};
  q('#ftGo').onclick=()=>{done=false;if(timer){stop();draw();return}if(left<=0)left=total;end=Date.now()+left*1000;timer=setInterval(tick,250);draw()};
  q('#ftReset').onclick=()=>{stop();done=false;left=total;draw()};
  q('#ftModes').onclick=e=>{const b=e.target.closest('[data-min]');if(!b)return;
    document.querySelectorAll('#ftModes button').forEach(x=>x.classList.toggle('on',x===b));isFocus=b.dataset.min==='25';setMin(+b.dataset.min)};
  q('#ftMin').onchange=()=>setMin(Math.min(180,Math.max(1,parseInt(q('#ftMin').value)||25)));
  draw();
}

/* Attendance calculator (works for any student) */
function initAtt(){
  const q=s=>document.querySelector(s);
  const calc=()=>{
    const out=q('#aOut');
    if(q('#aHeld').value===''||q('#aAtt').value===''){out.textContent='Enter your numbers above.';return}
    const h=+q('#aHeld').value,a=+q('#aAtt').value,tp=Math.min(100,Math.max(1,+q('#aTgt').value||75));
    if(h<=0||a<0||a>h){out.textContent='Attended classes cannot be more than classes held.';return}
    const T=tp/100,pct=a/h*100;let tip;
    if(pct/100>=T){const k=Math.floor(a/T-h+1e-9);tip=k>0?`You can miss <b>${k}</b> more class${k>1?'es':''} and stay at ${tp}%.`:`Right at ${tp}% — don't miss the next class!`;}
    else if(T>=1)tip='Target is 100% — one absence is permanent.';
    else{const x=Math.ceil((T*h-a)/(1-T)-1e-9);tip=`Attend the next <b>${x}</b> class${x>1?'es':''} in a row to reach ${tp}%.`;}
    out.innerHTML=`<b class="big">${pct.toFixed(1)}%</b><span class="muted">${a} of ${h} classes</span><p>${tip}</p>`;
  };
  ['#aHeld','#aAtt','#aTgt'].forEach(i=>q(i).oninput=calc);
}

/* Countdown: dates set by the site owner (Admin) + the visitor's own, saved on their device */
function initCd(){
  const q=s=>document.querySelector(s);
  const mine=()=>{try{return JSON.parse(localStorage.getItem('tools.cd')||'[]')}catch(e){return[]}};
  const save=a=>{try{localStorage.setItem('tools.cd',JSON.stringify(a))}catch(e){}};
  const parts=s=>String(s).slice(0,10).split('-').map(Number);
  const days=s=>{const[y,m,d]=parts(s),t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(y,m-1,d)-t)/864e5)};
  const when=n=>n>1?`${n} days left`:n===1?'Tomorrow':n===0?'Today':`${-n} day${n<-1?'s':''} ago`;
  const draw=()=>{
    const site=(siteData.countdowns||[]).map(c=>({...c,own:false})),own=mine().map((c,i)=>({...c,own:true,i}));
    const all=[...site,...own].filter(c=>c.title&&c.date&&parts(c.date).every(Number.isFinite)).sort((a,b)=>days(a.date)-days(b.date));
    q('#cdList').innerHTML=all.map(c=>{const n=days(c.date),[y,m,d]=parts(c.date);
      return `<div class="cd-item${n<0?' past':''}"><div><b>${esc(c.title)}</b><span class="muted">${new Date(y,m-1,d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}</span></div><div class="cd-when"><strong>${when(n)}</strong>${c.own?`<button class="x" data-rm="${c.i}" aria-label="Remove">×</button>`:''}</div></div>`}).join('')||'<p class="muted">No countdowns yet. Add your next exam or event below.</p>';
  };
  q('#cdAdd').onclick=()=>{const t=q('#cdT').value.trim(),d=q('#cdD').value;if(!t||!d)return;const a=mine();a.push({title:t,date:d});save(a);q('#cdT').value='';q('#cdD').value='';draw();};
  q('#cdList').onclick=e=>{const b=e.target.closest('[data-rm]');if(!b)return;const a=mine();a.splice(+b.dataset.rm,1);save(a);draw();};
  draw();
}

function render(){
  const page=document.body.dataset.page,posts=sortedPosts();let c='';
  if(page==='home'){
    c=`<section class="hero"><div><div class="eyebrow">Welcome to my personal website</div><h1>Hello, I’m <span class="gradient">${esc(siteData.name)}</span></h1><p class="typed"><span id="type"></span><i class="caret"></i></p><p class="lead">${esc(siteData.tagline)}</p><a class="button" href="about.html">More about me</a> <a class="button secondary" href="blog.html">Read my blog</a></div>${photo()}</section>${statsBlock()}<section id="attw" class="reveal"></section>${toolsBlock()}
    ${(siteData.projects||[]).length?`<section><h2 class="section-title">Featured projects</h2><div class="grid">${siteData.projects.slice(0,2).map(projectCard).join('')}</div><p><a href="projects.html">All projects →</a></p></section>`:''}
    ${skillsBlock()}<section><h2 class="section-title">Latest from the blog</h2><div class="grid">${posts.slice(0,2).map(postCard).join('')||empty('New posts will appear here.')}</div></section>`;
  }else if(page==='about'){
    c=`<section class="page-head"><div class="eyebrow">A little introduction</div><h1>${esc(siteData.aboutTitle||'About Me')}</h1></section><section class="panel about">${photo()}<div class="post-body">${markdown(siteData.aboutText)}</div><p class="muted">${esc(siteData.location||'')}</p></section>${timelineBlock()}${skillsBlock()}`;
  }else if(page==='projects'){
    c=`<section class="page-head"><div class="eyebrow">Things I build</div><h1>Projects</h1></section><div class="grid">${(siteData.projects||[]).map(projectCard).join('')||empty('Projects coming soon.')}</div>`;
  }else if(page==='social'){
    c=`<section class="page-head"><div class="eyebrow">Find me online</div><h1>Social media</h1><p class="lead">Connect with me across the web.</p></section><div class="grid">${(siteData.socials||[]).map(s=>`<article class="card reveal"><h3>${esc(s.name)}</h3><p class="muted">${esc(s.label||'Connect with me')}</p><a class="button" href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer">Visit profile ↗</a></article>`).join('')||empty('Social links coming soon.')}</div>`;
  }else if(page==='blog'){
    const tags=[...new Set(posts.flatMap(p=>p.tags||[]))];
    c=`<section class="page-head"><div class="eyebrow">Notes, ideas & updates</div><h1>My blog</h1></section><input id="q" type="search" placeholder="Search posts…"><div class="chips" id="tags">${tags.map(t=>`<button class="chip" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div><div class="grid" id="plist"></div>`;
  }else if(page==='post'){
    const slug=new URLSearchParams(location.search).get('slug'),i=posts.findIndex(p=>p.slug===slug),p=posts[i];
    c=p?`<section class="page-head"><div class="post-date">${esc((p.date||'').slice(0,10))} · ${readTime(p.body)} min read</div><h1>${esc(p.title)}</h1><div>${tagChips(p.tags)}</div></section>${p.cover?`<img class="cover big" src="${esc(p.cover)}" alt="">`:''}<article class="panel post-body">${markdown(p.body)}</article><p><button class="button secondary" id="share">Share</button></p><div class="pn">${posts[i+1]?`<a href="post.html?slug=${encodeURIComponent(posts[i+1].slug)}">← ${esc(posts[i+1].title)}</a>`:'<span></span>'}${posts[i-1]?`<a href="post.html?slug=${encodeURIComponent(posts[i-1].slug)}">${esc(posts[i-1].title)} →</a>`:''}</div><p><a href="blog.html">← Back to blog</a></p>`:`<h1>Post not found</h1><a href="blog.html">Back to blog</a>`;
  }else if(page==='contact'){
    c=`<section class="page-head"><div class="eyebrow">Get in touch</div><h1>Contact</h1><p class="lead">Have a question or want to say hello?</p></section><div class="panel"><p><strong>Email:</strong> <a href="mailto:${esc(siteData.email)}">${esc(siteData.email)}</a> <button class="button secondary" id="copy">Copy</button></p><p><strong>Location:</strong> ${esc(siteData.location||'')}</p><p>${(siteData.socials||[]).map(s=>`<a class="pill" href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a>`).join('')}</p></div>`;
  }
  document.getElementById('app').innerHTML=nav()+`<main class="wrap">${c}</main>`+footer();
  if(page==='blog')blogFilter(posts);
  if(page==='home'){attendanceWidget();initTools();}
  wire();
}
function blogFilter(posts){
  let tag='';const q=document.getElementById('q'),box=document.getElementById('plist');
  const draw=()=>{const s=q.value.toLowerCase();const r=posts.filter(p=>(!tag||(p.tags||[]).includes(tag))&&(p.title+' '+plain(p.body)).toLowerCase().includes(s));box.innerHTML=r.map(postCard).join('')||empty('No posts found.');reveal();};
  q.oninput=draw;
  document.getElementById('tags').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;tag=tag===b.dataset.t?'':b.dataset.t;document.querySelectorAll('#tags .chip').forEach(x=>x.classList.toggle('on',x.dataset.t===tag));draw();};
  draw();
}
function reveal(){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12});
  document.querySelectorAll('.reveal:not(.in)').forEach(el=>io.observe(el));
}
function typer(){
  const el=document.getElementById('type'),r=siteData.roles||[];if(!el||!r.length)return;let i=0,j=0,d=false;
  (function tick(){const w=r[i];el.textContent=w.slice(0,j);if(!d&&j===w.length){d=true;return setTimeout(tick,1400);}if(d&&j===0){d=false;i=(i+1)%r.length;}j+=d?-1:1;setTimeout(tick,d?35:75);})();
}
function wire(){
  reveal();typer();
  const th=document.getElementById('theme');
  if(th){th.textContent=THEME_LABEL[document.documentElement.dataset.theme]||'Paper';th.onclick=()=>{const c=document.documentElement.dataset.theme,t=THEMES[(THEMES.indexOf(c)+1)%THEMES.length];setTheme(t);th.textContent=THEME_LABEL[t];};}
  const top=document.getElementById('top'),bar=document.getElementById('progress');
  top.onclick=()=>scrollTo({top:0,behavior:'smooth'});
  onscroll=()=>{const h=document.documentElement,p=h.scrollTop/((h.scrollHeight-h.clientHeight)||1);bar.style.width=(p*100)+'%';top.classList.toggle('show',h.scrollTop>400);};
  const sh=document.getElementById('share');if(sh)sh.onclick=async()=>{try{navigator.share?await navigator.share({title:document.title,url:location.href}):(await navigator.clipboard.writeText(location.href),sh.textContent='✓ Link copied');}catch(e){}};
  const cp=document.getElementById('copy');if(cp)cp.onclick=async()=>{try{await navigator.clipboard.writeText(siteData.email);cp.textContent='Copied ✓';}catch(e){}};
}
(async()=>{
  let savedTheme='light';try{savedTheme=localStorage.getItem('theme')||'light';}catch(e){}
  setTheme(THEMES.includes(savedTheme)?savedTheme:'light');
  siteData=await getData();
  /* The accent colour is fixed by the design (forest green), so siteData.accent is no longer applied. */
  render();
})();
