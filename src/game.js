const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
const overlay=document.querySelector('#overlay'),finish=document.querySelector('#finish'),settings=document.querySelector('#settings');
const speedEl=document.querySelector('#speed'),lapEl=document.querySelector('#lap'),timerEl=document.querySelector('#timer');
const defaults={accelerate:'w',brake:'s',left:'a',right:'d',handbrake:' ',boost:'Shift'};
let binds={...defaults},held=new Set(),running=false,finished=false,last=0,elapsed=0,lap=1,checkpoint=0;
const track={cx:0,cy:0,rx:0,ry:0,innerX:0,innerY:0};
const car={x:0,y:0,a:-Math.PI/2,v:0,steer:0,boost:100,off:false};
let width=1280,height=720,dpr=1;
function resize(){const r=canvas.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);width=canvas.width;height=canvas.height;ctx.setTransform(dpr,0,0,dpr,0,0);width=r.width;height=r.height;track.cx=width/2;track.cy=height/2;track.rx=Math.min(width*.39,height*.40);track.ry=Math.min(height*.39,width*.43);track.innerX=track.rx*.53;track.innerY=track.ry*.53;if(!running){car.x=track.cx;car.y=track.cy-track.ry*.78;car.a=0;}}
window.addEventListener('resize',resize);resize();
function ellipseHit(x,y,rx,ry){return ((x-track.cx)/rx)**2+((y-track.cy)/ry)**2<=1}
function onRoad(x,y){return ellipseHit(x,y,track.rx,track.ry)&&!ellipseHit(x,y,track.innerX,track.innerY)}
function drawTrack(){ctx.fillStyle='#477b45';ctx.fillRect(0,0,width,height);
 // subtle grass pattern
 ctx.globalAlpha=.12;for(let i=0;i<180;i++){const x=(i*97)%width,y=(i*173)%height;ctx.fillStyle=i%2?'#b4d38b':'#173e2a';ctx.fillRect(x,y,18,3)}ctx.globalAlpha=1;
 ctx.fillStyle='#313943';ctx.beginPath();ctx.ellipse(track.cx,track.cy,track.rx,track.ry,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#4b525b';ctx.beginPath();ctx.ellipse(track.cx,track.cy,track.rx*.94,track.ry*.94,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#477b45';ctx.beginPath();ctx.ellipse(track.cx,track.cy,track.innerX,track.innerY,0,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#e7e2cf';ctx.lineWidth=4;ctx.setLineDash([22,18]);ctx.beginPath();ctx.ellipse(track.cx,track.cy,(track.rx+track.innerX)/2,(track.ry+track.innerY)/2,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
 // start line
 const sx=track.cx,sy=track.cy-track.ry*.78;ctx.strokeStyle='#fff';ctx.lineWidth=5;for(let i=0;i<8;i++){ctx.fillStyle=i%2?'#111':'#fff';ctx.fillRect(sx-28+i*7,sy-13,7,26)}
 // trees
 for(let i=0;i<28;i++){const a=i/28*Math.PI*2,x=track.cx+Math.cos(a)*(track.rx+28),y=track.cy+Math.sin(a)*(track.ry+25);ctx.fillStyle='#244b2c';ctx.beginPath();ctx.arc(x,y,13,0,Math.PI*2);ctx.fill();ctx.fillStyle='#38743a';ctx.beginPath();ctx.arc(x-3,y-4,9,0,Math.PI*2);ctx.fill();}
}
function drawCar(){ctx.save();ctx.translate(car.x,car.y);ctx.rotate(car.a);ctx.fillStyle='#0005';ctx.fillRect(-18,-10,40,26);ctx.fillStyle='#bd2029';ctx.fillRect(-19,-12,38,24);ctx.fillStyle='#f2c84b';ctx.fillRect(-5,-10,15,20);ctx.fillStyle='#c8e5ee';ctx.fillRect(2,-8,8,16);ctx.fillStyle='#15191f';ctx.fillRect(-14,-16,9,5);ctx.fillRect(8,-16,9,5);ctx.fillRect(-14,11,9,5);ctx.fillRect(8,11,9,5);ctx.fillStyle='#fff4c9';ctx.fillRect(15,-8,4,5);ctx.fillRect(15,3,4,5);ctx.restore();}
function render(){ctx.clearRect(0,0,width,height);drawTrack();drawCar();}
function update(dt){if(!running)return;const accel=held.has(binds.accelerate),brake=held.has(binds.brake),left=held.has(binds.left),right=held.has(binds.right),hand=held.has(binds.handbrake),boost=held.has(binds.boost);
 if(accel)car.v+=dt*300;else car.v*=Math.pow(.985,dt*60);
 if(brake)car.v-=dt*(car.v>0?440:180);if(boost&&car.boost>0&&accel){car.v+=dt*220;car.boost=Math.max(0,car.boost-dt*28)}else car.boost=Math.min(100,car.boost+dt*9);
 car.v=Math.max(-120,Math.min(car.v,boost?540:390));const steer=(right?1:0)-(left?1:0);const grip=hand?.75:1;car.a+=steer*dt*(1.9+Math.min(Math.abs(car.v)/190,1.8))*Math.sign(car.v||1)*grip;
 car.x+=Math.cos(car.a)*car.v*dt;car.y+=Math.sin(car.a)*car.v*dt;
 if(!onRoad(car.x,car.y)){car.v*=Math.pow(.94,dt*60);car.x-=Math.cos(car.a)*car.v*dt*.3;car.y-=Math.sin(car.a)*car.v*dt*.3;}
 // Track progress: count crossing the start line in the correct direction.
 const angle=Math.atan2((car.y-track.cy)/track.ry,(car.x-track.cx)/track.rx);const p=(angle+Math.PI*2)%(Math.PI*2);
 if(checkpoint>5.7&&p<.15&&car.v>40){lap++;if(lap>3){running=false;finished=true;document.querySelector('#result').textContent='Time: '+formatTime(elapsed);finish.classList.remove('hidden')}lapEl.textContent='LAP '+Math.min(lap,3)+' / 3';}
 checkpoint=p;
 elapsed+=dt;speedEl.textContent=Math.round(Math.abs(car.v)*.42)+' km/h';timerEl.textContent=formatTime(elapsed);
}
function formatTime(t){const m=Math.floor(t/60),s=(t%60).toFixed(1).padStart(4,'0');return String(m).padStart(2,'0')+':'+s}
function frame(t){const dt=Math.min((t-last)/1000||0,.04);last=t;update(dt);render();requestAnimationFrame(frame)}requestAnimationFrame(frame);
function start(){car.x=track.cx;car.y=track.cy-track.ry*.78;car.a=0;car.v=0;car.boost=100;lap=1;checkpoint=0;elapsed=0;running=true;finished=false;overlay.classList.add('hidden');finish.classList.add('hidden');lapEl.textContent='LAP 1 / 3'}
document.querySelector('#start').onclick=start;document.querySelector('#again').onclick=start;
function openSettings(){renderKeys();settings.showModal()}
document.querySelector('#controls-open').onclick=openSettings;document.querySelector('#controls-footer').onclick=openSettings;
function renderKeys(){const root=document.querySelector('#key-list');root.replaceChildren();for(const [action,key] of Object.entries(binds)){const row=document.createElement('div');row.className='key-row';const label=document.createElement('span');label.textContent=({accelerate:'Accelerate',brake:'Brake / reverse',left:'Steer left',right:'Steer right',handbrake:'Handbrake',boost:'Boost'})[action];const btn=document.createElement('button');btn.className='secondary';btn.textContent=key===' '?'SPACE':key.toUpperCase();btn.onclick=()=>{btn.textContent='PRESS KEY';const handler=e=>{e.preventDefault();binds[action]=e.key===' '?' ':e.key.length===1?e.key.toLowerCase():e.key;window.removeEventListener('keydown',handler);renderKeys()};window.addEventListener('keydown',handler,{once:true})};row.append(label,btn);root.append(row)}}
document.querySelector('#reset-keys').onclick=()=>{binds={...defaults};renderKeys()};
window.addEventListener('keydown',e=>{if(settings.open)return;const k=e.key===' '?' ':e.key.length===1?e.key.toLowerCase():e.key;if(Object.values(binds).includes(k)){e.preventDefault();held.add(k)}});
window.addEventListener('keyup',e=>{const k=e.key===' '?' ':e.key.length===1?e.key.toLowerCase():e.key;held.delete(k)});
window.addEventListener('blur',()=>held.clear());
