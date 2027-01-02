// 가려진 것에는 표시를 띄우지 않는다
// Sight: 화면에 실제로 그려지는지 그래픽카드에 묻는다(가림 질의). 땅, 나무, 집, 바위, 잎까지 그려진 그대로 따진다
// reach: 손이 닿는 거리에서 몸과 물건 사이가 벽이나 바위로 막혔는지 계산한다
import * as T from './three.min.js'
import {origin} from './world.js'
const {min,max,hypot}=Math
export class Sight{
 constructor(ren,scene,n=10){this.ren=ren;this.gl=ren.getContext();this.m=new Map;this.f=-1;const gl=this.gl,g=new T.PlaneGeometry(1,1),mt=new T.MeshBasicMaterial({transparent:true,colorWrite:false,depthWrite:false,side:T.DoubleSide,fog:false})
  this.s=Array.from({length:n},()=>{const o=new T.Mesh(g,mt),s={o,q:gl.createQuery(),st:0,k:null};o.visible=false;o.frustumCulled=false;o.renderOrder=-5;o.onBeforeRender=()=>{if(s.st==1){gl.beginQuery(gl.ANY_SAMPLES_PASSED,s.q);s.st=2}};o.onAfterRender=()=>{if(s.st==2){gl.endQuery(gl.ANY_SAMPLES_PASSED);s.st=3;o.visible=false}};scene.add(o);return s})}
 // 식물은 볼 때마다 새 객체라 자리로 기억한다
 key(a){return a.pl?`${a.k}${a.x.toFixed(1)},${a.z.toFixed(1)}`:a}
 // L: [{a, v 화면 속 자리, R 크기}] 앞쪽이 먼저. 첫 번째로 보이는 것을 돌려준다
 first(L,cam){const gl=this.gl,fr=this.ren.info.render.frame,live=fr!==this.f;this.f=fr;this.n=(this.n||0)+1;if(!live)return L[0]||null
  for(const s of this.s){if(s.st==3&&gl.getQueryParameter(s.q,gl.QUERY_RESULT_AVAILABLE)){const r=gl.getQueryParameter(s.q,gl.QUERY_RESULT),e=s.e;s.st=0;if(r){e.ok=true;e.h=0}else if(++e.h>=3||e.ok==null)e.ok=false}else if(s.st==1){s.st=0;s.o.visible=false}}
  if(this.m.size>300)for(const[k,e]of this.m)if(this.n-e.t>120)this.m.delete(k)
  let best=null,i=0;const busy=new Set(this.s.filter(s=>s.st).map(s=>s.e));for(const c of L){const k=this.key(c.a);let e=this.m.get(k);if(!e||this.n-e.t>40)this.m.set(k,e={h:0,ok:null});e.t=this.n;c.e=e;if(e.ok&&!best)best=c;if(busy.has(e))continue;while(i<this.s.length&&this.s[i].st)i++;if(i==this.s.length)break;const s=this.s[i],d=c.v.distanceTo(cam.position),q=min(c.R*.9+.06,d*.5),z=min(3,max(.05,c.R*.7));s.e=e;s.st=1;s.o.position.copy(c.v).lerp(cam.position,q/d);s.o.quaternion.copy(cam.quaternion);s.o.scale.setScalar(z);s.o.visible=true}
  return best}
 // 화면에 가려져 있다고 확인된 동물
 hid(a){const e=this.m.get(this.key(a));return !!e&&e.ok===false&&this.n-e.t<40}
}
// (x,y,z)까지 손이 닿는지. m은 물건 둘레로 봐주는 거리
export const reach=k=>{const{world,spaces,rocks,gat}=k;return (P,x,y,z,m=.35)=>{const E=P.mode=='swim'?[1.1,.7]:P.s==2?[.35]:P.s==1?[1.05,.6]:[1.5,.9]
 const wall=(X,Y,Z)=>spaces.solid(X,Y,Z)||k.homes.solid(X,Y,Z,1)||gat.wall(X,Y,Z)||spaces.floor(X,Z)<-1e8&&k.homes.floor(X,Z)<-1e8&&world.height(X,Z)>Y+.12
 for(const e of E)for(const u of[.1,.5]){const ax=P.x,ay=P.y+e,az=P.z,dx=x-ax,dy=y+u-ay,dz=z-az,l=hypot(dx,dy,dz),L=l-m;if(L<=.1)return true;const r=rocks.ray(ax,ay,az,dx/l,dy/l,dz/l,L,1);if(r)continue;let hit=0;const n=Math.ceil(L/.1);for(let i=1;i<=n&&!hit;i++){const t=i/n*L/l;if(wall(ax+dx*t,ay+dy*t,az+dz*t))hit=1}if(!hit)return true}
 return false}}
