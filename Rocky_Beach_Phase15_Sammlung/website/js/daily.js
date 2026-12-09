/* Fall des Tages – eigene Umsetzung (kein Spotle-Code, kein Branding). */
(function(){'use strict';
const MAX=10,KEY='rocky-beach-daily-v1',TZ='Europe/Berlin',HINT_AT=[5,8],ARCH=50;
let clock=()=>typeof window.RB_NOW==='function'?window.RB_NOW():new Date(),store={games:{},assigned:{}};
const ymd=(d=clock())=>d.toLocaleDateString('sv-SE',{timeZone:TZ});
const addDays=(s,n)=>new Date(Date.parse(s+'T12:00:00Z')+n*864e5).toISOString().slice(0,10);
const norm=v=>String(v).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const pad=n=>String(n).padStart(3,'0');
function load(){try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.games)store={games:o.games,assigned:o.assigned||{}}}catch{}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}}
const items=()=>(window.PUZZLE_DATA&&window.PUZZLE_DATA.items)||{},sched=()=>window.PUZZLE_SCHEDULE||{};
const arr=v=>v==null||v===''?null:Array.isArray(v)?v.filter(Boolean):[v];
function episode(n){const c=(window.RB_CATALOG?window.RB_CATALOG():[]).find(e=>e.n===n);if(!c)return null;const t=ymd(),rel=!c.announced&&!(c.date&&c.date>t),m=items()[n]||{};
 return{n,title:c.title,rel,year:m.year??(rel&&c.date?+c.date.slice(0,4):null),author:arr(m.author),type:arr(m.type),place:arr(m.place),crime:arr(m.crime),object:m.object||null,minutes:m.minutes??null,theme:arr(m.theme),characters:arr(m.characters),mystery:arr(m.mystery),illustrator:arr(m.illustrator),sources:arr(m.sources)}}
const COLS=[{id:'n',label:'Folge',k:'num',get:e=>e.n,fmt:pad,near:10,w:['höher','tiefer']},
{id:'year',label:'Jahr',k:'num',get:e=>e.year,near:5,w:['später','früher']},
{id:'author',label:'Autor/in',k:'set',get:e=>e.author},{id:'type',label:'Art des Falles',k:'set',get:e=>e.type},
{id:'place',label:'Handlungsort',k:'set',get:e=>e.place},{id:'crime',label:'Verbrechen',k:'set',get:e=>e.crime},
{id:'minutes',label:'Laufzeit',k:'num',get:e=>e.minutes,fmt:v=>v+' min',near:10,w:['länger','kürzer']},
{id:'theme',label:'Themen',k:'set',get:e=>e.theme},{id:'characters',label:'Nebenfiguren',k:'set',get:e=>e.characters},{id:'mystery',label:'Mystery',k:'set',get:e=>e.mystery},{id:'illustrator',label:'Coverillustration',k:'set',get:e=>e.illustrator}];
const empty=v=>v==null||(Array.isArray(v)&&!v.length);
function cell(c,g,s){const gv=c.get(g),sv=c.get(s),b={id:c.id,label:c.label,value:empty(gv)?'?':Array.isArray(gv)?gv.join(', '):c.fmt?c.fmt(gv):String(gv)};
 if(empty(gv)||empty(sv))return{...b,k:'unknown',text:'? unbekannt'};
 if(c.k==='num'){const d=sv-gv;if(!d)return{...b,k:'exact',text:'✓ gleich'};const nah=Math.abs(d)<=c.near;return{...b,k:nah?'near':'far',dir:d>0?'up':'down',text:(d>0?'▲ ':'▼ ')+c.w[d>0?0:1]+(nah?' · nah':'')}}
 const gs=new Set(gv.map(norm)),ss=new Set(sv.map(norm)),i=[...gs].filter(x=>ss.has(x)).length;
 if(i===gs.size&&i===ss.size)return{...b,k:'exact',text:'✓ gleich'};return i?{...b,k:'near',text:'≈ teilweise'}:{...b,k:'far',text:'✕ anders'}}
const compare=(g,s)=>COLS.map(c=>cell(c,g,s));
const hasPuzzle=d=>store.assigned[d]!=null||sched()[d]!=null;
function secretFor(d){let id=store.assigned[d];if(id==null){id=sched()[d];if(id==null)return null;store.assigned[d]=id;save()}return episode(id)}
const playable=d=>{const t=ymd();return d<=t&&d>=addDays(t,-(ARCH-1))&&hasPuzzle(d)};
const peek=d=>store.games[d]||{guesses:[],hints:[],outcome:null,playedOn:null};
function submit(d,n){if(!playable(d))return{ok:false,msg:'Für diesen Tag ist kein Rätsel spielbar.'};const s=secretFor(d);if(!s)return{ok:false,msg:'Rätseldaten fehlen.'};
 let g=store.games[d];if(g&&g.outcome)return{ok:false,msg:'Dieses Rätsel ist bereits beendet.'};
 const e=episode(n);if(!e||!e.rel)return{ok:false,msg:'Diese Folge kann nicht getippt werden.'};
 if(g&&g.guesses.includes(n))return{ok:false,msg:'Diese Folge hast du schon getippt.'};
 g=store.games[d]=g||{guesses:[],hints:[],outcome:null,playedOn:null};g.guesses.push(n);
 if(n===s.n)g.outcome='won';else if(g.guesses.length>=MAX)g.outcome='lost';if(g.outcome)g.playedOn=ymd();save();return{ok:true,outcome:g.outcome}}
function hint(d,i){const g=store.games[d];if(!g||g.outcome||g.guesses.length<HINT_AT[i])return false;g.hints[i]=true;save();return true}
function hintText(s,i){if(i===0)return s.object?'Zentrales Objekt: '+s.object:'Für diese Folge ist kein zentrales Objekt hinterlegt.';
 const w=s.title.trim().split(/\s+/);return 'Der Titel besteht aus '+w.length+' Wörtern und '+s.title.replace(/[^A-Za-zÄÖÜäöüß]/g,'').length+' Buchstaben.'}
function stats(){const gs=Object.entries(store.games).filter(([,g])=>g.outcome),won=gs.filter(([,g])=>g.outcome==='won');
 const days=new Set(won.filter(([d,g])=>g.playedOn===d).map(([d])=>d)),t=ymd();let cur=0,x=days.has(t)?t:addDays(t,-1);while(days.has(x)){cur++;x=addDays(x,-1)}
 let max=0,run=0,prev=null;[...days].sort().forEach(d=>{run=prev&&addDays(prev,1)===d?run+1:1;max=Math.max(max,run);prev=d});
 return{played:gs.length,won:won.length,rate:gs.length?Math.round(100*won.length/gs.length):0,avg:won.length?won.reduce((a,[,g])=>a+g.guesses.length,0)/won.length:null,streak:cur,best:max}}
function archive(filter='all'){const t=ymd(),out=[];for(let i=0;i<ARCH;i++){const d=addDays(t,-i);if(!hasPuzzle(d))continue;const g=peek(d),st=g.outcome||'open';
 if(filter==='played'&&!g.outcome)continue;if(filter==='open'&&g.outcome)continue;out.push({date:d,status:st,tries:g.guesses.length})}return out}
/* ---------- Oberfläche ---------- */
const h=(t,c,x,...k)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;k.forEach(y=>y&&e.append(y));return e};
const V={date:null,pending:null,filter:'all',anim:-1,msg:'',list:[],active:-1};let R={};
const longDate=d=>new Date(d+'T12:00:00Z').toLocaleDateString('de-DE',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long'});
function matches(q){const raw=q.trim().replace(/^folge\s*/i,'');if(!raw)return[];const g=new Set(peek(V.date).guesses);
 const all=(window.RB_CATALOG?window.RB_CATALOG():[]).map(c=>episode(c.n)).filter(e=>e&&e.rel&&!g.has(e.n));
 if(/^\d+$/.test(raw)){const n=+raw;return all.filter(e=>e.n===n||String(e.n).startsWith(raw)).sort((a,b)=>(b.n===n)-(a.n===n)||a.n-b.n).slice(0,8)}
 const t=norm(raw).split(' ').filter(Boolean);return all.filter(e=>t.every(x=>norm(e.title).includes(x))).slice(0,8)}
function renderList(){R.list.replaceChildren();R.input.setAttribute('aria-expanded',String(V.list.length>0));V.list.forEach((e,i)=>{const li=h('li','opt'+(i===V.active?' on':''),pad(e.n)+' · '+e.title);li.id='dopt'+i;li.setAttribute('role','option');li.setAttribute('aria-selected',String(i===V.active));li.onpointerdown=ev=>{ev.preventDefault();pick(e)};R.list.append(li)})}
function pick(e){V.pending=e.n;R.input.value=pad(e.n)+' · '+e.title;V.list=[];V.active=-1;renderList();R.go.disabled=false}
function doSubmit(){if(V.pending==null)return;const r=submit(V.date,V.pending);V.msg=r.ok?'':r.msg;if(r.ok)V.anim=peek(V.date).guesses.length-1;V.pending=null;R.input.value='';R.go.disabled=true;V.list=[];renderList();update()}
function boardRow(n,s,idx){const e=episode(n),row=h('div','grow'+(idx===V.anim?' new':'')),hd=h('div','ghead',pad(e.n)+' · '+e.title),grid=h('div','gcells');
 compare(e,s).forEach((c,i)=>{const d=h('div','gc '+c.k);d.style.setProperty('--i',i);d.setAttribute('aria-label',c.label+': '+c.value+', '+c.text);d.append(h('span','gl',c.label),h('strong','gv',c.value),h('span','gt',c.text));grid.append(d)});row.append(hd,grid);return row}
function update(){const d=V.date,g=peek(d),s=secretFor(d),ok=playable(d),fin=!!g.outcome,t=ymd();
 R.title.textContent=longDate(d)+(d===t?' · heute':'');R.counter.textContent=ok?'Versuch '+Math.min(g.guesses.length+(fin?0:1),MAX)+' von '+MAX:'';
 const hasData=Object.keys(items()).length>0;R.info.textContent=!hasData?'Die Rätseldaten sind noch nicht eingespielt. Sobald data/puzzle.js und data/schedule.js erzeugt sind, geht es los.':!ok?'Für diesen Tag liegt kein spielbares Rätsel vor.':fin?'':'Rate die geheime Folge. Grün: gleiche erfasste Merkmale · Gelb: Überschneidung oder nah · Grau: abweichend · ?: Daten fehlen. Inhaltsmerkmale sind redaktionelle, noch nicht vollständige Schlagwörter.';
 R.form.hidden=!ok||fin;R.msg.textContent=V.msg;R.board.replaceChildren(...(s?g.guesses.map((n,i)=>boardRow(n,s,i)):[]));
 R.hints.replaceChildren();if(ok&&s)HINT_AT.forEach((at,i)=>{if(g.hints[i])R.hints.append(h('p','hint','Hinweis '+(i+1)+': '+hintText(s,i)));else if(!fin){const b=h('button','btn','Hinweis '+(i+1)+(g.guesses.length>=at?' anzeigen':' (ab '+at+' Versuchen)'));b.disabled=g.guesses.length<at;b.onclick=()=>{hint(d,i);update()};R.hints.append(b)}});
 R.result.replaceChildren();if(fin&&s){const w=g.outcome==='won',box=h('div','result '+(w?'won':'lost'));box.append(h('h3',null,w?'Gelöst in '+g.guesses.length+' von '+MAX+' Versuchen!':'Leider nicht gelöst. Die Lösung:'));
 const cv=h('div','rescover');if(window.RB_COVER)cv.append(window.RB_COVER(s,false));box.append(cv,h('div','restitle',pad(s.n)+' · '+s.title),h('div','resmeta',[s.year,(s.author||[]).join(' & ')].filter(Boolean).join(' · ')));if(s.sources){const links=h('div','quickhint','Quellen zur Handlung: ');s.sources.forEach((url,i)=>{const a=h('a',null,(i?' · ':'')+'Quelle '+(i+1));a.href=url;a.target='_blank';a.rel='noopener noreferrer';links.append(a)});box.append(links)}R.result.append(box)}
 const st=stats(),vals=[['Gespielt',st.played],['Gewonnen',st.won],['Quote',st.rate+' %'],['Ø Versuche',st.avg==null?'—':st.avg.toLocaleString('de-DE',{maximumFractionDigits:1})],['Serie',st.streak],['Beste Serie',st.best]];
 R.stats.replaceChildren(...vals.map(([l,v])=>h('div','stat',null,h('div','small',l),h('div','big',String(v)))));
 R.filters.replaceChildren(...[['all','Alle'],['played','Gespielt'],['open','Offen']].map(([k,l])=>{const b=h('button','filter'+(V.filter===k?' active':''),l);b.onclick=()=>{V.filter=k;update()};return b}));
 const ar=archive(V.filter);R.arch.replaceChildren(...(ar.length?ar.map(a=>{const b=h('button','aitem'+(a.date===d?' on':''),null,h('span',null,longDate(a.date)),h('span','small',a.status==='won'?'✓ gelöst ('+a.tries+'/'+MAX+')':a.status==='lost'?'✕ nicht gelöst':a.tries?'läuft ('+a.tries+'/'+MAX+')':'offen'));b.onclick=()=>{V.date=a.date;V.msg='';V.anim=-1;V.pending=null;V.list=[];V.active=-1;R.input.value='';R.go.disabled=true;renderList();update()};return b}):[h('p','quickhint','Keine Einträge.')]))}
function mount(){const root=document.getElementById('dailyView');if(!root)return;load();V.date=ymd();
 R.title=h('h2');R.counter=h('div','small');R.info=h('p','quickhint');R.input=h('input');R.input.type='search';R.input.autocomplete='off';R.input.placeholder='Nummer oder Titel tippen …';R.input.setAttribute('role','combobox');R.input.setAttribute('aria-label','Folge raten');R.input.setAttribute('aria-expanded','false');R.input.setAttribute('aria-controls','dlist');
 R.list=h('ul','dlist');R.list.id='dlist';R.list.setAttribute('role','listbox');R.go=h('button','btn','Tippen');R.go.type='button';R.go.disabled=true;R.go.onclick=doSubmit;R.msg=h('p','dmsg');R.msg.setAttribute('role','status');
 R.form=h('div','dform',null,h('div','dbar',null,R.input,R.go),R.list);R.board=h('div','gboard');R.hints=h('div','dhints');R.result=h('div');R.stats=h('div','stats');R.filters=h('div','filters');R.arch=h('div','alist');
 R.input.oninput=()=>{V.pending=null;R.go.disabled=true;V.list=matches(R.input.value);V.active=V.list.length?0:-1;renderList()};
 R.input.onkeydown=ev=>{if(ev.key==='ArrowDown'&&V.list.length){ev.preventDefault();V.active=(V.active+1)%V.list.length;renderList()}else if(ev.key==='ArrowUp'&&V.list.length){ev.preventDefault();V.active=(V.active-1+V.list.length)%V.list.length;renderList()}else if(ev.key==='Escape'){V.list=[];renderList()}else if(ev.key==='Enter'){ev.preventDefault();if(V.pending!=null)doSubmit();else if(V.list[V.active])pick(V.list[V.active])}};
 root.append(h('section','daily',null,h('div','small','Fall des Tages'),R.title,R.counter,R.info,R.form,R.msg,R.board,R.hints,R.result),h('section',null,null,h('div','small','Bilanz'),h('h2',null,'Deine Statistik'),R.stats),h('section',null,null,h('div','small','Archiv · letzte '+ARCH+' Tage'),h('h2',null,'Frühere Fälle'),R.filters,R.arch));
 const tc=document.getElementById('tabCollection'),td=document.getElementById('tabDaily'),col=document.getElementById('collectionView');
 function show(v){const d=v==='daily';col.hidden=d;root.hidden=!d;tc.setAttribute('aria-pressed',String(!d));td.setAttribute('aria-pressed',String(d));try{history.replaceState(null,'',d?'#fall':location.pathname+location.search)}catch{}if(d)update()}
 tc.onclick=()=>show('collection');td.onclick=()=>show('daily');if(location.hash==='#fall')show('daily');else update();
 let seen=ymd();const tick=()=>{const n=ymd();if(n!==seen){const was=V.date===seen;seen=n;if(was){V.date=n;V.msg='Neuer Fall verfügbar!';V.anim=-1;V.pending=null;V.list=[];V.active=-1;R.input.value='';R.go.disabled=true;renderList()}update()}};setInterval(tick,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()})}
window.Daily={core:{compare,episode,submit,hint,stats,archive,secretFor,playable,ymd,addDays,peek,reload:load,reset(){store={games:{},assigned:{}}}},setClock(f){clock=f},mount};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
