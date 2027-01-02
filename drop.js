// 비행기에서 뛰어내리기: 자유 낙하와 낙하산
import * as T from './three.min.js'
import {origin} from './world.js'
import {Snag} from './snag.js'
const {sin,cos,max,min,abs,hypot,atan2,PI}=Math,lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>max(a,min(b,v))
export const AUTO=130                                 // 땅에서 이 높이(m)가 되면 저절로 펴진다
const A=9.81,Y=6.6
function canopy(){const g=new T.Group,N=18,W=9.4,D=2.9,AR=1.02,R=W/2/AR,pos=[],col=[],ix=[],c1=new T.Color(0xe8641e),c2=new T.Color(0xf4efe2),c3=new T.Color(0x1c4f6e);
 const P=(i,z,top)=>{const a=-AR+2*AR*i/N,t=z/D+.5,th=.42*Math.sqrt(max(0,min(1,(t+.02)*1.1)))*(1-t*.78),r=R+(top?th:0)+(i%2?.05:0)*(top?1:-.3);return [sin(a)*r,cos(a)*r-R+Y+.25*(t-.5)*-1,(D/2-t*D)]}
 const quad=(a,b,c,d,q)=>{const n=pos.length/3;for(const p of[a,b,c,d]){pos.push(...p);col.push(q.r,q.g,q.b)}ix.push(n,n+1,n+2,n,n+2,n+3)}
 const Z=[-D/2,-D*.36,-D*.1,D*.2,D/2];for(let i=0;i<N;i++){const q=i<2||i>N-3?c3:i%4<2?c1:c2;for(const s of[1,0])for(let k=0;k<4;k++)quad(P(i,Z[k],s),P(i+1,Z[k],s),P(i+1,Z[k+1],s),P(i,Z[k+1],s),s?q:q.clone().multiplyScalar(.8));quad(P(i,Z[0],1),P(i+1,Z[0],1),P(i+1,Z[0],0),P(i,Z[0],0),q.clone().multiplyScalar(.25))}
 const e=new T.BufferGeometry;e.setAttribute('position',new T.Float32BufferAttribute(pos,3));e.setAttribute('color',new T.Float32BufferAttribute(col,3));e.setIndex(ix);e.computeVertexNormals();const m=new T.Mesh(e,new T.MeshStandardMaterial({vertexColors:true,roughness:.75,side:T.DoubleSide}));m.castShadow=true;g.add(m)
 const L=[];for(let i=0;i<=N;i+=3)for(const z of[Z[0],Z[2],Z[4]]){const p=P(i,z,0),s=i<N/2?-1:i>N/2?1:z>0?1:-1;L.push(...p,s*.32,2.75,.05);}for(const s of[-1,1])for(const z of[-.06,.1])L.push(s*.32,2.75,.05,s*.19,1.42,z-.05);const le=new T.BufferGeometry;le.setAttribute('position',new T.Float32BufferAttribute(L,3));g.add(g.userData.l=new T.LineSegments(le,new T.LineBasicMaterial({color:0xe8e4d8,transparent:true,opacity:.75})));g.userData.c=m;return g}
function bag(){const g=new T.Group,c=new T.MeshStandardMaterial({color:0x3f5347,roughness:.95}),k=new T.MeshStandardMaterial({color:0x23282a,roughness:.9}),h=new T.Shape,w=.15,l=.23,r=.06;h.moveTo(-w+r,-l);h.lineTo(w-r,-l);h.quadraticCurveTo(w,-l,w,-l+r);h.lineTo(w,l-r);h.quadraticCurveTo(w,l,w-r,l);h.lineTo(-w+r,l);h.quadraticCurveTo(-w,l,-w,l-r);h.lineTo(-w,-l+r);h.quadraticCurveTo(-w,-l,-w+r,-l);const e=new T.ExtrudeGeometry(h,{depth:.06,bevelEnabled:true,bevelThickness:.045,bevelSize:.02,bevelSegments:4});const add=(o,m,x,y,z,a=0)=>{const q=new T.Mesh(o,m);q.position.set(x,y,z);q.rotation.z=a;q.castShadow=true;g.add(q)};add(e,c,0,0,-.05);add(new T.BoxGeometry(.3,.025,.02),k,0,.05,-.095);add(new T.BoxGeometry(.3,.025,.02),k,0,-.1,-.095);for(const s of[-1,1])add(new T.BoxGeometry(.035,.44,.02),k,s*.09,0,-.094);add(new T.BoxGeometry(.05,.05,.03),new T.MeshStandardMaterial({color:0xc8402c,roughness:.6}),.12,-.17,-.1);return g}
export class Drop{
 constructor(w,scene,P,C,I,F,o){Object.assign(this,{w,P,C,I,F,...o});this.g=canopy();this.b=bag();this.g.visible=this.b.visible=false;scene.add(this.g,this.b);this.end=0;this.v=new T.Vector3;this.sn=new Snag(scene,this.bits)}
 // 나무에 걸려 매달린 동안
 get hung(){return this.on?this.sn.s:null}
 get on(){return this.P.mode=='fall'}
 get open(){return this.on&&this.ch>0}
 agl(){const P=this.P;return P.y-max(0,this.ground(P.x,P.z))}
 // vx, vy, vz: 뛰어내릴 때의 속도. pl: 비행기에서
 start(vx,vy,vz,plane){const P=this.P;P.mode=P.pm='fall';P.s=0;P.rl=P.cl=P.rk=P.hg=null;P.vx=P.vz=P.vy=P.sp=0;Object.assign(this,{vx,vy,vz,ch:0,t:0,ro:0,pi:plane?.3:1.2,gh:plane?14:0,end:0});P.yaw=atan2(vx,vz);this.sn.clear();this.g.userData.l.visible=true;this.g.visible=false;this.gy=P.y;this.gx=P.x;this.gz=P.z}
 // 줄을 끊고 떨어진다. 다치는 정도는 떨어진 높이가 정한다
 cut(){const P=this.P;if(!this.sn.cut(this,P))return;P.mode='walk';this.landed(true)}
 pull(){if(!this.on||this.ch)return;this.ch=1e-3;this.snd('roll');this.say(this.mob()?'옆으로 밀면 돌고, 위로 밀면 빠르게, 아래로 밀면 천천히 내려옵니다':'A, D로 돌고 W는 빠르게, S는 천천히 내려옵니다',4200)}
 stop(){this.sn.clear();this.g.visible=this.b.visible=false;this.end=0}
 update(dt,time,hero,turn,X,Zx,plane){const P=this.P,I=this.I,C=this.C,r=hero.root;this.t+=dt;if(this.sn.s){plane.visible=false;const p=this.sn.step(dt,this,P,hero,turn,X,Zx,time);if(p)this.climb(p);return}const agl=this.agl();if(!this.ch&&(agl<AUTO||agl<-this.vy*2.6)){if(this.t>.35||agl<60)this.pull()}
  let sp;if(!this.ch){const d=C.yaw+atan2(-I.x,-I.y),m=min(1,hypot(I.x,I.y)),dive=m>.1&&I.y<-.3?-I.y:0,tx=sin(d)*m*(dive?24:15),tz=cos(d)*m*(dive?24:15),k=min(1,dt*.55);this.vx=lerp(this.vx,tx,k);this.vz=lerp(this.vz,tz,k);const vt=54+20*dive,dr=A*(this.vy/vt)**2;this.vy-=(A-dr)*dt;const y=atan2(sin(C.yaw-P.yaw),cos(C.yaw-P.yaw));P.yaw+=y*min(1,dt*2.4);this.pi=lerp(this.pi,1.38+.75*dive*min(1,-this.vy/25)-.25*max(0,I.y),min(1,dt*1.8));this.ro=lerp(this.ro,I.x*.5,min(1,dt*2.5))}
  else{this.ch=min(1,this.ch+dt/1.3);const o=this.ch*this.ch,f=max(0,-I.y),b=max(0,I.y);P.yaw-=I.x*.95*dt*o;this.ro=lerp(this.ro,I.x*.42*o,min(1,dt*2));const fv=8.5+5*f-4.6*b,sk=5+2.6*f-2*b,k=min(1,dt*(1+1.6*o));this.vx=lerp(this.vx,sin(P.yaw)*fv,k);this.vz=lerp(this.vz,cos(P.yaw)*fv,k);this.vy=lerp(this.vy,-sk,min(1,dt*(.6+2.2*o)));this.pi=lerp(this.pi,.06-.1*b+.08*f,min(1,dt*2.6))}
  P.x+=this.vx*dt;P.y+=this.vy*dt;P.z+=this.vz*dt;this.clamp(P);sp=hypot(this.vx,this.vz);P.sp=sp
  // 비행기는 그대로 날아가 멀어진다
  plane.visible=this.gh>0;if(this.gh>0){this.gh-=dt;const v=this.F.v;this.gx+=sin(this.F.yaw)*v*dt;this.gz+=cos(this.F.yaw)*v*dt;this.gy+=2.5*dt;plane.position.set(this.gx-origin.x,this.gy,this.gz-origin.z);plane.rotation.set(-.04,this.F.yaw,0,'YXZ');plane.userData.prop.rotation.z+=dt*31}
  if(this.ch>.35&&this.sn.touch(this,P)){this.b.visible=false;this.say(this.mob()?'낙하산이 나무에 걸렸습니다. 버튼을 누르면 줄을 끊고, 점프 버튼을 누르면 줄기로 옮겨 탑니다':'낙하산이 나무에 걸렸습니다. R은 줄 끊기, 스페이스는 줄기로 옮겨 타기입니다',4600);return}
  const g=this.ground(P.x,P.z);if(P.y<=max(g,-1.1)){const v=-this.vy,wet=g<-1.25;P.y=wet?-1.4:g;P.mode=wet?'swim':'walk';P.vy=0;const q=min(1,3.2/max(.1,sp));P.vx=this.vx*q;P.vz=this.vz*q;P.land=wet?0:.8;C.dip=wet?0:.2;this.snd(wet?'fish':'land');this.b.visible=false;plane.visible=false;this.end=this.ch?2.6:0;this.ex=P.x;this.ez=P.z;this.ey=max(g,0);this.ea=P.yaw;if(v>9)this.hurt(v,wet);this.landed(!!this.ch,wet);return}
  // 몸
  r.visible=true;r.userData.l=0;hero.w=[1,0,0];hero.act.idle.weight=1;hero.act.walk.weight=hero.act.run.weight=0;hero.mix.update(dt);r.rotation.set(this.pi,P.yaw,this.ro*(this.ch?-1:-1),'YXZ');this.v.set(0,.95,0).applyEuler(r.rotation);r.position.set(P.x-origin.x-this.v.x,P.y+.95-this.v.y,P.z-origin.z-this.v.z);r.updateMatrixWorld(true)
  const o=this.ch,fl=sin(time*13)*.05+sin(time*7.3)*.04,w=this.ch?0:cl(1-(this.pi-1.5)/.5,0,1)*min(1,this.t/.8);if(!o){for(const[s,g]of[['L',1],['R',-1]]){turn(hero,`Bip01_${s}_UpperArm`,Zx,g*(1.25*w+.12+fl));turn(hero,`Bip01_${s}_UpperArm`,X,.25*w);turn(hero,`Bip01_${s}_Forearm`,X,-1.1*w);turn(hero,`Bip01_${s}_Thigh`,Zx,g*(.3*w+.03));turn(hero,`Bip01_${s}_Thigh`,X,.18*w);turn(hero,`Bip01_${s}_Calf`,X,.75*w+fl)}turn(hero,'Bip01_Head',X,-.5)}
  else{const u=min(1,o*1.6);for(const[s,g]of[['L',1],['R',-1]]){turn(hero,`Bip01_${s}_UpperArm`,X,-2.55*u+g*I.x*.25+.5*max(0,I.y));turn(hero,`Bip01_${s}_Forearm`,X,-.55*u-.6*max(0,I.y));turn(hero,`Bip01_${s}_Thigh`,X,-.32*u+sin(time*1.3+g)*.05);turn(hero,`Bip01_${s}_Calf`,X,.42*u)}}
  this.v.set(0,1.3,-.2).applyEuler(r.rotation);this.b.visible=!o;this.b.position.copy(r.position).add(this.v);this.b.rotation.copy(r.rotation)
  this.g.visible=o>0;if(o){const e=o<1?1-(1-o)**2:1,br=1+.012*sin(time*3.1);this.g.position.set(P.x-origin.x,P.y+.05,P.z-origin.z);this.g.rotation.set(.04*sin(time*.9)+(1-e)*-.7,P.yaw,-this.ro*1.15,'YXZ');this.g.scale.set(.12+.88*e*br,.55+.45*e,.2+.8*e)}}
 // 내려선 뒤 낙하산이 뒤로 내려앉아 사라진다
 after(dt,time){if(this.sn.draw(this.g,this.P,time)||!this.end)return;this.end-=dt;if(this.end<=0||this.on){this.end=0;if(!this.on)this.g.visible=false;return}const u=cl(1-(this.end-1)/1.6,0,1),f=cl(this.end,0,1),e=u*u;this.g.visible=true;this.g.position.set(this.ex-origin.x-sin(this.ea)*e*5,this.ey-e*Y*.16,this.ez-origin.z-cos(this.ea)*e*5);this.g.rotation.set(-e*1.35,this.ea,0,'YXZ');this.g.scale.set((1-.35*e)*(.3+.7*f),(1-.25*e)*f,1)}
}
