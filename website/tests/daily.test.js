// Testlauf: node tests/daily.test.js  (benötigt: npm i jsdom). Nutzt ERFUNDENE Testdaten nur im Temp-Ordner, nie im Paket.
const {JSDOM}=require('jsdom'),vm=require('vm'),fs=require('fs'),os=require('os'),path=require('path'),cp=require('child_process');
const SRC=path.resolve(__dirname,'..');let pass=0,fail=0;
const ok=(c,m)=>{c?pass++:(fail++,console.log('  FEHLER:',m))};
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rb-'));cp.execSync(`cp -r "${SRC}/." "${tmp}/"`);
const serie=n=>({serie:Array.from({length:n},(_,i)=>{const k=i+1,y=1979+Math.floor(k/2);const e={nummer:k,titel:'T'+k,veröffentlichungsdatum:y+'-03-01',gesamtdauer:(60+k%20)*60000};if(k%7)e.autor=k%5===0?'Autor A & Autor B':'Autor '+'ABC'[k%3];return e})});
const build=(n,extra='')=>{fs.writeFileSync(tmp+'/Serie.json',JSON.stringify(serie(n)).replace(/^\[/,'{"serie":[').replace(/\]$/,']}'));return cp.execSync(`python3 "${tmp}/tools/build_puzzle_data.py" "${tmp}/Serie.json" --today 2026-12-09 --days 30 ${extra}`).toString()};
fs.writeFileSync(tmp+'/data/schedule.js','window.PUZZLE_SCHEDULE={};\n');fs.writeFileSync(tmp+'/data/puzzle.js','window.PUZZLE_DATA={version:0,items:{}};\n');
console.log('Werkzeug:',build(60).trim());
const sch1=fs.readFileSync(tmp+'/data/schedule.js','utf8');build(60);ok(fs.readFileSync(tmp+'/data/schedule.js','utf8')===sch1,'Spielplan nicht idempotent');
build(90);const sch2=fs.readFileSync(tmp+'/data/schedule.js','utf8'),m=s=>JSON.parse(s.match(/=(\{.*\});/s)[1]);
ok(Object.entries(m(sch1)).every(([k,v])=>m(sch2)[k]===v),'Katalog-Update ändert bestehende Tage');
const pd=fs.readFileSync(tmp+'/data/puzzle.js','utf8');ok(pd.includes('"author"')&&pd.includes('"year"'),'puzzle.js ohne Autor/Jahr');
async function boot(now){const dom=new JSDOM(fs.readFileSync(tmp+'/index.html','utf8').replace(/<script src="[^"]*"><\/script>/g,''),{runScripts:'outside-only',url:'https://x.test/',pretendToBeVisual:true});
 await new Promise(r=>dom.window.addEventListener('load',r));const w=dom.window;w.fetch=()=>Promise.reject(new Error('offline'));w.AbortSignal.timeout=()=>undefined;w.RB_NOW=()=>new Date(now.v);
 const c=dom.getInternalVMContext();for(const f of['data/catalog.js','data/puzzle.js','data/schedule.js','js/app.js','js/daily.js'])new vm.Script(fs.readFileSync(tmp+'/'+f,'utf8')).runInContext(c);return w}
(async()=>{const now={v:'2026-12-09T10:00:00Z'};let w=await boot(now),D=()=>w.Daily.core,T='2026-12-09';
// 1 Vergleich
const E=n=>D().episode(n),cmp=(g,s)=>Object.fromEntries(D().compare(g,s).map(c=>[c.id,c]));
let a=cmp({...E(10),year:1990},{...E(14),year:1999,author:['X'],place:['Wüste','Küste']});
ok(a.n.k==='near'&&a.n.dir==='up'&&/höher/.test(a.n.text),'Nummer nah/höher');ok(cmp(E(10),{...E(50)}).n.k==='far','Nummer fern');ok(cmp(E(10),E(10)).n.k==='exact','Nummer exakt');
ok(a.year.k==='far'&&a.year.dir==='up'&&/später/.test(a.year.text),'Jahr fern/später');ok(cmp({...E(10),year:1995},{...E(14),year:1999}).year.k==='near','Jahr nah ±5');
ok(cmp({...E(10),place:['Küste']},{...E(14),place:['Wüste','Küste']}).place.k==='near','Set teilweise');ok(cmp({...E(10),place:['A']},{...E(14),place:['A']}).place.k==='exact','Set gleich');ok(cmp({...E(10),place:['A']},{...E(14),place:['B']}).place.k==='far','Set anders');
ok(a.type.k==='unknown'&&/unbekannt/.test(a.type.text),'unbekannte Metadaten neutral');
ok(cmp({...E(10),minutes:60},{...E(14),minutes:65}).minutes.k==='near','Laufzeit nah');ok(cmp({...E(10),theme:['Kunst']},{...E(14),theme:['Kunst','Technik']}).theme.k==='near','Themen teilweise');ok(cmp({...E(10),mystery:null},{...E(14),mystery:['Spuk']}).mystery.k==='unknown','Mystery unbekannt');
// 2 Tageswechsel
const y=v=>{now.v=v;return D().ymd()};ok(y('2026-12-09T22:59:59Z')==='2026-12-09'&&y('2026-12-09T23:00:00Z')==='2026-12-10','Wechsel Winterzeit 00:00 Berlin');ok(y('2027-06-30T21:59:59Z')==='2027-06-30'&&y('2027-06-30T22:00:00Z')==='2027-07-01','Wechsel Sommerzeit');now.v='2026-12-09T10:00:00Z';
// 3 Spielverlauf
const S=D().secretFor(T);ok(!!S,'Rätsel für heute vorhanden');const wrong=[];for(let n=1;n<=60&&wrong.length<12;n++)if(n!==S.n&&E(n).rel)wrong.push(n);
ok(D().submit(T,wrong[0]).ok,'erster Tipp');ok(!D().submit(T,wrong[0]).ok,'doppelter Tipp abgelehnt');ok(D().peek(T).guesses.length===1,'Duplikat zählt nicht');
ok(!D().hint(T,0),'Hinweis 1 vor Versuch 5 gesperrt');for(let i=1;i<4;i++)D().submit(T,wrong[i]);ok(!D().hint(T,0),'nach 4 Tipps noch gesperrt');D().submit(T,wrong[4]);ok(D().hint(T,0),'Hinweis 1 nach 5');ok(!D().hint(T,1),'Hinweis 2 vor 8 gesperrt');
for(let i=5;i<8;i++)D().submit(T,wrong[i]);ok(D().hint(T,1),'Hinweis 2 nach 8');D().submit(T,wrong[8]);const r10=D().submit(T,wrong[9]);
ok(r10.outcome==='lost'&&D().peek(T).guesses.length===10,'nach 10 Tipps verloren');ok(!D().submit(T,wrong[10]).ok&&D().peek(T).guesses.length===10,'kein 11. Tipp');
let st=D().stats();ok(st.played===1&&st.won===0&&st.rate===0,'Statistik nach Niederlage');
w.Daily.core.reload();ok(D().stats().played===1,'Reload zählt nicht doppelt');ok(D().secretFor(T).n===S.n,'Lösung nach Reload gleich');
// 4 Sieg + Streak (Original-Tag gespielt)
const Y='2026-12-08';now.v='2026-12-08T10:00:00Z';const SY=D().secretFor(Y);ok(D().submit(Y,SY.n).outcome==='won','Sieg mit 1 Versuch');now.v='2026-12-09T10:00:00Z';
const T2='2026-12-07';const S2=D().secretFor(T2);ok(D().playable(T2),'Archiv-Tag spielbar');D().submit(T2,S2.n);
const st2=D().stats();ok(st2.played===3&&st2.won===2,'Statistik 3 gespielt/2 gewonnen');ok(st2.streak===1,'Streak zählt nur am Tag selbst gespielte Siege (gestern=1)');
// 5 Archiv
ok(D().archive('all').length===50,'Archiv 50 Tage');ok(D().archive('played').length===3&&D().archive('open').length===47,'Archiv-Filter');ok(!D().playable('2026-10-01')&&!D().playable('2026-12-10'),'außerhalb Archiv/Zukunft nicht spielbar');
// 6 Oberfläche (frischer Browser)
now.v='2026-12-09T10:00:00Z';w=await boot(now);const d=w.document;d.getElementById('tabDaily').click();ok(!d.getElementById('dailyView').hidden&&d.getElementById('collectionView').hidden,'Tab-Wechsel');
const inp=d.querySelector('#dailyView input'),go=[...d.querySelectorAll('#dailyView .dbar button')][0];const S3=D().secretFor(T);
ok(d.querySelector('#dailyView .result')===null,'keine Lösung vor Spielende');ok(!d.getElementById('dailyView').textContent.includes(S3.title),'Lösungstitel nicht im DOM vor Ende');
inp.value='1';inp.dispatchEvent(new w.Event('input'));ok(d.querySelectorAll('#dailyView .opt').length>0,'Autocomplete zeigt Treffer');
inp.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter'}));ok(!go.disabled,'Auswahl per Enter');inp.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter'}));ok(d.querySelectorAll('#dailyView .grow').length===1&&d.querySelectorAll('#dailyView .gc').length===11,'Tipp erzeugt Zeile mit 11 Hinweisen');
ok(!!d.querySelector('#dailyView .gt')&&[...d.querySelectorAll('#dailyView .gt')].every(x=>x.textContent.trim().length>1),'Hinweise haben Text zusätzlich zur Farbe');
console.log(`\n${pass} bestanden, ${fail} fehlgeschlagen`);process.exit(fail?1:0)})();
