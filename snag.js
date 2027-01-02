// 낙하산이 나무에 걸리기: 큰 나무 가지 속으로 파고들면 걸려 줄에 매달리고, 스치면 잎만 떨어진다
import * as T from './three.min.js'
import {origin} from './world.js'
const {sin,cos,max,min,hypot,atan2,PI}=Math,cl=(v,a,b)=>max(a,min(b,v)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const A=9.81,HAR=1.3,CORE=.42,ROPE=3.3,LINES=10,LEAF=[0x5a7c34,0x6f9440,0x48682c,0x86a050]   // HAR 발에서 어깨끈까지, CORE 가지 폭에서 걸리는 안쪽 비율
const memo=new Map
// 나무 모형의 높이마다 가지가 뻗은 폭 (크기 1)
function crown(key,geo){let e=memo.get(key);if(e)return e;let H=0;for(const g of geo){g.boundingBox||g.computeBoundingBox();H=max(H,g.boundingBox.max.y)}const N=12,B=Array.from({length:N},()=>[]);for(const g of geo){const p=g.attributes.position,st=max(1,p.count/12000|0);for(let i=0;i<p.count;i+=st){const y=p.getY(i);if(y>0)B[min(N-1,y/H*N|0)].push(hypot(p.getX(i),p.getZ(i)))}}
 e={H,r:B.map(b=>b.length<6?0:b.sort((a,c)=>a-c)[b.length*.85|0])};memo.set(key,e);return e}
export class Snag{
 constructor(scene,bits){Object.assign(this,{bits,s:null,left:null,skip:new Set});const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(LINES*2*2*3),3));this.ln=new T.LineSegments(g,new T.LineBasicMaterial({color:0xe8e4d8,transparent:true,opacity:.8}));this.ln.frustumCulled=false;this.ln.visible=false;scene.add(this.ln)}
 clear(){this.s=this.left=null;this.skip.clear();this.ln.visible=false}
 geo(p,D){return p.k?[D.flora.im[p.k]?.a.geometry].filter(Boolean):D.veg.pro[D.veg.names[p.t]].parts.map(q=>q[0])}
 shape(p,D){const g=this.geo(p,D);return g.length?crown(p.k||'t'+p.t,g):null}
 leaves(x,y,z,n,up=.6){this.bits.add(V(x-origin.x,y,z-origin.z),n,LEAF,{v:1.5,up,r:.045,t:3.4,g:1.4,sh:1.5})}
 // 내려오는 몸이 가지에 닿았는지. 걸리면 true
 touch(D,P){for(const[x,z,,p]of[...D.veg.colliders,...D.flora.colliders]){if(!p||p.t>6&&p.t<10||p.t==3)continue;const d=hypot(x-P.x,z-P.z);if(d>9)continue;const c=this.shape(p,D);if(!c)continue;const top=c.H*p.s,h=P.y+1-p.y;if(top<6||h<3.6||h>top)continue;const r=c.r[min(c.r.length-1,h/top*c.r.length|0)]*p.s;if(d>r)continue;if(d<r*CORE||d<.6){this.hang(D,P,p,top);return true}
   if(!this.skip.has(p)){this.skip.add(p);this.leaves(P.x,P.y+1.4,P.z,16);D.vx*=.8;D.vz*=.8;D.snd('step')}}return false}
 hang(D,P,p,top){const t=D.veg.trunk(p,P.y+1-p.y);let a=atan2(P.x-t.x,P.z-t.z);const d=max(t.r+1.15,hypot(P.x-t.x,P.z-t.z)),g=D.ground(P.x,P.z),y=min(p.y+top*.94,max(P.y+HAR+ROPE*.7,g+6)),L=min(ROPE,max(1.2,y-g-HAR-1.4));
  this.s={p,t:0,a:0,px:t.x+sin(a)*d,pz:t.z+cos(a)*d,py:y,L,x:P.x,y:P.y+HAR,z:P.z,vx:D.vx*.75,vy:D.vy,vz:D.vz*.75,yaw:P.yaw,tilt:(P.x*7+P.z*3)%1*.5-.25,go:0};D.vx=D.vy=D.vz=0;this.leaves(P.x,y-.4,P.z,40);this.leaves(P.x,P.y+1.6,P.z,18);D.snd('fall')}
 // 매달린 동안. true를 돌려주면 줄기를 잡았다는 뜻
 step(dt,D,P,hero,turn,X,Zx,time){const s=this.s,C=D.C,I=D.I,r=hero.root;s.t+=dt;const tr=D.veg.trunk(s.p,max(.5,s.y-.4-s.p.y));
  if(s.go){s.go=min(1,s.go+dt/.75);const u=s.go*s.go*(3-2*s.go),a=atan2(s.px-tr.x,s.pz-tr.z),e=tr.r+.34;s.x=s.fx+(tr.x+sin(a)*e-s.fx)*u;s.z=s.fz+(tr.z+cos(a)*e-s.fz)*u;s.y=s.fy+sin(u*PI)*.25;s.yaw+=atan2(sin(a+PI-s.yaw),cos(a+PI-s.yaw))*min(1,dt*7)}
  else{const n=max(1,Math.ceil(dt/.012)),h=dt/n,m=min(1,hypot(I.x,I.y)),a=C.yaw+atan2(-I.x,-I.y),f=m>.15?2.1*m:0;for(let i=0;i<n;i++){s.vx+=sin(a)*f*h;s.vz+=cos(a)*f*h;s.vy-=A*h;const k=Math.exp(-h*.42);s.vx*=k;s.vz*=k;s.vy*=k;s.x+=s.vx*h;s.y+=s.vy*h;s.z+=s.vz*h;
    const dx=s.x-s.px,dy=s.y-s.py,dz=s.z-s.pz,l=hypot(dx,dy,dz);if(l>s.L){const q=s.L/l,v=(s.vx*dx+s.vy*dy+s.vz*dz)/l;s.x=s.px+dx*q;s.y=s.py+dy*q;s.z=s.pz+dz*q;if(v>0){if(v>3&&!s.a){s.a=1;this.leaves(s.px,s.py-.5,s.pz,22);D.snd('land')}s.vx-=v*dx/l;s.vy-=v*dy/l;s.vz-=v*dz/l}}
    const ex=s.x-tr.x,ez=s.z-tr.z,e=hypot(ex,ez)||1,R=tr.r+.36;if(e<R){const v=(s.vx*ex+s.vz*ez)/e;s.x=tr.x+ex/e*R;s.z=tr.z+ez/e*R;if(v<0){s.vx-=1.35*v*ex/e;s.vz-=1.35*v*ez/e;if(v<-1)D.snd('step')}}}
   s.yaw+=(.16*sin(time*.5+s.tilt*9)+(m>.15?atan2(sin(a-s.yaw),cos(a-s.yaw))*.9:0))*dt}
  P.x=s.x;P.z=s.z;P.y=s.y-HAR;P.yaw=s.yaw;P.sp=0;
  // 몸: 줄이 당기는 쪽으로 기울고, 두 손으로 어깨끈을 잡고 다리를 버둥거린다
  const up=V(s.px-s.x,max(.3,s.py-s.y),s.pz-s.z).normalize().lerp(V(0,1,0),s.go),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),up).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),s.yaw)),w=max(.16,Math.exp(-s.t*.5))*(1-s.go);r.visible=true;r.userData.l=0;hero.w=[1,0,0];hero.act.idle.weight=1;hero.act.walk.weight=hero.act.run.weight=0;hero.mix.update(dt);r.quaternion.copy(q);const o=V(0,HAR,0).applyQuaternion(q);r.position.set(s.x-origin.x-o.x,s.y-o.y,s.z-origin.z-o.z);r.updateMatrixWorld(true);
  for(const[n,g]of[['L',1],['R',-1]]){const k=sin(time*(2.2+3*w)+(g>0?0:PI));turn(hero,`Bip01_${n}_UpperArm`,X,-2.5+.06*k);turn(hero,`Bip01_${n}_Forearm`,X,-.6);turn(hero,`Bip01_${n}_Thigh`,X,-.3-.5*w*k-.35*s.go);turn(hero,`Bip01_${n}_Calf`,X,.4+.6*w*(1+k)*.5+.3*s.go)}turn(hero,'Bip01_Head',X,-cl(C.pitch,-.6,.5)*.5-.1);
  if(s.go>=1){this.drop();return s.p}return null}
 reach(){const s=this.s;if(!s||s.go||s.t<.5)return;s.go=.001;s.fx=s.x;s.fy=s.y;s.fz=s.z}
 // 줄이 끊어지거나 벗은 뒤 낙하산은 나무에 남는다
 drop(){this.left=this.s;this.s=null}
 cut(D,P){const s=this.s;if(!s||s.go||s.t<.4)return false;this.leaves(s.px,s.py-.4,s.pz,14);D.snd('s');P.vx=s.vx;P.vz=s.vz;P.vy=s.vy;this.drop();return true}
 // 가지에 걸쳐진 천과 줄
 draw(g,P,time){const s=this.s||this.left;if(!s)return false;if(!this.s&&hypot(s.px-P.x,s.pz-P.z)>140){this.clear();g.visible=false;return false}const u=min(1,s.t/.7),e=u*u*(3-2*u),b=sin(time*1.3)*.02;g.visible=true;g.userData.l.visible=false;const sx=1-.42*e,sy=1-.35*e,sz=1-.1*e;g.scale.set(sx,sy,sz);g.rotation.set(.16*e+b,s.yaw0??=s.yaw,s.tilt*e+b,'YXZ');g.position.set(s.px-origin.x,s.py-4.9*sy,s.pz-origin.z);g.updateMatrixWorld(true);
  const p=this.ln.geometry.attributes.position,E=V(),H=V(),M=V(),W=this.s,c=cos(s.yaw),n=sin(s.yaw);for(let i=0;i<LINES;i++){const k=i/(LINES-1),sd=k<.5?-1:1;E.set((k-.5)*7.4,4.55+1.5*(1-(2*k-1)**2),i%2?.9:-.9).applyMatrix4(g.matrixWorld);if(W&&!W.go)H.set(s.x-origin.x+c*sd*.19,s.y+.12,s.z-origin.z-n*sd*.19);else H.set(s.px-origin.x+sd*(.25+.1*(i%3)),s.py-s.L*(.55+.08*(i%4))+b,s.pz-origin.z+.12*(i%3-1));M.copy(E).lerp(H,.5);M.y-=W?.05:.25;const o=i*4;p.setXYZ(o,E.x,E.y,E.z);p.setXYZ(o+1,M.x,M.y,M.z);p.setXYZ(o+2,M.x,M.y,M.z);p.setXYZ(o+3,H.x,H.y,H.z)}p.needsUpdate=true;this.ln.visible=true;return true}
}
