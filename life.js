// 동물: 단면을 이어 붙여 만든 몸에 정점 색을 입히고, 사는 곳에 맞춰 움직인다.
import * as T from './three.min.js'
import {origin,hash,toX,toZ} from './world.js'
import {birdMesh} from './bird.js'
import {bat as batMesh,turtle,manta,dugong,whale,crest} from './beast.js'
import {rig,live,seaAt} from './rig.js'
const V=(x,y,z)=>new T.Vector3(x,y,z)
const C=h=>new T.Color(h)
// st: [z,y,반폭,반높이,윗색,아랫색]
export function loft(st,seg=14,sub=3,noise=.06){const P=[],K=[],N=[],I=[];const S=[];const cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)
 for(let i=0;i<st.length-1;i++)for(let s=0;s<sub;s++){const t=s/sub,g=k=>cr((st[i-1]||st[i])[k],st[i][k],st[i+1][k],(st[i+2]||st[i+1])[k],t);S.push([g(0),g(1),Math.max(.001,g(2)),Math.max(.001,g(3)),C(st[i][4]).lerp(C(st[i+1][4]),t),C(st[i][5]??st[i][4]).lerp(C(st[i+1][5]??st[i+1][4]),t)])}
 const e=st.at(-1);S.push([e[0],e[1],e[2],e[3],C(e[4]),C(e[5]??e[4])])
 S.forEach((q,i)=>{for(let j=0;j<=seg;j++){const a=j/seg*6.28318,y=Math.cos(a);P.push(Math.sin(a)*q[2],q[1]+y*q[3],q[0]);const k=q[5].clone().lerp(q[4],T.MathUtils.smoothstep(y,-.5,.35));const n=1+(hash(i*3,j%seg)-.5)*noise*2;K.push(k.r*n,k.g*n,k.b*n);if(i&&j){const b=i*(seg+1)+j,c=b-seg-1;I.push(c-1,b-1,b,c-1,b,c)}}})
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();return g}
const M=(r=.8)=>new T.MeshStandardMaterial({vertexColors:true,roughness:r,side:T.DoubleSide})
const mesh=(g,m)=>{const o=new T.Mesh(g,m);o.castShadow=true;return o}
export function plate(pts,col,th=.01,c2){ // 납작한 날개/지느러미: 윤곽점 [x,z]
 const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])));const g=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelSize:th*.6,bevelThickness:th*.6,bevelSegments:1,curveSegments:3});g.rotateX(Math.PI/2);const n=g.attributes.position,k=[];const a=C(col),b=C(c2??col);let mx=0;for(let i=0;i<n.count;i++)mx=Math.max(mx,Math.abs(n.getX(i)));for(let i=0;i<n.count;i++){const q=a.clone().lerp(b,Math.abs(n.getX(i))/mx);k.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(k,3));return g}
function limb(a,b,r0,r1,col,m){const g=new T.CylinderGeometry(r1,r0,a.distanceTo(b),7);const k=C(col),q=[];for(let i=0;i<g.attributes.position.count;i++)q.push(k.r,k.g,k.b);g.setAttribute('color',new T.Float32BufferAttribute(q,3));const o=mesh(g,m);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o}
function eye(g,x,y,z,r,c=0x120a06){for(const s of[-1,1]){const e=new T.Mesh(new T.SphereGeometry(r,10,8),new T.MeshStandardMaterial({color:c,roughness:.12}));e.position.set(s*x,y,z);g.add(e)}}
function legs(g,m,y,z,w,col,foot){const L=[];for(const s of[-1,1]){const p=new T.Group();p.position.set(s*w,y,z);p.add(limb(V(0,0,0),V(0,-y*.48,-.03),.016,.011,col,m),limb(V(0,-y*.48,-.03),V(0,-y+.012,.012),.010,.009,col,m));for(const a of[-.55,0,.55,3.14])p.add(limb(V(0,-y+.01,.01),V(Math.sin(a)*foot,-y+.006,.01+Math.cos(a)*foot),.007,.003,col,m));g.add(p);L.push(p)}return L}
const B={
// 이름난 새들. 걸음과 볏은 아래 update가 움직인다
 bird(k,p,form='ground'){const g=birdMesh({k,form,p}),o=new T.Group;o.add(g);for(const c of g.children){if(c.userData.role=='wing')c.visible=false}o.traverse(c=>{if(c.isMesh)c.castShadow=true});o.userData={legs:g.children.filter(c=>c.userData.role=='leg')};return o},
 kagu(){const o=B.bird('kagu',{L:.56,c:[0xb8c0c6,0xe0e4e6,0xccd2d6,0xa4adb4,0x9aa4ac,0xd8502a,0xd0482a],b:[3,.15],t:.2,lg:.33,nk:.05}),c=crest();c.scale.setScalar(1.5);c.position.set(0,.335,.07);o.add(c);o.userData.crest=c;return o},
 notou(){return B.bird('notou',{L:.5,c:[0x4d585c,0x7c3828,0x6a767a,0x465054,0x23282c,0xb83a24,0xa83325],b:[0,.06],t:.28,lg:.15})},
 crow(){return B.bird('crow',{L:.42,c:[0x10121a,0x12141e,0x0f1118,0x0e1018,0x0c0e14,0x1a1a1c,0x141416],b:[3,.1],t:.34,lg:.17})},
 bat(){const g=batMesh({k:'foxbat',p:{L:.27,sp:.45,c:[0x3c2a20,0x9a6434]}}),W=g.children.filter(c=>c.userData.role=='wing');g.userData={wings:W.map(w=>[w,null,w.userData.s])};return g},
 turtle,manta,dugong,whale,
 krait(){const g=new T.Group,S=[];const n=46;for(let i=0;i<=n;i++){const t=i/n,b=(i>>1)%2&&i<n-2,c=b?0x10131a:i>n-5?0xd9c24a:0x9fb0bd;S.push([(t-.5)*1.05,0,t<.06?.004+t*.12:t>.96?.011:.014,t<.06?.02:t>.96?.011:.016,c,b?0x10131a:0xe3d89a])}const q=loft(S,8,2,0);const p=Float32Array.from(q.attributes.position.array);g.add(mesh(q,M(.4)));g.userData={snake:[q,p]};return g},
}
export {B as HAND}
const KIND={kagu:'walk',notou:'walk',crow:'walk',bat:'fly',turtle:'swim',manta:'swim',krait:'swim',dugong:'swim',whale:'whale'}
const JT={kagu:'bird',notou:'bird',crow:'bird',bat:'bat',whale:'sea',dugong:'sea'}
const SPD={kagu:.45,notou:.16,crow:.3,turtle:.6,manta:1.3,krait:.4,dugong:.8}
const SIZE={kagu:1,notou:1,crow:1,bat:1.6,turtle:1,manta:1,krait:1,dugong:1,whale:1}
export const radius={kagu:.35,notou:.3,crow:.22,bat:.5,turtle:.6,manta:1.9,krait:.5,dugong:1.4,whale:6.5}
export class Life{
 constructor(w,scene,list){this.w=w;this.scene=scene;this.list=list.map(l=>({...l,x:toX(l.lon),z:toZ(l.lat),a:null}));this.animals=[]}
 place(s){const w=this.w,k=KIND[s.k],out=[],need=s.n||3;for(let i=0;i<900&&out.length<need;i++){const r=(s.r0||18)+(s.r||160)*Math.sqrt(i/900),a=hash(i,s.x|0)*6.283,x=s.x+Math.cos(a)*r,z=s.z+Math.sin(a)*r,h=w.height(x,z);if(out.some(o=>Math.hypot(o.x-x,o.z-z)<(k=='whale'?60:7)))continue;
   if(k=='walk'&&h>1.5&&w.slope(x,z)<.5)out.push({x,z});if(k=='fly'&&h>0)out.push({x,z});if(k=='swim'&&h<-1.6&&h>-26)out.push({x,z});if(k=='whale'&&h<-10)out.push({x,z})}return out}
 kill(o){o.dead=1;this.scene.remove(o.m);this.animals=this.animals.filter(q=>q!=o)}
 // 맞아서 떨어진 동물
 fall(o,dt){o.down+=dt;if(o.down>300)return this.kill(o);const g=Math.max(-.1,this.w.height(o.x,o.z))+.06;o.vf=(o.vf||0)+9*dt;o.y=Math.max(g,o.y-o.vf*dt);o.m.position.set(o.x-origin.x,o.y,o.z-origin.z);o.m.rotation.set(0,o.yaw,Math.min(1.5,o.down*3),'YXZ')}
 update(dt,t,px,pz,loaded){for(const s of this.list){const d=Math.hypot(s.x-px,s.z-pz);if(!s.a&&d<(s.k=='whale'?5500:2200)&&loaded(s.x,s.z)){s.a=this.place(s).map((p,i)=>{const m=B[s.k]();if(JT[s.k])rig(m,JT[s.k],JT[s.k]=='bird'?m.children[0]:m);m.scale.setScalar(SIZE[s.k]*(.92+.16*hash(i,7)));this.scene.add(m);const o={...p,hx:p.x,hz:p.z,k:s.k,m,yaw:hash(i,s.x|0)*6.28,t:hash(i,9)*20,go:0,i,y:null};this.animals.push(o);return o})}
   else if(s.a&&d>7000){for(const o of s.a){this.scene.remove(o.m);o.m.traverse(c=>{c.geometry?.dispose()})}this.animals=this.animals.filter(o=>!s.a.includes(o));s.a=null}}
  for(const o of this.animals){if(o.down)continue;const u=o.m.userData,k=KIND[o.k];o.t+=dt;const dp=Math.hypot(o.x-px,o.z-pz);let p=0,r=0
   if(k=='walk'){const ph=o.t%9;let sp=ph<4?SPD[o.k]:0;if(dp<3){sp=SPD[o.k]*3.5;const w=Math.atan2(o.x-px,o.z-pz);o.yaw+=Math.atan2(Math.sin(w-o.yaw),Math.cos(w-o.yaw))*dt*4}else if(ph<4)o.yaw+=Math.sin(o.t*.7+o.i)*dt*.9;if(Math.hypot(o.x-o.hx,o.z-o.hz)>14&&dp>3){const w=Math.atan2(o.hx-o.x,o.hz-o.z);o.yaw+=Math.atan2(Math.sin(w-o.yaw),Math.cos(w-o.yaw))*dt*2}
    const nx=o.x+Math.sin(o.yaw)*sp*dt,nz=o.z+Math.cos(o.yaw)*sp*dt;if(this.w.height(nx,nz)>1){o.x=nx;o.z=nz}else o.yaw+=dt*2;o.y=this.w.height(o.x,o.z);o.go+=sp*dt;const e=(ph-5)*1.3,w=e-Math.floor(e),pk=!sp&&ph>5&&dp>4&&hash(Math.floor(o.t/9)*7+Math.floor(e),o.i)>.3?(w<.3?w/.3:w<.6?1-.35*Math.abs(Math.sin((w-.3)*22)):Math.max(0,1-(w-.6)/.3)):0,g=Math.atan2(px-o.x,pz-o.z)-o.yaw;if(o.m.rg){const a=live(o.m.rg,o,dt,{sp,sc:o.m.scale.x*o.m.children[0].scale.x,d:dp,lk:Math.atan2(Math.sin(g),Math.cos(g)),peck:pk});p=a.pit||0;o.bob=a.bob||0;if(u.crest&&!u.crest0){u.crest0=u.crest.position.clone()}if(u.crest){const h=o.m.rg.b.rH.value;u.crest.visible=true;u.crest.position.copy(u.crest0);const R=o.m.rg,y0=R.b.rQ.value.x*o.m.children[0].scale.x,z0=R.b.rQ.value.y*o.m.children[0].scale.x;u.crest.position.sub(V(0,y0,z0)).applyEuler(new T.Euler(h.x,h.y,h.z,'YXZ')).add(V(0,y0,z0+h.w*o.m.children[0].scale.x));o.cx=h}}if(u.crest){o.ce=(o.ce??.1)+((dp<7?.95:.1)-(o.ce??.1))*Math.min(1,dt*6);u.crest.rotation.set(-.9+o.ce+(o.cx?.x||0),o.cx?.y||0,0,'YXZ')}}
   else if(k=='fly'){const R=14+o.i*5,q=o.t*.32+o.i*2;o.x=o.hx+Math.cos(q)*R;o.z=o.hz+Math.sin(q)*R*.8;o.y=Math.max(0,this.w.height(o.hx,o.hz))+15+o.i*2.4+Math.sin(o.t*.6)*2;o.yaw=-q;r=.35;if(o.m.rg){const a=live(o.m.rg,o,dt,{up:1,fq:o.t*8+o.i,am:.65,d:dp});r=a.rol||0}for(const[a,b,s]of u.wings){const f=Math.sin(o.t*8+o.i);a.rotation.z=s*(f*.65+.1);if(b)b.rotation.z=s*(Math.sin(o.t*8+o.i-.8)*.5)}}
   else if(k=='swim'){const q=o.t*SPD[o.k]/(9+o.i*3)+o.i*2,R=9+o.i*3;const x=o.hx+Math.cos(q)*R,z=o.hz+Math.sin(q)*R*.7,h=this.w.height(x,z);o.yaw=Math.atan2(-Math.sin(q),Math.cos(q)*.7);o.x=x;o.z=z;const top=o.k=='manta'?-1.1:-.45,want=Math.min(top,Math.max(h+.5,o.k=='krait'?h*.5:Math.max(h*.55,-4)+Math.sin(o.t*.25+o.i)*.8));o.y=o.y==null?want:o.y+(want-o.y)*Math.min(1,dt*.7);r=.12}
   else{const q=o.t*.02+o.i*2,c=(o.t+o.i*7)%26;o.x=o.hx+Math.cos(q)*70;o.z=o.hz+Math.sin(q)*70;o.yaw=Math.atan2(-Math.sin(q),Math.cos(q));const s=Math.sin(c/26*6.283);o.y=-1.9+s*1.5;p=-Math.cos(c/26*6.283)*.12}
   if(u.fl)for(const[a,s,k2]of u.fl)a.rotation.y=s*Math.sin(o.t*(o.k=='whale'?.5:1.7))*.45*k2,a.rotation.x=Math.cos(o.t*1.7)*.35*k2;if(u.tail){const R=o.m.rg;if(R){const w=o.k=='whale';live(R,o,dt,{fq:w?.95:2.1,am:w?.03:.035,d:Math.min(dp,60)});const z0=u.tz??=u.tail.position.z,q=seaAt(R,z0);u.tail.position.y=q[0];u.tail.rotation.x=q[1]+.22*Math.sin(R.b.rW.value.y-1)}}
   if(u.wave&&dp<150){const[g,b]=u.wave,a=g.attributes.position;for(let i=0;i<a.count;i++){const x=b[i*3];a.array[i*3+1]=b[i*3+1]+Math.sin(o.t*1.9-Math.abs(x)*1.1)*.28*Math.abs(x)**1.4*.5}a.needsUpdate=true}
   if(u.snake&&dp<80){const[g,b]=u.snake,a=g.attributes.position;for(let i=0;i<a.count;i++){const z=b[i*3+2];a.array[i*3]=b[i*3]+Math.sin(z*9+o.t*4)*.07*(.4-z*.5+.3)}a.needsUpdate=true}
   o.m.position.set(o.x-origin.x,o.y+(o.bob||0),o.z-origin.z);o.m.rotation.set(p,o.yaw,r,'YXZ')}}
}
