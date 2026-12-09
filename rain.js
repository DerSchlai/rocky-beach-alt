/* Fragezeichen-Regen: dezent, hinter dem Inhalt, pausiert bei verstecktem Tab, respektiert "Bewegung reduzieren". */
(function(){
const KEY='rocky-beach-rain',cv=document.getElementById('rain'),btn=document.getElementById('rainToggle');
if(!cv||!btn)return;
const ctx=cv.getContext('2d'),cols=['245,245,247','250,87,93','121,170,255'];
const mq=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');
let on=true,raf=0,last=0,drops=[],W=0,H=0,dpr=1;
try{const s=localStorage.getItem(KEY);if(s!==null)on=s!=='0'}catch{}
const reduced=()=>!!(mq&&mq.matches);
function rnd(a,b){return a+Math.random()*(b-a)}
function make(init){return{x:rnd(0,W),y:init?rnd(-H*.1,H):rnd(-80,-20),v:rnd(18,55),s:rnd(16,44),r:rnd(-.4,.4),w:rnd(-.25,.25),a:rnd(.05,.16),c:cols[Math.floor(Math.random()*3)]}}
function size(){dpr=Math.min(window.devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);const n=W<600?20:38;while(drops.length<n)drops.push(make(true));drops.length=n}
function frame(t){raf=requestAnimationFrame(frame);const dt=Math.min((t-last)/1000||0,.1);last=t;ctx.clearRect(0,0,W,H);
for(const d of drops){d.y+=d.v*dt;d.x+=d.w*d.v*dt*.3;if(d.y>H+60)Object.assign(d,make(false));ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.r);ctx.font='800 '+d.s+'px system-ui,sans-serif';ctx.fillStyle='rgba('+d.c+','+d.a+')';ctx.fillText('?',0,0);ctx.restore()}}
function stop(){cancelAnimationFrame(raf);raf=0;ctx.clearRect(0,0,W,H)}
function start(){if(!raf&&on&&!reduced()&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame)}}
function label(){const r=reduced();btn.textContent='Regen: '+(r?'Aus (System)':on?'An':'Aus');btn.setAttribute('aria-pressed',String(on&&!r));btn.disabled=r}
btn.onclick=()=>{on=!on;try{localStorage.setItem(KEY,on?'1':'0')}catch{}label();on?start():stop()};
document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
addEventListener('resize',()=>{size()});
if(mq&&mq.addEventListener)mq.addEventListener('change',()=>{label();reduced()?stop():start()});
size();label();start();
})();
