// 바다: 걸어 들어가기, 뛰어들기, 선헤엄, 개구리헤엄, 자유형, 곤두박이 잠수, 물속 헤엄, 떠오르기, 걸어 나오기
// 자세 하나는 숫자 묶음 N개로 적고(몸 기준 미터: x 왼쪽, y 머리 쪽, z 배 쪽) 여러 자세를 비율대로 섞어 손발을 reach()로 맞춘다
import * as T from './three.min.js'
import {origin} from './world.js'
import {reach,bend} from './man.js'
import {Bits} from './act.js'
const {sin,cos,min,max,abs,hypot,PI,atan2,exp,random}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>(x=cl((x-a)/(b-a)),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),X=V(1),Y=V(0,1),Z=V(0,0,1)
export const SURF=-1.32      // 얼굴이 물 밖에 나오는 P.y
// 돌고 도는 박자표 [[때,값…]…] (마지막은 처음으로 이어진다)
const loop=(u,K)=>{u-=Math.floor(u);let i=K.length-1;while(i>0&&u<K[i][0])i--;const a=K[i],b=K[(i+1)%K.length],e=i==K.length-1?1:b[0],t=ss(a[0],e,u);return a.slice(1).map((v,k)=>mix(v,b[k+1],t))}
// 개구리헤엄: 뻗어 미끄러지고, 벌려 당기고, 모아 내민다. 발은 접었다가 벌려 찬다
const BA=[[0,.07,1.97,.06],[.22,.08,1.97,.08],[.36,.44,1.74,.14],[.5,.4,1.4,.3],[.6,.12,1.3,.3],[.76,.07,1.62,.24],[.9,.07,1.95,.08]],BL=[[0,.07,.06,0],[.42,.08,.07,-.03],[.66,.17,.5,-.27],[.76,.4,.36,-.12],[.86,.34,.12,-.02],[.94,.07,.06,0]]
// 자유형: 들어가 잡고, 몸 밑으로 당기고, 허벅지까지 민 뒤 팔꿈치를 높여 물 위로 돌아온다
const CA=[[0,.13,1.95,.08],[.14,.15,1.84,.3],[.34,.08,1.36,.44],[.5,.2,.92,.2],[.58,.3,.84,-.1],[.7,.46,1.1,-.38],[.82,.4,1.5,-.4],[.93,.2,1.88,-.16]]
// 자세 값 차례: 0-2 왼손, 3-5 오른손, 6-8 왼발, 9-11 오른발, 12 숙임, 13 비틀기, 14 고개, 15 고개 돌림, 16 몸 굴림, 17 발끝 펴기, 18 팔꿈치를 등 쪽으로(왼), 19 (오른), 20 무릎 벌림
const pose=(l,r,fl,fr,o={})=>[...l,-r[0],r[1],r[2],...fl,-fr[0],fr[1],fr[2],o.ln||0,o.tw||0,o.hd||0,o.hy||0,o.rl||0,o.ft??1,o.el||0,o.er||0,o.kn||0]
const P0={
 // 선헤엄: 손은 옆에서 8자로 젓고 다리는 번갈아 돌린다
 tread(t){const a=t*2.5,k=t*5.2;return pose([.44+.14*cos(a),1.16+.03*sin(2*a),.28+.1*sin(a)],[.44+.14*cos(a+.4),1.16+.03*sin(2*a),.28+.1*sin(a+.4)],[.2+.13*cos(k),.24+.07*sin(k),.06+.16*sin(k)],[.2+.13*cos(k+PI),.24+.07*sin(k+PI),.06+.16*sin(k+PI)],{ln:.1,hd:-.16,ft:.25,kn:.6})},
 breast(c){const h=loop(c,BA),f=loop(c,BL),up=ss(.34,.56,c%1)*(1-ss(.66,.86,c%1)),b=ss(.44,.66,c%1)*(1-ss(.8,.9,c%1));return pose(h,h,f,f,{ln:-.1-.3*up,hd:-.55-.3*up,ft:1-.9*b,kn:b})},
 // 물속에서는 더 길게 미끄러지고 고개를 덜 든다
 under(c){const h=loop(c,BA),f=loop(c,BL),b=ss(.44,.66,c%1)*(1-ss(.8,.9,c%1)),w=.07*sin(c*2*PI);return pose(h,h,f,f,{ln:-.06+w,hd:-.42,ft:1-.9*b,kn:b})},
 crawl(c){const k=c*6*PI,l=loop(c,CA),r=loop(c+.5,CA),rl=.5*sin(c*2*PI+.5),br=ss(.3,.48,(c/2%1)*2)*(1-ss(.72,.95,(c/2%1)*2))*((c/2)%1<.5?1:0);return pose(l,r,[.09,.09,.02+.17*sin(k)],[.09,.09,.02-.17*sin(k)],{rl,hd:-.3,hy:1.05*br,ft:1.1,el:ss(.5,.62,c%1)*(1-ss(.9,1,c%1)),er:ss(.5,.62,(c+.5)%1)*(1-ss(.9,1,(c+.5)%1))})},
 // 물속에서 서두를 때: 팔을 붙이고 온몸으로 물결치며 찬다
 dolphin(c){const k=c*2*PI,a=.26*sin(k),b=.2*sin(k-1);return pose([.1,1.96,.05+.06*sin(k+1)],[.1,1.96,.05+.06*sin(k+1)],[.08,.1,a],[.08,.1,a],{ln:.16*sin(k+1.4),hd:-.2+b*.4,ft:1.1})},
 // 물속에 멈춰 떠 있기
 hover(t){const a=t*1.5,k=t*1.9;return pose([.48+.1*cos(a),1.2+.04*sin(2*a),.22+.12*sin(a)],[.48+.1*cos(a+.5),1.2+.04*sin(2*a+.5),.22+.12*sin(a+.5)],[.13,.24+.07*sin(k),-.12+.1*sin(k)],[.13,.24-.07*sin(k),-.12-.1*sin(k)],{ln:.12,hd:-.12,ft:.9})},
 // 떠오르기: 위를 보며 한 손을 수면으로 뻗고, 다른 손은 옆으로 물을 밀어 내린다
 rise(c){const k=c*5*PI,d=(c*.8)%1,s=ss(0,.45,d)*(1-ss(.6,1,d));return pose([mix(.3,.24,s)+.24*sin(s*PI),mix(1.72,.92,s),.1],[.08,2.0,.14+.03*sin(k*.4)],[.1,.09,.02+.19*sin(k)],[.1,.09,.02-.19*sin(k)],{ln:-.1,hd:-.55,tw:.12,ft:1.1})},
 // 곤두박이: 허리를 꺾어 머리부터 내려가고 다리는 물 위로 뻗는다
 duck(u){const s=ss(.35,.8,u);return pose([mix(.09,.34,s),mix(1.96,1.02,s),mix(.1,.2,s)],[mix(.09,.34,s),mix(1.96,1.02,s),mix(.1,.2,s)],[.07,.06,.05*sin(u*9)],[.07,.06,-.05*sin(u*9)],{hd:.25*(1-s),ft:1.15})}}
const KEY=Object.keys(P0)

export class Swim{
 constructor(scene,act,w){Object.assign(this,{scene,act,w});this.W={tread:1};this.c=0;this.t=0;this.rx=0;this.wv=0;this.dk=null;this.drip=0;this.was=0;this.foot=0;
  const bg=new T.SphereGeometry(1,8,6);this.bub=new Bits(scene,{geo:bg,mat:new T.MeshStandardMaterial({color:0xe8fbff,roughness:.08,metalness:.1,transparent:true,opacity:.5,depthWrite:false,emissive:0x6fb4c4,emissiveIntensity:.35}),n:160,top:-.02});
  const g=new T.RingGeometry(.8,1,44);g.rotateX(-PI/2);this.R=Array.from({length:14},()=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));m.visible=false;m.renderOrder=3;scene.add(m);return{m,t:9}})}
 ring(x,z,o=.3,s=.25,v=.9){const r=this.R.reduce((a,b)=>b.t/b.L>a.t/a.L||!b.L?b:a);Object.assign(r,{x,z,o,s,v,t:0,L:1.3})}
 drops(x,z,n,v,y=.03){this.act.bits.add({x:x-origin.x,y,z:z-origin.z},n,[0xf4fbff,0xd4e8f0,0xa8cede],{v:v*.7,up:v*1.5,r:.013+.006*v,t:.6+.12*v})}
 bubbles(p,n,v=.3,r=.012){this.bub.add(p,n,[0xffffff],{v,up:.5,r,t:3.2,g:-1.1,cap:.75,wob:1})}
 // 물에 부딪히는 물보라. v 세기 0~1
 splash(x,z,v,snd){this.drops(x,z,10+46*v|0,1.1+2.6*v);this.ring(x,z,.35+.4*v,.25,1+1.2*v);if(v>.3)this.ring(x,z,.3+.3*v,.1,.7+.8*v);snd?.(v>.3?'splash':'wet')}
 // 곤두박이 잠수를 시작한다
 duck(P){if(P.y<SURF-.5||this.dk!=null)return false;this.dk=0;return true}
 // 헤엄 속도와 위아래. going 서두르기, mag 스틱 크기
 move(dt,P,I,C,going,mag,ground,snd){const fw=mag>.08&&I.y<.3,sf=P.y>SURF-.45,look=C.pitch<-.32||P.y<-1.9?C.pitch+.12:0;let dive=fw?cl(look,-1.2,1.2):0;if(sf&&fw&&dive<-.3&&!I.up&&this.dk==null)this.duck(P);
  const top=(going?3.4:1.7)*(P.bf?.swim?1.6:1);P.sp+=((mag>.08?top*mag:0)-P.sp)*min(1,dt*(mag>.08?3:1.6));let vy=sin(dive)*P.sp;if(I.up){vy=2.1;this.dk=null}
  if(this.dk!=null){this.dk+=dt;const d=ground(P.x,P.z)+.7;vy=this.dk<.3?-.5:-2.3;if(this.dk>1.5||P.y<d){this.dk=null}}
  // 저은 순간 나아가고 미끄러지며 느려진다
  const gl=going?0:.28*sin((this.c%1)*2*PI-2.2),ch=fw&&!I.up?cos(dive):1,v=P.sp*ch*(1+gl)*(this.dk!=null?.6:1);P.x+=sin(P.yaw)*v*dt;P.z+=cos(P.yaw)*v*dt;this.h=v;
  const wave=.035*sin(this.t*1.4)+.018*sin(this.t*2.3+1),free=this.dk!=null||dive<-.1&&fw;if(sf&&!free&&!(I.up&&P.y<SURF-.1))this.wv+=((SURF+wave-P.y)*16-this.wv*4.2)*dt;else this.wv+=(vy-this.wv)*min(1,dt*(this.dk!=null?6:I.up?3:4));P.y+=this.wv*dt;
  const g=ground(P.x,P.z);if(P.y<g+.45){P.y+=(g+.45-P.y)*min(1,dt*8);this.wv=max(0,this.wv)}if(P.y>SURF+.34){P.y=SURF+.34;this.wv=min(0,this.wv)}P.pitch+=((fw?dive:0)-P.pitch)*min(1,dt*3)||0;P.vy=0;P.sw+=dt*(1.6+P.sp*1.9)}
 // 몸을 눕히고 팔다리를 젓는다. turn은 쓰지 않고 뼈를 바로 맞춘다
 pose(dt,P,h,snd){this.t+=dt;const R=h.root,r=this.act.rig(h),sf=P.y>SURF-.5,sp=abs(this.h||0),vy=this.wv,run=P.sp>2.3,mv=P.sp>.3,up=vy>.75&&!sf||vy>1.1;
  // 물에 막 들어왔을 때와 수면을 뚫을 때
  if(!this.in){this.in=1;const f=cl(-(P.fvy||0)/9,0,1);this.W={tread:1};this.rx=.1;this.splash(P.x+sin(P.yaw)*.3,P.z+cos(P.yaw)*.3,.25+.75*f,snd);if(f>.35){this.wv=-2.2-3.4*f;this.cloud=.6}this.ab=0}
  const hy=P.y+1.05+.62*cos(this.rx),ab=hy>-.06?1:0;if(ab&&!this.ab&&this.uw>.7){const f=cl(.3+vy*.28);this.splash(P.x+sin(P.yaw)*.2,P.z+cos(P.yaw)*.2,f,snd);this.drip=3;this.gasp=.9;snd?.('gasp')}this.ab=ab;this.uw=ab?0:(this.uw||0)+dt;this.gasp=max(0,(this.gasp||0)-dt);
  const k=this.dk!=null?'duck':up?'rise':sf?(run?'crawl':mv?'breast':'tread'):run?'dolphin':mv||abs(vy)>.5?'under':'hover';this.k=k;const kk=(k=='breast'||k=='crawl')&&this.rx<.8?'tread':k,q=min(1,dt*(k=='duck'?9:k=='crawl'?4.5:5));let sum=0;for(const n of KEY){const w=this.W[n]=(this.W[n]||0)+((n==kk?1:0)-(this.W[n]||0))*q;if(w<.004)this.W[n]=0;sum+=this.W[n]}
  const oc=this.c;this.c+=dt*(k=='crawl'?.62+.13*sp:k=='dolphin'?1.5:k=='rise'?.95:.3+.24*sp);const O=Array(21).fill(0);for(const n of KEY){const w=this.W[n]/sum;if(!w)continue;const a=P0[n](n=='duck'?cl((this.dk??1.5)/1.5):n=='tread'||n=='hover'?this.t:this.c);for(let i=0;i<21;i++)O[i]+=a[i]*w}
  // 몸이 기우는 각: 0 서 있음, PI/2 엎드림, PI 거꾸로
  const sv=hypot(sp,vy);let rx=k=='tread'?.14:k=='hover'?.55:k=='breast'?1.22:k=='crawl'?1.5:k=='duck'?(this.dk<.34?1.7+.9*ss(0,.34,this.dk):2.85):sv>.2?atan2(sp,vy):1.3;if(k=='under'||k=='dolphin')rx=max(rx,.25);this.rv=(this.rv||0)+((rx-this.rx)*(k=='duck'?60:26)-(this.rv||0)*(k=='duck'?14:9.5))*min(dt,.04);this.rx+=this.rv*min(dt,.04);
  const pike=k=='duck'?1.15*ss(0,.2,this.dk)*(1-ss(.3,.62,this.dk)):0;R.rotation.order='YXZ';R.rotation.set(this.rx,P.yaw,0);R.rotateY(O[16]);const lift=sf?(0.17*(this.W.crawl||0)-.05*(this.W.breast||0))*ss(.6,1.3,this.rx):0;R.position.copy(V(P.x-origin.x,P.y+1.05+lift,P.z-origin.z)).sub(V(0,1,0).applyQuaternion(R.quaternion));R.updateMatrixWorld(true);
  const at=(x,y,z)=>V(x,y,z).applyQuaternion(R.quaternion).add(R.position),dir=(x,y,z)=>V(x,y,z).applyQuaternion(R.quaternion);for(const[n,w]of[['Spine',.45],['Spine1',.33],['Spine2',.22]]){bend(h,'Bip01_'+n,X,(O[12]+pike)*w);if(O[13])bend(h,'Bip01_'+n,Y,O[13]*w)}bend(h,'Bip01_Neck',X,(O[14]-.25*this.gasp)*.5);bend(h,'Bip01_Head',X,(O[14]-.25*this.gasp)*.5);if(O[15])bend(h,'Bip01_Neck',Y,-O[15]*.4),bend(h,'Bip01_Head',Y,-O[15]*.6);
  for(const[s,i,sg,e]of[['L',0,1,18],['R',3,-1,19]]){const b=r[s],t=at(O[i],O[i+1]-pike*.35,O[i+2]+pike*.75);reach(b.U,b.F,b.H,t,dir(sg*.8,-.15,-.15-1.6*O[e]))}
  for(const[s,i,sg]of[['L',6,1],['R',9,-1]]){const b=r[s];reach(b.T,b.C,b.O,at(O[i],O[i+1],O[i+2]),dir(sg*(.12+.9*O[20]),.1,1));bend(h,`Bip01_${s}_Foot`,X,O[17]*.95)}
  if(h.man)h.man.grip=[.12,.12];
  // 물방울, 물결, 거품
  const px=P.x+sin(P.yaw)*.5,pz=P.z+cos(P.yaw)*.5,H=h.bones.Bip01_Head;if(sf){if((this.nr=(this.nr||0)-dt*(1+sp*1.5))<0){this.nr=1.15;this.ring(P.x+sin(P.yaw)*(mv?.3:0),P.z+cos(P.yaw)*(mv?.3:0),.16+.05*sp,.3,.55+.1*sp)}
   if(k=='crawl'){for(const o of[0,.5])if(Math.floor(this.c+o)>Math.floor(oc+o)){const s=o?-1:1;this.drops(P.x+sin(P.yaw)*.95+cos(P.yaw)*.15*s,P.z+cos(P.yaw)*.95-sin(P.yaw)*.15*s,7,1.1);snd?.('wet')}if((this.nk=(this.nk||0)-dt)<0){this.nk=.12;this.drops(P.x-sin(P.yaw)*.9,P.z-cos(P.yaw)*.9,3,1.25)}}
   else if(k=='breast'&&Math.floor(this.c-.5)>Math.floor(oc-.5)){snd?.('wet');this.drops(px,pz,3,.5)}if(k=='duck'&&this.dk>.3&&!this.ds){this.ds=1;this.splash(P.x,P.z,.35,snd)}}if(k!='duck')this.ds=0;
  if(!ab){const m=H.getWorldPosition(V()).add(dir(0,.05,.14));if(this.cloud>0){this.cloud-=dt;for(let i=0;i<5;i++)this.bubbles(at((random()-.5)*.8,random()*1.7,(random()-.5)*.5),1,.4,.022)}if((this.nb=(this.nb??.6)-dt*(k=='rise'?2.6:k=='dolphin'?1.6:1))<0){this.nb=1.9+random()*1.1;this.blow=.45;snd?.('bub')}if(this.blow>0){this.blow-=dt;this.bubbles(m,1,.16,.007+.012*random())}if(k=='dolphin'&&random()<dt*9)this.bubbles(at(0,.1,0),1,.2,.008)}else this.cloud=0;
  this.drip=5;P.pitch=P.pitch||0;this.lie=ss(.1,1.3,this.rx)}
 // 허리까지 찬 물을 걸을 때: 팔을 들고 물살을 가른다. 나온 뒤에는 물이 뚝뚝 떨어진다
 wade(dt,P,h,snd,busy){const d=-P.y,sp=P.sp||0;if(this.in){this.in=0;this.W={};this.dk=null;this.out=.8;this.uw=0;this.wv=0;this.splash(P.x,P.z,.22,snd)}
  if(d>.06&&sp>.3&&!(P.y>h.root.position.y+.2)){this.foot+=dt*sp;const st=.62;if(this.foot>st){this.foot-=st;this.sd=-(this.sd||1);const x=P.x+cos(P.yaw)*.12*this.sd+sin(P.yaw)*.25,z=P.z-sin(P.yaw)*.12*this.sd+cos(P.yaw)*.25,k=cl(d/.35)*(1-.55*cl((d-.5)/.5));this.drops(x,z,3+9*k*min(1,sp/3)|0,.5+.9*k*min(1.6,sp/2));this.ring(x,z,.22+.1*k,.14,.7);snd?.('wet')}}
  // 첨벙 뛰어 들어온 얕은 물
  if(P.fvy<-3&&d>.1&&P.vy==0){this.splash(P.x,P.z,cl(-P.fvy/10,.2,.8),snd);P.fvy=0}
  this.out=max(0,(this.out||0)-dt);const w=(this.ww=(this.ww||0)+((d>.55&&!busy?ss(.45,.75,d):0)-(this.ww||0))*min(1,dt*5)),o=busy?0:ss(0,.5,this.out);if(w>.02||o>.02){const a=this.act;h.root.updateMatrixWorld(true);a.q=h.root.quaternion;a.base=h.root.position.clone();const k=(P.ph||0)*2*PI,m=min(1,sp/1.2),y=max(1.02,d+.14),W=max(w,o*.7);this.wd=1;
   a.pose(h,{R:{p:a.at(-.44-.05*sin(k)*m,y+.05*sin(k)*m,.22+.14*sin(k)*m),g:.2},L:{p:a.at(.44-.05*sin(k)*m,y-.05*sin(k)*m,.22-.14*sin(k)*m),g:.2},ln:.1+.1*m+.3*o,tw:-.2*sin(k)*m,rl:.05*cos(k)*m,hd:-.06},W,0)}else if(this.wd){this.wd=0;if(h.man)h.man.grip=null}
  if(this.drip>0&&d<.9){this.drip-=dt;if((this.nd=(this.nd||0)-dt)<0){this.nd=.05+.16*(1-this.drip/5);const q=h.root.quaternion,s=V((random()-.5)*.6,.5+random()*.85,(random()-.4)*.25).applyQuaternion(q).add(h.root.position);this.act.bits.add(s,1,[0xdcf0f8,0xb0d4e4],{v:.1,up:.05,r:.008,t:.7})}}}
 tick(dt,P){if(P.mode!='swim'&&P.mode!='walk')this.in=0;this.bub.tick(dt,P);for(const r of this.R){if(!r.L)continue;r.t+=dt;const u=r.t/r.L;r.m.visible=u<1;if(u>=1)continue;r.m.material.opacity=r.o*(1-u)*(1-u);r.m.scale.setScalar(r.s+r.v*r.t);r.m.position.set(r.x-origin.x,.035,r.z-origin.z)}}
}
