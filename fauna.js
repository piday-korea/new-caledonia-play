// 섬 전체에 사는 동물: 자료(species.js)의 몸 치수와 색으로 모형을 만들고, 서식지와 밤낮에 맞춰 나타나게 한다.
import * as T from './three.min.js'
import {origin,hash,toLon,toLat} from './world.js'
import {loft,plate} from './life.js'
import {WILD} from './species.js'
import {fishMesh} from './fish.js'
import {birdMesh} from './bird.js'
import {quad,bat,dolphin,lizard,frog,snake,ray} from './beast.js'
import {butterfly,dragonfly,bee,bug,snail,crab} from './insect.js'
import {sea} from './seabed.js'
const V=(x,y,z)=>new T.Vector3(x,y,z),C=h=>new T.Color(h),TAU=6.28318,{sin,cos,max,min,abs,hypot,atan2,PI}=Math
const MAT={};const M=(r=.8)=>MAT[r]||=new T.MeshStandardMaterial({vertexColors:true,roughness:r,side:T.DoubleSide})
const GL=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.15,transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false})
function tint(g,c,c2){const k=C(c),e=c2==null?k:C(c2),n=g.attributes.position.count,a=new Float32Array(n*3);g.computeBoundingBox();const b=g.boundingBox,h=b.max.y-b.min.y||1;for(let i=0;i<n;i++){const q=e.clone().lerp(k,(g.attributes.position.getY(i)-b.min.y)/h);a.set([q.r,q.g,q.b],i*3)}g.setAttribute('color',new T.BufferAttribute(a,3));return g}
export function merge(L){const P=[],N=[],K=[];for(let g of L){if(g.index)g=g.toNonIndexed();P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);K.push(...g.attributes.color.array)}const o=new T.BufferGeometry;for(const[n,a]of[['position',P],['normal',N],['color',K]])o.setAttribute(n,new T.Float32BufferAttribute(a,3));return o}
const ell=(x,y,z,a,b,c,col,c2,n=10)=>tint(new T.SphereGeometry(1,n,n*.7|0).scale(a,b,c).translate(x,y,z),col,c2)
const QU=new T.Quaternion,UP=V(0,1,0)
export const rod=(a,b,r0,r1,c,n=6)=>{a=V(...a);b=V(...b);const g=new T.CylinderGeometry(r1,r0,a.distanceTo(b),n,1,n<5);g.applyQuaternion(QU.setFromUnitVectors(UP,b.clone().sub(a).normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return tint(g,c)}
const mir=f=>[f(-1),f(1)]
class Model{constructor(){this.g=new T.Group;this.body=[];this.u={}}
 add(...a){this.body.push(...a);return this}
 part(list,x,y,z,m,role,d){const o=new T.Mesh(merge(list),m||M());o.position.set(x,y,z);o.userData={role,...d};this.g.add(o);return o}
 done(m){const o=new T.Mesh(merge(this.body),m||M());this.g.add(o);return this.g}}
const eyes=(x,y,z,r,c=0x0c0806)=>mir(s=>ell(s*x,y,z,r,r,r,c,c,6))
const B={}
// 새: 길이 1로 만들고 나중에 키운다
B.bird=birdMesh
Object.assign(B,{quad,batfly:bat,dolphin,gecko:lizard,skink:lizard,frog,snake,ray})
Object.assign(B,{butterfly,dragonfly,bee,bug,snail,crab})
// 물고기는 fish.js에서 종마다 따로 만든다
B.fish=fishMesh
B.sea=sea
for(const f of['perch','ground','wade','soar'])B[f]=B.bird
export {B as BUILDERS}
const size=a=>{const p=a.p;return a.form=='batfly'?p.sp:a.form=='soar'?p.L*.75:a.form=='quad'?p.L*.62:p.L?p.L*(a.cat=='새'?.45:.5):(p.S||.1)*(a.form=='ray'?.6:a.form=='butterfly'?.8:.6)}
for(const k in WILD){WILD[k].k=k;WILD[k].R=size(WILD[k])}
const proto=new Map;export function make(k){let g=proto.get(k);if(!g){g=B[WILD[k].form](WILD[k]);g.userData.scale=g.scale.x;const sh=WILD[k].R>.1;g.traverse(o=>{if(o.isMesh)o.castShadow=sh&&!o.material.transparent});proto.set(k,g)}return g.clone()}
// 어느 섬인지
export function isle(x,z){const a=toLon(x),b=toLat(z);if(a>167.28&&b<-22.42)return 'pin';if(a>166.2&&a<166.85&&b>-20.9)return 'ouv';if(a>166.9&&a<167.5&&b>-21.25)return 'lif';if(a>167.6&&b>-21.8)return 'mar';if(b>-19.95)return 'bel';return 'gt'}
// 자리의 서식지 글자들
export function zones(w,x,z){const h=w.height(x,z);if(h<-12)return 'O';if(h<-1.3)return 'L';if(h<.25)return '';const c=w.cls(x,z);let s='';if(c==10)s=h>380?'M':'F';else if(c==20)s='S';else if(c==30||c==40||c==60)s='G';else if(c==50)s='T';else if(c==90||c==95)s='W';if(c!=50&&c!=90&&c!=95&&h<3.2){for(const[a,b]of[[28,0],[-28,0],[0,28],[0,-28]])if(w.height(x+a,z+b)<-.05){s='B';break}}return s}
const LAND='perch ground wade soar quad batfly',SMALL=new Set;for(const k in WILD){const f=WILD[k].form;if('butterfly dragonfly bug bee snail crab gecko skink frog'.includes(f)||f=='sea'||(f=='fish'&&WILD[k].p.L<.62)||f=='snake')SMALL.add(k)}
const ev=new T.Vector3;const SEC={perch:.9,ground:.5,wade:.5}
export class Wild{
 constructor(w,scene,veg,low){this.w=w;this.scene=scene;this.veg=veg;this.cells=new Map;this.animals=[];this.cap=low?34:110;this.low=low;this.rb=low?1:2;this.rs=low?2:3;this.free=new Map;this.keys=Object.keys(WILD)}
 // 이 자리, 이 시간에 나타날 수 있는 종을 무게에 따라 하나 고른다
 pick(x,z,small,night,r){const zs=zones(this.w,x,z);if(!zs)return null;const id=isle(x,z);let s=0;const L=[];for(const k of this.keys){const a=WILD[k];if(SMALL.has(k)!=small||!a.w)continue;if(!a.Z.includes(zs)||(a.act=='D'&&night)||(a.act=='N'&&!night)||(a.isl&&!a.isl.includes(id)))continue;const q=a.w*(a.isl?1.35:1);s+=q;L.push([k,q])}r*=s;for(const[k,q]of L)if((r-=q)<=0)return k;return null}
 spawn(k,x,z,c,n){const a=WILD[k];const pool=this.free.get(k),m=pool?.pop()||make(k);m.visible=true;this.scene.add(m);const o={k,a,m,x,z,hx:x,hz:z,y:null,t:hash(n*7+1,x|0)*20,i:n,yaw:hash(n,z|0)*TAU,st:0,go:0,sc:m.userData.scale*(.9+.2*hash(n*3,(x+z)|0)),c};m.scale.setScalar(o.sc);m.rotation.set(0,0,0);this.pose(o,a.form=='soar'||a.form=='batfly');if(!this.settle(o)){this.kill(o);return}c.a.push(o);this.animals.push(o)}
 kill(o){this.scene.remove(o.m);let p=this.free.get(o.k);if(!p)this.free.set(o.k,p=[]);if(p.length<12)p.push(o.m);o.dead=1}
 pose(o,fly){o.fly=fly;for(const c of o.m.children){const r=c.userData.role;if(r=='fold')c.visible=!fly;if(r=='wing')c.visible=fly;if(r=='leg')c.visible=!fly||o.a.form=='wade'}}
 near(x,z,R,f){let b=null,bd=R*R;for(const p of this.veg.nearP||[]){if(!f(p))continue;const d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=p}}return b}
 settle(o){const f=o.a.form,w=this.w
  if(f=='perch'){this.perch(o,o.x,o.z);o.x=o.px;o.y=o.py;o.z=o.pz;return true}
  if(f=='gecko'||o.a.on=='trunk'){const p=this.near(o.x,o.z,26,p=>p.t<3||p.t==4||p.t==5);if(p){const A=hash(o.i,p.x|0)*TAU,h=1+1.1*hash(o.i+4,p.z|0),q=this.veg.trunk(p,h);o.x=q.x+sin(A)*(q.r+.004);o.z=q.z+cos(A)*(q.r+.004);o.y=p.y+h;o.yaw=A+PI;o.tr=p;return true}if(o.a.cat!='곤충과 작은 동물'&&o.a.Z!='T')return false}
  if(o.a.p.web){const p=this.near(o.x,o.z,22,p=>p.t!=5&&p.t<7);if(!p)return false;const A=hash(o.i,p.x|0)*TAU;o.x=p.x+sin(A)*(p.t==3?1.5:.95)*1;o.z=p.z+cos(A)*.95;o.y=w.height(o.x,o.z)+1.45;o.yaw=A;o.web=1;return true}
  const h=w.height(o.x,o.z);if(h>.25){o.y=h;return w.slope(o.x,o.z)<(f=='quad'||f=='ground'?.7:1.1)}
  o.y=this.depth(o,h);return o.y!=null}
 depth(o,h){const a=o.a,f=a.form;if(f=='soar'||f=='batfly')return 0;if(h>-1.2)return f=='wade'||f=='crab'?h:null;if(f=='sea'){const k=a.p.kind;if(k=='nautilus')return max(h+2,-15);if(k=='squid'||(k=='jelly'&&!a.p.up))return max(h+.5,-1.5-3*hash(o.i,2));return h+.01}if(a.p.bt||a.p.gd)return h+(a.p.bt?a.p.h?a.p.L*a.p.h*.42:.06:a.p.L*.3);if(f=='dolphin')return -1.5;const lo=h+a.R*.7+.15,hi=-.5-a.R*.5;if(lo>hi)return null;return min(hi,max(lo,h*(a.Z=='O'?.35:.6)+1.4*hash(o.i,5)))}
 perch(o,x,z){const R=o.a.R,n=++o.st,A=hash(n*3+o.i,o.hx|0)*TAU,r=5+15*hash(n,o.hz|0),X=x+cos(A)*r,Z=z+sin(A)*r;const p=hash(n+9,o.i)>.16?this.near(X,Z,15,p=>p.t<7):null;if(p){const q=hash(n,o.i*3)*TAU;if(p.t==3){o.px=p.x;o.pz=p.z;o.py=p.y+2.1*p.s}else{const h=min(this.veg.climbTop(p)+.6,2+3.6*hash(n+5,o.i)),t=this.veg.trunk(p,h);o.px=t.x+cos(q)*(t.r+.05+R*.4);o.pz=t.z+sin(q)*(t.r+.05+R*.4);o.py=p.y+h}o.br=p}else{o.px=X;o.pz=Z;o.py=this.w.height(X,Z);if(o.py<.2){o.px=o.hx;o.pz=o.hz;o.py=max(0,this.w.height(o.hx,o.hz))}}o.wait=5+9*hash(n,2)}
 update(dt,t,P,hour,loaded){const night=hour<5.6||hour>18.3;this.night=night;const fast=P.mode=='fly'&&P.y>160,live=[];
  this.tk=(this.tk||0)-dt;if(!fast&&this.tk<=0&&loaded(P.x,P.z)){this.tk=.12;let bud=3;const t0=performance.now();const want=(S,R,small,N,pre)=>{const ci=Math.floor(P.x/S),cj=Math.floor(P.z/S);for(let r=0;r<=R&&bud>0;r++)for(let a=-r;a<=r&&bud>0;a++)for(let b=-r;b<=r&&bud>0;b++){if(max(abs(a),abs(b))!=r)continue;const i=ci+a,j=cj+b,k=pre+i+'_'+j,c=this.cells.get(k);if(c&&(c.n==night||r<2||c.a.some(o=>hypot(o.x-P.x,o.z-P.z)<35)))continue;if(c){c.a.forEach(o=>this.kill(o));c.a=[]}if(this.animals.length>this.cap+(small?30:0))return;if(performance.now()-t0>12){bud=0;this.tk=.3}else bud--;const q={i,j,S,R,n:night,a:[]};this.cells.set(k,q);const e=this.w.height((i+.5)*S,(j+.5)*S)<-1.3,m=e?N*(small?2:1.5):N,day=(this.day|0)*13;
     for(let n=0;n<m;n++){const h0=hash(i*17+n*3+day,j*23+n),h1=hash(i*5+n,j*41+n*7+day),x=(i+h0)*S,z=(j+h1)*S;const s=this.pick(x,z,small,night,hash(i*29+n*11+day,j*7+n*5+(night?3:0)));if(!s)continue;const A=WILD[s],g=min(A.g,small?8:6);if(this.animals.reduce((q,o)=>q+(o.k==s&&!o.dead),0)>=max(small?6:4,A.g*2.5))continue;for(let v=0;v<g;v++){const sp=v?A.R*3+1.2*hash(v,n)*(A.form=='quad'||A.form=='soar'?5:A.form=='sea'?1.5:1):0,an=v*2.4;this.spawn(s,x+cos(an)*sp*Math.sqrt(v),z+sin(an)*sp*Math.sqrt(v),q,v+n*9+1)}}}};
   want(64,this.rb,false,2,'B');want(18,this.rs,true,2,'s')
   for(const[k,c]of this.cells){const ci=Math.floor(P.x/c.S),cj=Math.floor(P.z/c.S);if(abs(c.i-ci)>c.R+1||abs(c.j-cj)>c.R+1){c.a.forEach(o=>this.kill(o));this.cells.delete(k)}}}
  if(fast&&this.cells.size){for(const c of this.cells.values())c.a.forEach(o=>this.kill(o));this.cells.clear()}
  for(const o of this.animals){if(o.dead)continue;live.push(o);const d=hypot(o.x-P.x,o.z-P.z,(o.y||0)-P.y);o.d=d;const vis=d<max(16,min(420,o.a.R*330));o.m.visible=vis;if(o.down){o.down+=dt;if(o.down>300){this.kill(o);continue}o.fa=min(1,(o.fa||0)+dt*2.4);const r=o.a.form=='quad'?o.a.p.H*.2:o.a.R*.25;{const g=max(-.1,this.w.height(o.x,o.z));o.vf=(o.vf||0)+9*dt;o.y=o.y>g+.05?max(g,o.y-o.vf*dt):g}o.m.position.set(o.x-origin.x,o.y+r*o.fa,o.z-origin.z);o.m.rotation.set(0,o.yaw,o.fa*1.5,'YXZ');continue}if(vis||o.a.form=='soar')this.move(o,dt,t,P,d)}
  this.animals=live.filter(o=>!o.dead);this.nightly(dt,t,P,night)}
 // 밤의 빛: 불빛에 날벌레와 나방이 모이고, 손전등에는 짐승의 눈이 빛난다. lure는 main이 넣는 불빛 자리, beam은 손전등 방향
 nightly(dt,t,P,night){if(!this.gn){const mk=(n,s,o)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(1),3));const m=new T.Points(g,new T.PointsMaterial({size:s,vertexColors:true,transparent:true,depthWrite:false,...o}));m.frustumCulled=false;m.visible=false;this.scene.add(m);return m};this.gn=mk(46,.018,{opacity:.85,color:0xe8dcc0});this.ey=mk(40,.045,{blending:T.AdditiveBlending,fog:false})}
  const L=night?this.lure:null,gp=this.gn.geometry.attributes.position;this.gn.visible=!!L;if(L){for(let i=0;i<46;i++){const a=t*(1.5+hash(i,1)*3)*(i%2?1:-1)+i,r=.25+1.1*hash(i,2)+.25*sin(t*5+i*3);gp.setXYZ(i,L.x-origin.x+cos(a)*r,L.y+.1+.5*sin(t*(2+hash(i,3)*3)+i*2)+.3*hash(i,5),L.z-origin.z+sin(a*1.13)*r)}gp.needsUpdate=true
   this.lt=(this.lt??2)-dt;if(this.lt<0){this.lt=3.5;const on=this.animals.filter(o=>o.lu).length;if(on<(this.low?4:7)&&this.w.height(L.x,L.z)>.3){const K=['agrius','hippotion','agrius','hippotion',...isle(L.x,L.z)=='gt'?['rhino']:[],'cockroach'],n=this.ln=(this.ln||0)+1,k=K[hash(n,7)*K.length|0],a=hash(n,9)*TAU,c={a:[]},was=this.animals.length;this.spawn(k,L.x+cos(a)*11,L.z+sin(a)*11,c,n+50);if(this.animals.length>was){const o=this.animals.at(-1);o.lu=1;o.y=this.w.height(o.x,o.z)+2.5}}}}
  const ep=this.ey.geometry.attributes.position,ec=this.ey.geometry.attributes.color;let n=0;if(night&&this.beam)for(const o of this.animals){const e=o.m.userData.eye;if(!e||o.down||!o.m.visible||o.d<3||o.d>42||n>18)continue;const dx=(o.x-P.x)/o.d,dz=(o.z-P.z)/o.d;if(dx*this.beam[0]+dz*this.beam[1]<.9)continue;const face=-(sin(o.yaw)*dx+cos(o.yaw)*dz);if(face<.1)continue;const c=C(e[3]),b=min(1,face*1.3);for(const s of[-1,1]){ev.set(s*e[0],e[1],e[2]).multiplyScalar(o.sc).applyEuler(o.m.rotation).add(o.m.position);ep.setXYZ(n,ev.x,ev.y,ev.z);ec.setXYZ(n,c.r*b,c.g*b,c.b*b);n++}}this.ey.visible=n>0;if(n){this.ey.geometry.setDrawRange(0,n);ep.needsUpdate=ec.needsUpdate=true}}
 // 불빛으로 날아온 벌레
 lured(o,dt){const L=this.lure;if(!L||!this.night||hypot(o.x-L.x,o.z-L.z)>40){o.lu=0;o.hx=o.x;o.hz=o.z;return false}const bug=o.a.form=='bug',q=o.t*(1.6+hash(o.i,3)),r=bug?.9+hash(o.i,4)*1.4:.5+.7*hash(o.i,4),x=L.x+cos(q*(bug?0:1)+o.i)*r,z=L.z+sin(q*(bug?0:1)+o.i)*r,g=this.w.height(o.x,o.z),y=bug&&hypot(o.x-x,o.z-z)<1.5?g:L.y+.3+.45*sin(q*1.7+o.i),d=hypot(x-o.x,y-o.y,z-o.z)||1,s=min(d,(bug?2.6:3.4)*dt);if(d>.15)this.steer(o,atan2(x-o.x,z-o.z),dt*9);o.x+=(x-o.x)/d*s;o.z+=(z-o.z)/d*s;o.y+=(y-o.y)/d*s;if(bug&&o.y<g+.03&&d<.3){o.lu=0;o.hx=o.x;o.hz=o.z}for(const c of o.m.children)if(c.userData.role=='flap')c.rotation.z=c.userData.s*(.1+.8*sin(o.t*34));o.m.position.set(o.x-origin.x,o.y,o.z-origin.z);o.m.rotation.set(0,o.yaw,0,'YXZ');return true}
 steer(o,w,k){o.yaw+=atan2(sin(w-o.yaw),cos(w-o.yaw))*min(1,k)}
 move(o,dt,t,P,d){const a=o.a,f=a.form,p=a.p,w=this.w,ch=o.m.children;o.t+=dt;if(o.lu&&this.lured(o,dt))return;let pit=0,rol=0;const wing=(v,am,b=0)=>{for(const c of ch)if(c.userData.role=='wing')c.rotation.z=c.userData.s*(sin(o.t*v+o.i)*am+b)}
  if(f=='perch'){if(o.fl==null){o.wait-=dt;if(a.cat=='새'&&o.br&&this.veg.isGone(o.br))o.wait=0;if(o.wait<0||(d<(3.2+a.R*4)*(P.quiet||1)&&o.wait<7)){this.perch(o,o.hx,o.hz);o.fl=0;o.ax=o.x;o.ay=o.y;o.az=o.z;o.len=max(.7,hypot(o.px-o.x,o.py-o.y,o.pz-o.z)/(5+a.R*6));this.pose(o,true)}else{if(hash(o.t*1.4|0,o.i)>.8)o.yaw+=sin(o.t*3)*dt*2;pit=hash(o.t|0,o.i+3)>.85?.35*abs(sin(o.t*4)):0}}
   else{o.fl+=dt/o.len;const u=min(1,o.fl),s=u*u*(3-2*u);o.x=o.ax+(o.px-o.ax)*s;o.z=o.az+(o.pz-o.az)*s;o.y=o.ay+(o.py-o.ay)*s+sin(u*PI)*(.8+o.len*.5);this.steer(o,atan2(o.px-o.ax,o.pz-o.az),dt*8);wing(p.L>.3?20:34,.85,.1);if(u>=1){o.fl=null;this.pose(o,false)}}}
  else if(f=='soar'||f=='batfly'){const H=a.h||(f=='batfly'?6+p.L*30:12),R=(f=='batfly'?7+p.L*40:10+H*.9)+o.i%5*1.6,v=(a.v||1)*(f=='batfly'?4.2:5.4)/R,q=o.t*v*(o.i%2?1:1)+o.i*.7,x=o.hx+cos(q)*R+sin(q*.37+o.i)*R*.4,z=o.hz+sin(q)*R*.8+cos(q*.53)*R*.3;this.steer(o,atan2(x-o.x,z-o.z),dt*5);o.x=x;o.z=z;const g=max(0,w.height(x,z)),y=g+H*(.75+.25*sin(o.t*.3+o.i))+o.i%4*.6;o.y=o.y==null||abs(o.y-y)>60?y:o.y+(y-o.y)*min(1,dt*1.2);rol=-.3;const gl=f=='soar'&&sin(o.t*.5+o.i)>-.2;wing(f=='batfly'?(p.L<.1?26:9):p.L<.2?24:7,gl?.05:.6,gl?.08:.1)}
  else if(f=='ground'||f=='wade'||f=='quad'||f=='skink'||f=='frog'||f=='crab'||(f=='bug'&&!o.tr&&!o.web)||f=='snail'){let fl=(P.quiet||1)*(a.flee??(f=='quad'?4:f=='ground'||f=='wade'?4.5:f=='skink'||p.S<.06&&f=='crab'?2.2:f=='frog'?1.3:0));const S=a.R,base=f=='snail'?.006:f=='quad'?.35+p.H*.35:f=='frog'?.25:f=='crab'?.12+S*.8:f=='bug'?.06:f=='skink'?.35:.3+S*.3,ph=(o.t+o.i*3)%11;if(o.scare>0){o.scare-=dt;fl=90}let sp=ph<(f=='skink'||f=='frog'?2.2:4.6)?base:0
    if(d<fl){sp=f=='quad'?min(9,3+p.H*5)*(o.hurt?.6:1):f=='skink'?2.6:f=='crab'?2:f=='frog'?1.6:2.2+S*2;this.steer(o,atan2(o.x-P.x,o.z-P.z),dt*7);if((f=='ground'||f=='wade')&&d<2.6&&!o.up){o.up=.01;this.pose(o,true)}}else if(sp)o.yaw+=sin(o.t*.6+o.i)*dt*.9
    if(hypot(o.x-o.hx,o.z-o.hz)>(f=='quad'?26:f=='ground'||f=='wade'?13:4)&&d>fl)this.steer(o,atan2(o.hx-o.x,o.hz-o.z),dt*3)
    if(o.up){o.up+=dt;sp=6;wing(20,.9,.1);if(o.up>2.6){o.up=0;this.pose(o,false);o.hx=o.x;o.hz=o.z}}
    const nx=o.x+sin(o.yaw)*sp*dt,nz=o.z+cos(o.yaw)*sp*dt,h=w.height(nx,nz),lo=f=='wade'?-.02-(p.lg||.1)*p.L*.7:f=='crab'?-.1:.25;if(h>lo||o.up){o.x=nx;o.z=nz}else o.yaw+=dt*3;o.y=(o.up?max(0,w.height(o.x,o.z)):w.height(o.x,o.z))+(o.up?sin(min(1,o.up/2.6)*PI)*3:0);o.go+=sp*dt;o.v=sp
    const L=f=='quad'?p.H:S,A=sp&&!o.up?sin(o.go/L*(f=='quad'?3.2:5)):0;for(const c of ch){const r=c.userData.role;if(r=='leg'||r=='qleg')c.rotation.x=A*c.userData.s*.5;if(r=='lleg')c.rotation.y=A*c.userData.s*.5;if(r=='cleg')c.rotation.z=A*c.userData.s*.18}
    if((f=='ground'||f=='wade')&&!sp&&ph>6.5)pit=max(0,sin((ph-6.5)*2.6))*.5;if(f=='frog'&&sp)o.y+=abs(sin(o.t*5))*.06;if(f=='crab'&&p.S<.2)o.m.rotation.y=0;if(f!='frog'&&f!='ground'&&f!='wade'&&d<30){const e=max(.06,S*.6),s=sin(o.yaw),c=cos(o.yaw);pit=-atan2(w.height(o.x+s*e,o.z+c*e)-w.height(o.x-s*e,o.z-c*e),2*e)}}
  else if(f=='gecko'||f=='bug'){if(o.web){pit=PI/2;rol=0}else if(o.tr){pit=-PI/2;const q=(o.t+o.i*2)%13;if(f=='gecko'&&q<1.1){o.y+=dt*.12*(o.i%2?1:-1);const b=o.tr.y;o.y=max(b+.5,min(b+2.6,o.y));const A=sin(o.t*16);for(const c of ch)if(c.userData.role=='lleg')c.rotation.y=A*c.userData.s*.4}}else{o.y=w.height(o.x,o.z)}}
  else if(f=='butterfly'||f=='dragonfly'||f=='bee'){const g=max(0,w.height(o.x,o.z)),q=o.t*(f=='butterfly'?.8:1.3)+o.i*2,R=f=='bee'?1.1:f=='butterfly'?2.8:3.6,rest=f=='butterfly'&&(o.t+o.i*4)%17>13;if(!rest){const x=o.hx+sin(q*.7)*R+sin(q*1.9+o.i)*R*.35,z=o.hz+cos(q*.53)*R+cos(q*2.3)*R*.3;this.steer(o,atan2(x-o.x,z-o.z),dt*7);o.x=x;o.z=z;const y=g+.95+.4*sin(q*1.3)+(f=='butterfly'?.13*sin(o.t*7):0);o.y=o.y<=g+.01?g+.5:o.y+(y-o.y)*min(1,dt*3)}else o.y+=(g+.55-o.y)*min(1,dt*2);for(const c of ch){const r=c.userData.role;if(r=='flap')c.rotation.z=c.userData.s*(rest?1.1+.2*sin(o.t*2):.25+.95*sin(o.t*(p.S>.06?15:22)));if(r=='buzz')c.rotation.z=c.userData.s*.35*sin(o.t*70)}}
  else if(f=='snake'){this.swim(o,dt,P,d,.5);if(d<30){const b=o.m;b.children[0].rotation.y=0}rol=0;pit=0;o.m.rotation.z=0;this.wig(o,d)}
  else if(f=='dolphin'){const q=o.t*.14+o.hx,x=o.hx+cos(q)*30+(o.i%4)*2.6,z=o.hz+sin(q)*24+(o.i%3)*3,c=(o.t+o.i*.7)%7;this.steer(o,atan2(x-o.x,z-o.z),dt*5);o.x=x;o.z=z;const u=c/7*TAU,j=p.bk==1&&(o.t/7+o.i|0)%5==0;o.y=-1.5+(sin(u)>0?sin(u)*(j?3.4:1.45):sin(u)*.6);pit=-cos(u)*(j?.9:.35);if(j&&o.y>.1)rol=o.t*9;if(w.height(x,z)>-2)o.y=min(o.y,-.4);for(const e of ch)if(e.userData.role=='tail')e.rotation.x=sin(o.t*6)*.4}
  else if(f=='sea'){const k=p.kind;if(k=='nautilus'||k=='squid'||(k=='jelly'&&!p.up)){o.y+=sin(o.t*.7+o.i)*dt*.1;const s=k=='jelly'?.05:.22;o.yaw+=sin(o.t*.3+o.i)*dt*.4;const nx=o.x+sin(o.yaw)*s*dt,nz=o.z+cos(o.yaw)*s*dt;if(hypot(nx-o.hx,nz-o.hz)<8&&w.height(nx,nz)<o.y-.3){o.x=nx;o.z=nz}else this.steer(o,atan2(o.hx-o.x,o.hz-o.z),dt*2)}for(const c of ch)if(c.userData.role=='pulse'){const s=1+.1*sin(o.t*2.4+o.i);c.scale.set(s,2-s,s)}}
  else{if(p.bt||p.gd){if(p.gd){pit=-PI/2+.25*sin(o.t*.9+o.i)}else if(d<1.6)o.fl2=3;if(o.fl2>0&&!p.gd&&!p.bx){o.fl2-=dt;this.swim(o,dt,P,d,1.2)}}else this.swim(o,dt,P,d,p.sk?.9+p.L*.25:f=='ray'?.9:p.L>.8?1:.28+p.L*.8);for(const c of ch){if(c.userData.role=='ftail')c.rotation.y=sin(o.t*(p.sk?3:9)+o.i)*.45;if(c.userData.role=='rwave'){c.scale.y=1;c.rotation.z=sin(o.t*1.8+o.i)*.08}}if(p.sk||p.el)o.sw=sin(o.t*3)*.1}
  o.m.position.set(o.x-origin.x,o.y,o.z-origin.z);o.m.rotation.set(pit,o.yaw+(f=='crab'&&p.S<.2&&!p.big?PI/2:0)+(o.sw||0),rol,'YXZ')}
 // 바다 동물: 제집 둘레를 돌고 사람이 다가오면 비킨다
 swim(o,dt,P,d,v){const a=o.a,w=this.w,R=min(18,2+a.R*9);if(d<1+a.R*1.2&&a.R<1.4){this.steer(o,atan2(o.x-P.x,o.z-P.z),dt*8);v*=3.2}else if(hypot(o.x-o.hx,o.z-o.hz)>R)this.steer(o,atan2(o.hx-o.x,o.hz-o.z)+.5,dt*1.6);else o.yaw+=sin(o.t*.5+o.i*1.7)*dt*.7;const x=o.x+sin(o.yaw)*v*dt,z=o.z+cos(o.yaw)*v*dt,y=this.depth(o,w.height(x,z));if(y==null)o.yaw+=dt*4;else{o.x=x;o.z=z;o.y+=(y+sin(o.t*.6+o.i)*.12-o.y)*min(1,dt*.9)}}
 wig(o,d){if(d>25)return;const c=o.m.children[0],g=c.geometry;if(!c.userData.own){c.geometry=g.clone();c.userData.own=Float32Array.from(g.attributes.position.array)}const b=c.userData.own,q=c.geometry.attributes.position,L=o.a.p.L;for(let i=0;i<q.count;i++){const z=b[i*3+2]/L;q.array[i*3]=b[i*3]+sin(z*9+o.t*4)*.07*L*(.7-z*.5)}q.needsUpdate=true}
}
