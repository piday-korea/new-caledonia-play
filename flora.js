// 뉴칼레도니아의 식물: 자료(species.js)의 키, 잎, 꽃, 열매 치수로 모형을 만들어 서식지마다 심는다. 열매는 따면 사라졌다가 다시 열린다.
import * as T from './three.min.js'
import {origin,hash} from './world.js'
import {zones,isle} from './fauna.js'
import {build,plantMat} from './plant.js'
import {PLANTS} from './species.js'
const {sin,cos,max,min,hypot,PI}=Math,TAU=PI*2
export {build as buildPlant}
// 부딪히는 굵기: 그려진 밑동과 판뿌리까지
export const girth=p=>{const q=PLANTS[p.k].p,R=q.R||.1;return q.f=='pandan'?.5*p.s:max(.12,R*p.s*(q.f=='tree'?q.R>.2?1.6:1.25:1.15))}
export const TREE=k=>{const p=PLANTS[k].p;return p&&p.H>=3.9&&p.f!='pandan'||PLANTS[k].p?.f=='pandan'}
for(const k in PLANTS){const a=PLANTS[k];a.R=a.tree?2.6:max(.12,min(2.6,a.p.H*.45))}
export class Flora{
 constructor(w,scene,veg,low){this.w=w;this.scene=scene;this.veg=veg;this.low=low;this.cells=new Map;this.im={};this.near=[];this.fruits=[];this.colliders=[];this.keys=Object.keys(PLANTS).filter(k=>!PLANTS[k].tree);this.out=()=>false;this.M4=new T.Matrix4;this.q=new T.Quaternion;this.mat=plantMat(low);this.fm=plantMat(low,1)}
 mesh(k){let e=this.im[k];if(e)return e;const b=build(k,this.low),cap=TREE(k)?22:54,mk=(g,m)=>{const i=new T.InstancedMesh(g,m,cap);i.count=0;i.frustumCulled=false;i.castShadow=PLANTS[k].p.H>1.6;i.receiveShadow=true;this.scene.add(i);return i};e=this.im[k]={tk:b.trunk,lb:b.limbs,cap,n:0,f:0,m:0,a:mk(b.solid,this.mat),l:this.low?null:mk(build(k,1).solid,this.mat),c:b.fruit?mk(b.fruit,this.fm):null};if(e.l&&!TREE(k))e.l.castShadow=false;return e}
 cell(i,j,S,tree){const key=(tree?'t':'h')+i+'_'+j;let c=this.cells.get(key);if(c&&c.ver===this.w.ver)return c.p;const p=[],w=this.w,N=tree?2:this.low?3:6;for(let n=0;n<N;n++){const x=(i+hash(i*13+n*3,j*7+n+(tree?5:0)))*S,z=(j+hash(i*5+n,j*19+n*11+(tree?3:0)))*S,zs=zones(w,x,z);if(!zs)continue;const r=hash(i*7+n*13,j*3+n*5),is=isle(x,z);if(tree&&hash(n+i,j*3)>(zs=='T'?.85:zs=='G'?.12:zs=='B'?.5:.6))continue
    let s=0;const L=[];for(const k of this.keys){const a=PLANTS[k];if(TREE(k)!=tree||!a.Z.includes(zs)||(a.isl&&!a.isl.includes(is)))continue;s+=a.w;L.push(k)}if(!L.length)continue;let q=r*s,k=L[0];for(const u of L)if((q-=PLANTS[u].w)<=0){k=u;break}
    if(w.slope(x,z)>1.1||this.veg.off.some(o=>(o[0]-x)**2+(o[1]-z)**2<o[2]**2))continue;if(tree||PLANTS[k].p.H>1.5){const v=[...this.veg.cell(Math.floor(x/32),Math.floor(z/32)).p];if(v.some(o=>hypot(o.x-x,o.z-z)<(o.t>6?9*o.s:tree?2.4:1.2)))continue}
    const g=tree?1:PLANTS[k].p.H<1?3:1;for(let u=0;u<g;u++){const X=x+(u?cos(u*2.1+n)*1.1:0),Z=z+(u?sin(u*2.1+n)*1.1:0),h=w.height(X,Z);if(h<.3||this.veg.housed(X,Z,tree||PLANTS[k].p.H>1?2:.5))continue;p.push({k,x:X,y:h-.02,z:Z,a:hash(u+n,i+j)*TAU,s:.78+.45*hash(n+u*3,i),R:PLANTS[k].R,tr:tree})}}
  this.cells.set(key,{ver:w.ver,p});return p}
 update(P,agl){if(agl>140){if(!this.hid){this.hid=1;for(const k in this.im){const e=this.im[k];for(const m of[e.a,e.l,e.c])if(m)m.count=0}this.near=[];this.fruits=[];this.colliders=[];this.key=''}return}this.hid=0
  const key=Math.round(P.x/4)+','+Math.round(P.z/4)+','+this.w.ver+','+origin.x+','+origin.z+','+(this.dirty||0)+','+(this.builds?.length||0);if(key==this.key)return;this.key=key
  const L=[];for(const[S,R,t]of[[24,this.low?2:3,true],[12,this.low?2:3,false]]){const ci=Math.floor(P.x/S),cj=Math.floor(P.z/S);for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++)for(const p of this.cell(ci+a,cj+b,S,t)){p.d=hypot(p.x-P.x,p.z-P.z);p.e=(R+.3)*S;if(p.d<p.e&&!this.out('t',p)&&!this.builds?.some(b=>hypot(b.x-p.x,b.z-p.z)<(b.k=='hut'?4.5:b.k=='tent'?2.4:b.k=='fire'?1.6:b.k=='cage'||b.k=='tank'?1.6:.6)))L.push(p)}}
  L.sort((a,b)=>a.d-b.d);this.near=[];this.fruits=[];this.colliders=[];for(const k in this.im)this.im[k].n=this.im[k].f=this.im[k].m=0
  for(const p of L){const e=this.mesh(p.k);if(e.n+e.m>=e.cap)continue;const u=min(1,(p.e-p.d)/(p.tr?16:7)),s=p.s*(u*u*(3-2*u));this.M4.compose(new T.Vector3(p.x-origin.x,p.y,p.z-origin.z),this.q.setFromAxisAngle(new T.Vector3(0,1,0),p.a),new T.Vector3(s,s,s));if(e.l&&p.d>(p.tr?26:14))e.l.setMatrixAt(e.m++,this.M4);else e.a.setMatrixAt(e.n++,this.M4);const has=!this.out('f',p);if(e.c&&has&&p.d<(p.tr?45:20))e.c.setMatrixAt(e.f++,this.M4);if(p.d<24)this.near.push(p);if(PLANTS[p.k].eat&&has&&p.d<7)this.fruits.push(p);if(p.tr&&p.d<14){p.tk=e.tk;p.lb=e.lb;this.colliders.push([p.x,p.z,girth(p),p])}}
  for(const k in this.im){const e=this.im[k];for(const[m,n]of[[e.a,e.n],[e.l,e.m],[e.c,e.f]])if(m){m.count=n;if(n)m.instanceMatrix.needsUpdate=true}}
  if(this.cells.size>1500)this.cells.clear()}
}
// 숲 나무 모형(veg.js)의 종 이름
export const treeKey=(p,w)=>p.t==2?'niaouli':p.t==4?'column':p.t==5?'coconut':p.t==6?'treefern':p.t==3&&w.cls(p.x,p.z)==95?'rhizo':null
