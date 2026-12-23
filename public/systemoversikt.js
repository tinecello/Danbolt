(function(){
const root=document.getElementById('kirkelydpakken-systemoversikt'),drawing=root.querySelector('.system-drawing'),svg=drawing.querySelector('.connections');
const panel=root.querySelector('.panel-screen'),panelGroup=root.querySelector('.panel-group'),proc=root.querySelector('.processor'),micro=root.querySelector('.microphones'),amp=root.querySelector('.amplifier'),speaker=root.querySelector('.speakers'),box=root.querySelector('.package-frame');
const control=svg.querySelector('.control-path'),audio=['.audio-a','.audio-b','.audio-c'].map(s=>svg.querySelector(s)),controlDot=svg.querySelector('.control-dot'),audioDot=svg.querySelector('.audio-dot'),button=root.querySelector('.motion-toggle');
const image=new Image(),canvas=root.querySelector('.actual-panel');image.onload=()=>canvas.getContext('2d').drawImage(image,0,0,1026,576);image.src='/bilder/stange-betjeningspanel-1026.jpg';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let running=false,elapsed=0,last=0,frame=0,inView=false,userPaused=false;
function rect(el){const r=el.getBoundingClientRect(),b=drawing.getBoundingClientRect();return{x:r.x-b.x,y:r.y-b.y,w:r.width,h:r.height};}
function draw(){const p=rect(panel),g=rect(panelGroup),c=rect(proc),m=rect(micro),a=rect(amp),s=rect(speaker),mobile=matchMedia('(max-width:600px)').matches;
box.style.left=(Math.min(g.x,c.x)-14)+'px';box.style.top=(g.y-22)+'px';box.style.width=(Math.max(g.x+g.w,c.x+c.w)-Math.min(g.x,c.x)+28)+'px';box.style.height=(c.y+c.h-g.y+36)+'px';
svg.setAttribute('viewBox',`0 0 ${drawing.clientWidth} ${drawing.clientHeight}`);
control.setAttribute('d',`M${p.x+p.w/2} ${p.y+p.h} V${c.y}`);
audio[0].setAttribute('d',`M${m.x+m.w} ${m.y+m.h/2} H${c.x}`);
audio[1].setAttribute('d',mobile?`M${c.x+c.w/2} ${c.y+c.h} V${a.y}`:`M${c.x+c.w} ${c.y+c.h/2} H${a.x}`);
audio[2].setAttribute('d',`M${a.x+a.w/2} ${a.y+a.h} V${s.y}`);render(elapsed);}
function point(dot,path,t){const p=path.getPointAtLength(path.getTotalLength()*Math.max(0,Math.min(1,t)));dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y);}
function render(t){
const phase=(t/3600+.16)%1;
controlDot.setAttribute('opacity',reduced.matches?'0':String(Math.min(1,phase*9,(1-phase)*9)));point(controlDot,control,phase);
for(let n=0;n<audio.length;n++){
const part=(t/3000+n*.27+.18)%1,dot=audioDots[n];
dot.setAttribute('opacity',reduced.matches?'0':String(Math.min(1,part*9,(1-part)*9)));point(dot,audio[n],part);
}}
function tick(now){if(!running)return;if(last)elapsed+=now-last;last=now;render(elapsed);frame=requestAnimationFrame(tick);}
function sync(){
const shouldRun=inView&&!userPaused&&!reduced.matches&&!document.hidden;
button.hidden=reduced.matches;button.textContent=userPaused?'Fortsett bevegelse':'Pause bevegelse';button.setAttribute('aria-pressed',String(userPaused));
if(shouldRun&&!running){running=true;last=0;frame=requestAnimationFrame(tick);}
else if(!shouldRun&&running){running=false;cancelAnimationFrame(frame);last=0;}
if(reduced.matches)render(0);
}
button.addEventListener('click',()=>{userPaused=!userPaused;sync();});
reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync();},{threshold:0,rootMargin:'80px 0px'}).observe(drawing);
const audioDots=[audioDot];for(let n=1;n<3;n++){const dot=audioDot.cloneNode(true);svg.appendChild(dot);audioDots.push(dot);}
new ResizeObserver(draw).observe(drawing);document.fonts?.ready.then(draw);draw();sync();
})();
