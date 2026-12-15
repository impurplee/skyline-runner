import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let S={};try{S=JSON.parse(localStorage.getItem('sr')||'{}')}catch{}
S.best??=0;S.bolts??=0;S.skin??=0;S.sound??=true;S.owned??=[0];
const save=()=>{try{localStorage.setItem('sr',JSON.stringify(S))}catch{}};
const SKINS=[0x4fc3f7,0xff7043,0x9ccc65,0xffd54f,0xba68c8];
try{screen.orientation.lock('landscape').catch(()=>{})}catch{}
// audio (synthesized)
let ac;function sfx(f,d=.1,t='square',v=.15,sl=0){if(!S.sound)return;try{ac??=new(window.AudioContext||window.webkitAudioContext)();const n=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.setValueAtTime(f,n);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+sl),n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start();o.stop(n+d)}catch{}}
// scene
const R=new THREE.WebGLRenderer({antialias:false});R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.shadowMap.enabled=true;document.body.prepend(R.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(65,16/9,.1,200);
const rs=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',rs);rs();
{const c=document.createElement('canvas');c.width=2;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#1a2a6c');g.addColorStop(1,'#fdbb2d');x.fillStyle=g;x.fillRect(0,0,2,256);scene.background=new THREE.CanvasTexture(c)}
scene.fog=new THREE.Fog(0xe8a860,30,110);
scene.add(new THREE.HemisphereLight(0xbfd8ff,0x553322,.8));
const sun=new THREE.DirectionalLight(0xfff0d0,1.6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,far:80});scene.add(sun,sun.target);
// tiles
const tiles=[];const reshape=t=>t.children.slice(1).forEach(b=>{const h=4+Math.random()*12;b.scale.y=h;b.position.set(b.userData.s*12.5,h/2-.5,0)});
for(let i=0;i<8;i++){const t=new THREE.Group(),f=new THREE.Mesh(new THREE.BoxGeometry(16,1,20),new THREE.MeshStandardMaterial({color:i%2?0x37474f:0x455a64}));f.position.y=-.5;f.receiveShadow=true;t.add(f);
for(const s of[-1,1]){const b=new THREE.Mesh(new THREE.BoxGeometry(8,1,18),new THREE.MeshStandardMaterial({color:0x263238}));b.castShadow=b.receiveShadow=true;b.userData.s=s;t.add(b)}
reshape(t);t.position.z=10-i*20;scene.add(t);tiles.push(t)}
// player: procedural fallback, swapped for GLB if present
const P=new THREE.Group();scene.add(P);
const pmat=new THREE.MeshStandardMaterial({color:SKINS[S.skin]});
let proc=new THREE.Group();{const b=new THREE.Mesh(new THREE.CapsuleGeometry(.4,.8,4,8),pmat),h=new THREE.Mesh(new THREE.SphereGeometry(.3,12,8),new THREE.MeshStandardMaterial({color:0xffffff}));b.position.y=.9;h.position.y=1.8;b.castShadow=h.castShadow=true;proc.add(b,h)}P.add(proc);
const pm=[];let mixer,cur;const acts={},TPL={},L=new GLTFLoader();
const opt=(n,cb)=>L.load(`assets/models/${n}.glb`,cb,undefined,()=>{});
opt('player',g=>{const m=g.scene;m.rotation.y=Math.PI;m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;o.material=o.material.clone();o.material.color.copy(pmat.color);pm.push(o.material)}});P.remove(proc);proc=m;P.add(m);mixer=new THREE.AnimationMixer(m);g.animations.forEach(c=>acts[c.name.toLowerCase()]=mixer.clipAction(c));play('idle')});
['obstacle','crystal','enemy'].forEach(n=>opt(n,g=>TPL[n]=g.scene));
const AL={idle:['idle_foldarms_loop','idle'],run:['walk_carry_loop','run','walk'],jump:['ninjajump_start','jump'],dash:['sword_dash','dash'],hit:['hit_knockback','hit'],death:['death']};
function play(n){let a;for(const k of AL[n]||[n]){a=acts[k]||Object.entries(acts).find(([c])=>c.includes(k))?.[1];if(a)break}if(!a||a===cur)return;const once=/jump|dash|hit|death/.test(n);a.reset().setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=true;a.timeScale=n=='run'?1.6:1;a.fadeIn(.2).play();cur?.fadeOut(.2);cur=a}
const GEO={obstacle:new THREE.BoxGeometry(1.6,1.2,1.2),crystal:new THREE.OctahedronGeometry(.45),enemy:new THREE.ConeGeometry(.6,1.4,6)},COL={obstacle:0x8d6e63,crystal:0x40c4ff,enemy:0xe53935},Y={obstacle:.6,crystal:1.2,enemy:.7};
function mk(t){let m;if(TPL[t])m=TPL[t].clone();else{m=new THREE.Mesh(GEO[t],new THREE.MeshStandardMaterial({color:COL[t],emissive:t=='crystal'?0x0a6fa0:0}))}m.traverse(o=>{if(o.isMesh)o.castShadow=true});return m}
// particles
const PG=new THREE.SphereGeometry(.12,6,4),pt=[];
function burst(p,c,n=10){for(let i=0;i<n;i++){const m=new THREE.Mesh(PG,new THREE.MeshBasicMaterial({color:c}));m.position.copy(p);m.userData={v:new THREE.Vector3((Math.random()-.5)*6,Math.random()*5,(Math.random()-.5)*6),l:.6};scene.add(m);pt.push(m)}}
function fx(dt){for(let i=pt.length-1;i>=0;i--){const m=pt[i],u=m.userData;u.l-=dt;u.v.y-=15*dt;m.position.addScaledVector(u.v,dt);m.scale.setScalar(Math.max(.01,u.l*1.6));if(u.l<=0){scene.remove(m);m.material.dispose();pt.splice(i,1)}}}
// input
const joy={x:0,y:0,id:null,ox:0,oy:0},K={w:0,a:0,s:0,d:0},zl=$('zl'),J=$('joy'),Jk=$('knob');
zl.addEventListener('pointerdown',e=>{joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;J.style.display='block';J.style.left=e.clientX-50+'px';J.style.top=e.clientY-50+'px';zl.setPointerCapture(e.pointerId)});
zl.addEventListener('pointermove',e=>{if(e.pointerId!==joy.id)return;let dx=e.clientX-joy.ox,dy=e.clientY-joy.oy;const d=Math.hypot(dx,dy),m=45;if(d>m){dx*=m/d;dy*=m/d}joy.x=dx/m;joy.y=dy/m;Jk.style.transform=`translate(${dx}px,${dy}px)`});
const up=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;J.style.display='none';Jk.style.transform=''}};zl.addEventListener('pointerup',up);zl.addEventListener('pointercancel',up);
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k in K)K[k]=1;if(k==' ')jump();if(k=='shift')dash();if(k=='escape'||k=='p')setPause(st=='play')});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k in K)K[k]=0});
// state
let st='menu',g,ents=[];
const mkG=()=>({x:0,y:0,vy:0,z:0,hp:3,score:0,combo:0,bolts:0,dist:0,dash:0,jcd:0,dcd:0,inv:0,hitT:0,stop:0,shake:0,next:-20,t:0,air:false});g=mkG();
const show=id=>{['menu','pause','over'].forEach(k=>$(k).classList.toggle('on',k==id));$('hud').classList.toggle('on',st=='play'||st=='pause')};
function setSt(s,o){st=s;show(o)}
function menu(){st='menu';show('menu');$('mb').textContent=`Best ${Math.floor(S.best)}  ·  ⚡ ${S.bolts}`;$('snd').textContent=S.sound?'🔊 Sound':'🔇 Muted';
$('sk').innerHTML='';SKINS.forEach((c,i)=>{const own=S.owned.includes(i),b=document.createElement('button');b.className='sw'+(S.skin==i?' sel':'');b.style.background='#'+c.toString(16).padStart(6,'0');b.textContent=own?'':i*20+'⚡';b.onclick=()=>{if(!own){if(S.bolts<i*20)return;S.bolts-=i*20;S.owned.push(i)}S.skin=i;pmat.color.setHex(c);pm.forEach(x=>x.color.setHex(c));save();menu()};$('sk').append(b)});
g=mkG();clearEnts();P.position.set(0,0,0);play('idle')}
function clearEnts(){ents.forEach(e=>scene.remove(e.m));ents=[]}
function start(){clearEnts();g=mkG();P.position.set(0,0,0);setSt('play',null)}
const setPause=p=>{if(p&&st=='play')setSt('pause','pause');else if(!p&&st=='pause')setSt('play',null)};
function over(){setSt('over','over');S.bolts+=g.bolts;const nb=g.score>S.best;S.best=Math.max(S.best,g.score);save();sfx(200,.6,'sawtooth',.2,-150);$('os').innerHTML=`Score ${Math.floor(g.score)}${nb?' 🏆 NEW BEST':''}<br>Best ${Math.floor(S.best)}<br>⚡ +${g.bolts} bolts`;play('death')}
$('play').onclick=start;$('rp').onclick=start;$('rt').onclick=start;$('rs').onclick=()=>setPause(false);$('qt').onclick=menu;$('mn').onclick=menu;$('pb').onclick=()=>setPause(true);
$('snd').onclick=()=>{S.sound=!S.sound;save();menu()};
$('jb').addEventListener('pointerdown',jump);$('db').addEventListener('pointerdown',dash);
function jump(){if(st=='play'&&g.y<=.01&&g.jcd<=0){g.vy=11;g.jcd=.5;sfx(400,.2,'square',.15,500);burst(P.position,0xffffff,6)}}
function dash(){if(st=='play'&&g.dcd<=0){g.dash=.3;g.dcd=1.6;g.inv=Math.max(g.inv,.3);g.shake=.3;sfx(150,.25,'sawtooth',.2,400)}}
function hit(){if(g.inv>0)return;g.hp--;g.combo=0;g.inv=1.2;g.hitT=.5;g.stop=.09;g.shake=.8;sfx(90,.3,'sawtooth',.25,-40);burst(P.position,0xff5252,14);if(g.hp<=0)over()}
function spawn(z){const r=Math.random(),w=1+Math.floor(g.dist/250),x=(Math.random()-.5)*12;
if(r<.4)add('obstacle',x,z,.9);else if(r<.8||w<2)for(let i=0;i<3;i++)add('crystal',x,z-i*2.2,.7);else add('enemy',x,z,.8)}
function add(t,x,z,r){const m=mk(t);m.position.set(x,Y[t],z);scene.add(m);ents.push({t,m,r})}
function update(dt){if(g.stop>0){g.stop-=dt;return}
g.t+=dt;const wave=1+Math.floor(g.dist/250),base=12+wave*1.5;
for(const k of['dash','jcd','dcd','inv','hitT'])g[k]=Math.max(0,g[k]-dt);
const ix=clamp(joy.x+K.d-K.a,-1,1),iy=clamp(joy.y+K.s-K.w,-1,1);
g.x=clamp(g.x+ix*10*dt,-7,7);const v=base*(1-iy*.3)*(g.dash>0?2.4:1);g.z-=v*dt;g.dist=-g.z;
g.vy-=30*dt;g.y+=g.vy*dt;if(g.y<=0){if(g.air){burst(P.position,0xcccccc,5);g.air=false}g.y=0;g.vy=0}else g.air=true;
P.position.set(g.x,g.y,g.z);proc.rotation.z=-ix*.3;if(!mixer)proc.scale.y=1+(g.y>0?0:Math.sin(g.t*14)*.05);P.visible=g.inv<=0||Math.floor(g.t*20)%2==0;
if(mixer)play(g.hitT>0?'hit':g.dash>0?'dash':g.y>.05?'jump':'run');
const mult=1+Math.floor(g.combo/5);g.score+=v*dt*.1*mult;
while(g.next>g.z-90){spawn(g.next);g.next-=6+Math.random()*8}
for(const e of ents){const m=e.m,p=m.position;if(e.t=='crystal')m.rotation.y+=dt*3;if(e.t=='enemy'){p.x+=Math.sign(g.x-p.x)*2.5*dt;p.z+=4*dt}
if(e.dead||Math.abs(p.z-g.z)>1.2||Math.abs(p.x-g.x)>e.r+.5)continue;
if(e.t=='crystal'){e.dead=1;g.bolts++;g.combo++;g.score+=10*mult;sfx(800,.12,'triangle',.2,600);burst(p,0x40c4ff,8)}
else if(g.dash>0||(e.t=='obstacle'&&g.y>1.1)){if(g.dash>0){e.dead=1;g.combo++;g.score+=25*mult;g.shake=.4;sfx(300,.15,'square',.2,-200);burst(p,COL[e.t],12)}}
else{e.dead=1;burst(p,COL[e.t],10);hit()}}
ents=ents.filter(e=>{const k=!e.dead&&e.m.position.z<g.z+12;if(!k)scene.remove(e.m);return k});
for(const t of tiles)if(t.position.z>g.z+30){t.position.z-=160;reshape(t)}
$('sc').textContent=`Score ${Math.floor(g.score)}`;$('wv').textContent=`Wave ${wave} · ${Math.floor(g.dist)}m`;$('hp').textContent='♥'.repeat(Math.max(0,g.hp))+(g.inv>0?' ✦':'');$('cb').textContent=g.combo>1?`Combo ${g.combo} · x${mult}`:'';
$('jb').style.setProperty('--p',g.jcd/.5*100);$('db').style.setProperty('--p',g.dcd/1.6*100)}
let last=performance.now();
R.setAnimationLoop(now=>{const dt=Math.min(.05,(now-last)/1000);last=now;if(st=='play')update(dt);fx(dt);mixer?.update(dt);
const px=P.position.x*.7;cam.position.lerp(new THREE.Vector3(px,5.5,P.position.z+9),.12);
if(g.shake>0){cam.position.x+=(Math.random()-.5)*g.shake;cam.position.y+=(Math.random()-.5)*g.shake;g.shake=Math.max(0,g.shake-dt*2.5)}
cam.lookAt(px,1.5,P.position.z-6);cam.fov+=((g.dash>0?88:65)-cam.fov)*.15;cam.updateProjectionMatrix();
sun.position.set(P.position.x+10,25,P.position.z+10);sun.target.position.copy(P.position);R.render(scene,cam)});
menu();
