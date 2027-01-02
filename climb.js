// 나무타기 몸동작: 손과 발이 줄기의 한 자리를 붙잡은 채 몸이 올라가고, 하나씩 떼어 다음 자리를 잡는다
// 잡은 자리는 줄기 기준 [높이, 둘레 각도]로 기억하므로 멈추면 손발도 그대로 멈춘다
import * as T from './three.min.js'
import {origin} from './world.js'
import {reach,bend} from './man.js'
const {sin,cos,min,max,abs,PI,atan2,atan,exp}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>(x=cl((x-a)/(b-a)),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),X=V(1),Y=V(0,1),Z=V(0,0,1),wrap=a=>atan2(sin(a),cos(a))
// 손발 차례: 오른손과 왼발, 왼손과 오른발이 짝지어 움직인다. [이름, 쪽(+왼쪽), 손인가, 박자, 발밑에서 잰 높이]
const LIMB=[['R',-1,1,0,1.72],['L',1,0,.06,.3],['L',1,1,.5,1.72],['R',-1,0,.56,.3]],STEP=.6,HALF=.24
// 걸터앉을 만한 가지 자리. 종마다 한 번 재서 기억한다: [x, 윗면 높이, z, 바깥쪽 각도] (나무 기준, 크기 1)
const memo=new Map,inT=(R,y)=>{let i=0;while(i<R.length-2&&R[i+1][1]<y)i++;const a=R[i],b=R[i+1],t=cl((y-a[1])/(b[1]-a[1]));return a.map((v,k)=>mix(v,b[k],t))}
function spots(R,limbs,bark){const L=[];if(limbs)for(const P of limbs)for(let i=0;i+1<P.length;i++){let hit=0;for(let t=0;t<1;t+=.12){const q=P[i].map((v,k)=>mix(v,P[i+1][k],t)),c=inT(R,q[1]),d=Math.hypot(q[0]-c[0],q[2]-c[2])-c[3];if(d>.16&&d<.4&&q[3]>.03){L.push([q[0],q[1]+q[3]*.9,q[2],atan2(q[0]-c[0],q[2]-c[2])]);hit=1;break}}if(hit)break}
 else if(bark){const p=bark.attributes.position,I=bark.index,best=new Map,a=V(),b=V(),c=V(),n=V(),g=i=>I?I.getX(i):i,N=I?I.count:p.count;for(let i=0;i<N;i+=3){a.fromBufferAttribute(p,g(i));b.fromBufferAttribute(p,g(i+1));c.fromBufferAttribute(p,g(i+2));const x=(a.x+b.x+c.x)/3,y=(a.y+b.y+c.y)/3,z=(a.z+b.z+c.z)/3;if(y<1)continue;const q=inT(R,y),d=Math.hypot(x-q[0],z-q[2])-q[3];if(d<.14||d>.45)continue;n.crossVectors(b.sub(a),c.sub(a));const s=n.length();n.normalize();if(n.y<.4||s<.004)continue;const t=atan2(x-q[0],z-q[2]),k=Math.round(y*1.5)+'_'+Math.round(t*1.5),o=best.get(k);if(!o||n.y>o[4])best.set(k,[x,y,z,t,n.y])}L.push(...best.values())}return L}
export function seats(veg,p,h,a){const e=p.k?null:veg.pro[veg.names[p.t]],key=p.k||'t'+p.t;if(!memo.has(key))memo.set(key,spots(p.tk||e.trunk,p.lb||e?.limbs,e?.bark));let b=null,bd=1.3;for(const s of memo.get(key)){const y=s[1]*p.s;if(y<1.5)continue;const d=abs(y-h-.95)+.25*abs(wrap(s[3]+p.a-a));if(d<bd){bd=d;b=s}}if(!b)return null;const c=cos(p.a),n=sin(p.a);return {x:p.x+(b[0]*c+b[2]*n)*p.s,y:p.y+b[1]*p.s,z:p.z+(-b[0]*n+b[2]*c)*p.s,a:b[3]+p.a}}
export class Climber{
 constructor(veg,act){this.veg=veg;this.act=act;this.c=null}
 // 줄기 겉의 점. a 둘레 각도, o 겉에서 띄우는 거리
 at(p,h,a,o){const t=this.veg.trunk(p,h);return V(t.x+sin(a)*(t.r+o)-origin.x,p.y+h,t.z+cos(a)*(t.r+o)-origin.z)}
 span(r,hand){return hand?min(1.2,.2/max(.05,r)):min(.95,.13/max(.05,r))}
 // dv 이번에 오른 높이(내리면 -), da 돌아간 각도
 pose(dt,P,h,look,snd){const c=P.cl,p=c.p,R=h.root,A=this.act;let S=this.S;const r0=this.veg.trunk(p,c.h+1).r;
  if(this.c!==c){this.c=c;this.t=0;this.still=0;this.n=0;this.from=R.position.clone().add(V(origin.x,0,origin.z));this.oh=c.h;this.oa=c.a;this.cy=.0;S=this.S=LIMB.map(([,s,hand,,y])=>{const g=-s*this.span(this.veg.trunk(p,max(.1,c.h+y)).r,hand);return{h:c.h+y+(hand?.05:0),a:c.a+g,u:1}});snd?.('step')}
  this.t+=dt;const dv=c.h-this.oh,da=wrap(c.a-this.oa);this.oh=c.h;this.oa=c.a;const go=abs(dv)+abs(da)*(r0+.25);if(go>1e-5){this.cy+=go/STEP;this.still=0;this.way=abs(dv)>abs(da)*(r0+.25)*.5?Math.sign(dv):0}else this.still+=dt;const way=this.way||0;
  // 손발마다: 차례가 오거나 너무 멀어지면 떼어 옮긴다
  LIMB.forEach(([,s,hand,off,y],i)=>{const q=S[i],ph=Math.floor(this.cy-off),want=-s*this.span(this.veg.trunk(p,max(.1,c.h+y)).r,hand),dh=q.h-c.h-y,far=dh>.34||dh<-.34||abs(wrap(q.a-c.a-want))>.6/(1+r0);if(q.u>=1&&(ph!=q.ph&&q.ph!=null&&go>1e-5||far)){q.u=0;q.h0=q.h;q.a0=q.a}q.ph=ph;
   if(q.u<1){q.u=min(1,q.u+max(go/STEP/.44,dt*2.2));const e=ss(0,1,q.u),th=c.h+y+way*HALF*(hand?1.05:.85),ta=c.a+want+da*3;q.h=mix(q.h0,max(hand?.5:.05,th),e);q.a=q.a0+wrap(ta-q.a0)*e;if(q.u>=1){if(!hand)snd?.('step1');const b=this.at(p,q.h,q.a,.03);A.bits.add(b,hand?2:3,[0x7a5c3c,0x5c432c,0x94785a],{v:.25,up:.15,r:.008,t:1})}}});
  // 몸: 줄기가 기운 대로 기대고, 당기는 팔 쪽으로 무게를 옮긴다
  const k=this.cy*2*PI,mv=this.n+=((go>1e-5?1:0)-this.n)*min(1,dt*6),f=V(sin(P.yaw),0,cos(P.yaw)),l=V(cos(P.yaw),0,-sin(P.yaw)),a=this.at(p,max(0,c.h),c.a,0),b=this.at(p,c.h+1.55,c.a,0),d=b.sub(a),rest=ss(.8,2,this.still),br=sin(this.t*1.7)*.012;
  R.rotation.order='YXZ';R.rotation.set(cl(atan(d.dot(f)/1.55),-.5,.5)-.05-.05*rest,P.yaw,cl(-atan(d.dot(l)/1.55),-.4,.4)+.045*sin(k)*mv);const pos=V(P.x-origin.x,P.y+.03*sin(k*2)*mv,P.z-origin.z).addScaledVector(l,-.045*sin(k)*mv).addScaledVector(f,-.03+.02*cos(k*2)*mv-.04*rest-br),u=ss(0,.3,this.t);if(u<1)pos.lerp(V(this.from.x-origin.x,this.from.y,this.from.z-origin.z),1-u),pos.y+=.12*sin(u*PI);R.position.copy(pos);R.updateMatrixWorld(true);
  bend(h,'Bip01_Spine',X,.1+.05*cos(k*2)*mv-.06*rest);bend(h,'Bip01_Spine1',Y,-.13*sin(k)*mv);bend(h,'Bip01_Spine2',Y,-.1*sin(k)*mv);
  // 시선: 오를 때는 위, 내릴 때는 발밑, 쉬는 동안에는 보는 쪽으로 고개를 돌린다
  const hy=cl(wrap(look.yaw-P.yaw),-1.25,1.25)*(.35+.65*rest)*(1-.5*mv),hx=mix(-.12,way<0?.5:-.42,mv)-cl(look.pitch,-.5,.5)*.5*rest;bend(h,'Bip01_Neck',Y,hy*.4);bend(h,'Bip01_Head',Y,hy*.6);bend(h,'Bip01_Neck',X,hx*.5);bend(h,'Bip01_Head',X,hx*.5);
  const g=A.rig(h),W=ss(0,.22,this.t),thin=ss(.3,.16,r0),grip=[1,1];
  LIMB.forEach(([s,sg,hand],i)=>{const q=S[i],sw=sin(q.u*PI)*(q.u<1?1:0),t=this.at(p,q.h,q.a,(hand?.0:.085)+(hand?.1:.07)*sw),n=V(-sin(q.a),0,-cos(q.a));
   if(hand){grip[s=='L'?0:1]=mix(mix(.45,.95,thin),.1,sw);A.grab(h,s,{p:t,n,d:thin>.3?Y.clone().addScaledVector(l,-sg*.35).normalize():null},W,l.clone().multiplyScalar(sg*.9).add(V(0,-.8,0)).addScaledVector(f,-.25))}
   else{const m=g[s];reach(m.T,m.C,m.O,m.O.getWorldPosition(V()).lerp(t,W),l.clone().multiplyScalar(sg*(.55+.5*thin)).add(V(0,.35,0)).addScaledVector(f,.45));bend(h,`Bip01_${s}_Foot`,X,-.35-.25*sw);bend(h,`Bip01_${s}_Foot`,Y,sg*.3*thin)}});
  if(h.man)h.man.grip=grip}
 // 가지에 걸터앉기: 등을 줄기에 기대고 다리를 늘어뜨려 까딱인다
 sit(dt,P,h,look){const s=P.cl.sit,R=h.root,A=this.act;this.c=null;s.t=(s.t||0)+dt;if(!s.from){s.from=R.position.clone().add(V(origin.x,0,origin.z));s.y0=P.yaw}const u=ss(0,.7,s.t),t=s.t;P.yaw=s.y0+wrap(s.a-s.y0)*u;const f=V(sin(s.a),0,cos(s.a)),seat=V(s.x-origin.x,s.y+.02,s.z-origin.z).addScaledVector(f,.02);P.x=s.x;P.z=s.z;P.y=s.y-.9;R.rotation.order='YXZ';R.rotation.set(-.12*u,P.yaw,0);R.position.copy(V(s.from.x-origin.x,s.from.y,s.from.z-origin.z).lerp(seat.clone().add(V(0,-.86,0)).addScaledVector(f,-.06),u));R.position.y+=.18*sin(u*PI);R.updateMatrixWorld(true);
  const br=sin(t*1.5)*.015,q=R.quaternion,at=(x,y,z)=>V(x,y,z).applyQuaternion(q).add(R.position),dir=(x,y,z)=>V(x,y,z).applyQuaternion(q);bend(h,'Bip01_Spine',X,(-.02+br)*u);bend(h,'Bip01_Spine1',X,(.1-br)*u);const hy=cl(wrap(look.yaw-P.yaw),-1.2,1.2)*u,hx=-cl(look.pitch,-.6,.6)*.7;bend(h,'Bip01_Neck',Y,hy*.4);bend(h,'Bip01_Head',Y,hy*.6);bend(h,'Bip01_Neck',X,hx*.5*u);bend(h,'Bip01_Head',X,hx*.5*u);
  const g=A.rig(h);for(const[n,sg,o]of[['L',1,0],['R',-1,1.9]]){const m=g[n],w=.07*sin(t*1.7+o)*(.6+.4*sin(t*.31+o)),T1=at(sg*.25,.44+.02*sin(t*1.7+o),.42+w);reach(m.T,m.C,m.O,m.O.getWorldPosition(V()).lerp(T1,u),dir(sg*.55,.5,1));bend(h,`Bip01_${n}_Foot`,X,.35+w)}
  A.grab(h,'R',{p:at(-.2,.9,.22),n:dir(.25,-1,.1)},u,dir(-.8,-.3,-.5));A.grab(h,'L',{p:at(.2,1.0,.34),n:dir(-.15,-1,0)},u,dir(.8,-.3,-.5));if(h.man)h.man.grip=[.35,.7]}
}
