// 동물 몸 움직임: 한 덩어리 모형을 꼭짓점 단위로 휘게 한다. 목과 꼬리, 무릎과 발목, 날개 손목, 몸 물결
import * as T from './three.min.js'
const {sin,cos,abs,min,max,PI,atan2,asin,hypot,floor}=Math,TAU=PI*2,cl=(x,a,b)=>x<a?a:x>b?b:x,fr=x=>x-floor(x)
const GL=`uniform vec4 rH,rQ,rT,rB,rL,rF;uniform vec3 rW,rD,rE;uniform float rK;
void rx(inout vec3 p,inout vec3 n,vec3 o,float a){float c=cos(a),s=sin(a);p-=o;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p+=o;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
void ry(inout vec3 p,inout vec3 n,vec3 o,float a){float c=cos(a),s=sin(a);p-=o;p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c);p+=o;n.xz=vec2(n.x*c+n.z*s,-n.x*s+n.z*c);}
void rz(inout vec3 p,inout vec3 n,vec3 o,float a){float c=cos(a),s=sin(a);p-=o;p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);p+=o;n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);}
void rigf(inout vec3 p,inout vec3 n){
 if(rK<1.5){vec3 b=p,o=vec3(0.,rQ.x,rQ.y);float w=clamp((dot(p.yz-o.yz,rD.xy)-rQ.z)/(rQ.w-rQ.z),0.,1.);w=w*w*(3.-2.*w);float tw=clamp((rT.w-p.z)/rB.z,0.,1.);
  float br=1.+rB.x*(1.-w)*(1.-tw);p.x*=br;p.y=rQ.x+(p.y-rQ.x)*(1.+(br-1.)*.7);
  if(w>0.){rz(p,n,o,rH.z*w);rx(p,n,o,rH.x*w);ry(p,n,o,rH.y*w);p.z+=rH.w*w;}
  if(tw>0.){vec3 q=vec3(0.,rQ.x,rT.w);p.x*=1.+rT.z*tw;rx(p,n,q,rT.x*tw);ry(p,n,q,rT.y*tw);}
  float e=clamp((rE.x-b.z)/rE.y,0.,1.);float wv=sin(rW.y+rW.z*b.z);p.x+=rW.x*wv*(.25+.75*e)*(1.-.7*w);p.y+=rB.y*wv*e*e;}
 else if(rK<2.5){float f=smoothstep(rL.z+rE.y,rL.z-rE.y*.4,p.y);rx(p,n,vec3(0.,rL.z,rE.x),rL.w*f);float w=smoothstep(rL.x+rE.z,rL.x-rE.z,p.y);rx(p,n,vec3(0.,rL.x,rD.x),rL.y*w);}
 else{float u=abs(p.x)/rE.x,s=rE.y;rx(p,n,vec3(0.),rF.z*u);p.z-=rF.w*u*u*rE.x*.5;p.x*=1.-rF.w*.5*u;float w=smoothstep(.3,.62,u);rz(p,n,vec3(s*rE.x*.42,0.,0.),s*rF.y*w);rz(p,n,vec3(0.),s*rF.x*u);}}
`
const V4=(a=0,b=0,c=0,d=0)=>({value:new T.Vector4(a,b,c,d)}),V3=(a=0,b=0,c=0)=>({value:new T.Vector3(a,b,c)})
function mat(m,K){const u={rH:V4(),rQ:V4(0,0,0,1),rT:V4(0,0,0,-99),rB:V4(0,0,1,0),rL:V4(),rF:V4(),rW:V3(),rD:V3(0,1,0),rE:V3(0,1,1),rK:{value:K}},c=m.clone();c.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=GL+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvec3 rp=position;rigf(rp,objectNormal);').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=rp;')};c.customProgramCacheKey=()=>'rig';return [c,u]}
// 모형에 관절을 단다. kind: bird, quad, liz, sea(위아래로 물결), bat
export function rig(g,kind,root=g){const R={kind,legs:[],wings:[],L:1},ms=root.children.filter(c=>c.isMesh);for(const m of ms){const r=m.userData.role,isL=r=='leg'||r=='qleg',isW=r=='wing'||r=='flap';if(r&&!isL&&!isW)continue;if(!r&&(R.b||m.material.transparent))continue
  const[c,u]=mat(m.material,isL?2:isW?3:1),G=m.geometry;G.boundingBox||G.computeBoundingBox();const b=G.boundingBox;m.material=c
  if(isL){const h=-b.min.y;R.legs.push({m,u,s:m.position.x>0?1:-1,f:m.position.z>0,h});if(r=='leg'){u.rL.value.set(-h*.44,0,-h+h*.07,0);u.rD.value.x=-.03;u.rE.value.set(0,h*.05,h*.07)}else{const f=m.position.z>0;u.rL.value.set(-h*(f?.5:.54),0,-h*.86,0);u.rD.value.x=f?0:-.09*h;u.rE.value.set(f?0:-.03*h,h*.06,h*.09)}}
  else if(isW){const sp=max(-b.min.x,b.max.x);R.wings.push({m,u,s:b.max.x>-b.min.x?1:-1,sp});u.rE.value.set(sp,b.max.x>-b.min.x?1:-1,0)}
  else{R.b=u;R.bm=m;R.bb=b;R.len=b.max.z-b.min.z}}
 const b=R.bb,u=R.b;if(!u)return null;const leg=R.legs.find(l=>l.f)||R.legs[0]
 if(kind=='bird'){// 부리 끝과 목 밑동
  const a=R.bm.geometry.attributes.position;let y=0,z=-9;for(let i=0;i<a.count;i++)if(a.getZ(i)>z){z=a.getZ(i);y=a.getY(i)}const py=leg?leg.m.position.y+.1:b.min.y+(b.max.y-b.min.y)*.5,pz=.1,d=hypot(y-py,z-pz),hz=.2,hy=b.max.y-.05,e=hypot(hy-py,hz-pz)||1;u.rQ.value.set(py,pz,.015,max(.08,e*.85));u.rD.value.set((hy-py)/e,(hz-pz)/e,0);u.rT.value.w=-.17;u.rB.value.z=.1;R.th=atan2(y-py,z-pz);R.r=d;R.py=py;R.neck=e}
 else if(kind=='quad'){const a=R.bm.geometry.attributes.position;let y=0,z=-9;for(let i=0;i<a.count;i++)if(a.getZ(i)>z&&a.getY(i)<b.max.y*.86){z=a.getZ(i);y=a.getY(i)}const py=leg.m.position.y+leg.h*.1,pz=leg.m.position.z+leg.h*.03,r=hypot(y-py,z-pz),hy=y+(b.max.y<y*1.6?.12*leg.h:.1*leg.h),hz=pz+(z-pz)*.62,e=hypot(hy-py,hz-pz)||1;u.rQ.value.set(py,pz,r*.06,r*.62);u.rD.value.set((hy-py)/e,(hz-pz)/e,0);const back=R.legs.find(l=>!l.f);u.rT.value.w=back.m.position.z-leg.h*.24;u.rB.value.z=leg.h*.35;R.th=atan2(y-py,z-pz);R.r=r;R.py=py;R.hind=back.h}
 else if(kind=='liz'){const l=R.len,f=b.max.z;u.rQ.value.set((b.max.y+b.min.y)*.5,f*.5,0,f*.35);u.rD.value.set(0,1,0);u.rE.value.set(f,l,0);R.r=f}
 else if(kind=='sea'){const l=R.len;u.rQ.value.set(0,b.max.z*.45,0,b.max.z*.5);u.rD.value.set(0,1,0);u.rE.value.set(b.max.z*.45,l*.8,0)}
 else if(kind=='bat'){u.rQ.value.set(0,b.max.z*.4,0,b.max.z*.3);u.rD.value.set(0,1,0)}
 R.gp=root;root.rg=R;return R}
const ap=(a,b,k)=>a+(b-a)*min(1,k)
// 한 발의 걸음: p 박자(0~1), d 땅에 닿아 있는 몫 → [엉덩이 각(뒤가 +), 든 정도]
const step=(p,d,A)=>{p=fr(p);if(p<d)return [-A+2*A*p/d,0];const q=(p-d)/(1-d),s=q*q*(3-2*q);return [A-2*A*s,sin(q*PI)]}
// s: sp 속도(m/s), sc 크기, d 사람과의 거리, lk 사람 쪽 각(몸 기준), up 날고 있음, fq 날갯짓 박자(rad), am 크기, gl 활공, peck 쪼기 0~1, graze 풀 뜯기, call 경계
export function live(R,o,dt,s){const a=o.an||={y:0,p:0,r:0,ty:0,tp:0,tt:0,cy:o.i*.37,gz:0,br:o.i,tl:0,tf:0,mv:0,fo:0,yl:o.yaw,tr:0,n:0};const rnd=()=>{a.n++;return fr(sin(a.n*12.9898+o.i*78.233)*43758.5453)},k=R.kind,u=R.b,sp=s.sp||0;a.mv=ap(a.mv,sp>.01?1:0,dt*7)
 {const dy=atan2(sin(o.yaw-a.yl),cos(o.yaw-a.yl));a.yl=o.yaw;if(dt>0)a.tr=ap(a.tr,cl(dy/dt,-4,4),dt*5)}
 if(s.d>70)return a
 const bird=k=='bird',al=s.d<(bird?9:16)&&!s.up
 a.tt-=dt;if(a.tt<0){if(al&&rnd()<.72){a.ty=cl(s.lk||0,-1.25,1.25);a.tp=-.12+.2*rnd();a.tt=bird?.5+rnd()*.9:1.4+rnd()*2}else{a.ty=(rnd()-.5)*(bird?2.1:1.1)*(1-.7*a.mv);a.tp=(rnd()-.5)*(bird?.6:.35);a.tt=bird?.28+rnd()*rnd()*2.4:1.2+rnd()*3}a.tr2=bird?(rnd()-.5)*.7*(rnd()>.6):0;if(rnd()>.7)a.fl=1}
 const q=bird?dt*17:dt*3.4;let ty=a.ty,tp=a.tp,tr=a.tr2||0;if(s.up){ty=cl(a.tr*.25,-.4,.4);tp=.05;tr=0}
 a.br+=dt*(bird?4.6:k=='quad'?2:3)*(1+min(2,sp));const br=sin(a.br)*(bird?.018:k=='quad'?.022:.03)
 if(k=='quad'){const L=R.legs[0].h*s.sc,run=cl((sp/L-2.4)/3,0,1),A=.3+.3*run+.06*min(1,sp/L),D=.64-.26*run,st=2*L*sin(A)/D;a.cy+=sp*dt/st
  for(const l of R.legs){const ph=run>.5?(l.f?.5:0)+(l.s>0?.12:0):(l.f?.25:0)+(l.s>0?.5:0),[h,f]=step(a.cy+ph,D,A),m=a.mv;l.m.rotation.x=h*m;const kn=(l.f?1.15:-.75)*f*(.6+.5*run)*m-(l.f?0:.0);l.u.rL.value.y=kn;l.u.rL.value.w=f?(l.f?.5:.7)*f*m:-h*.5*m}
  // 풀을 뜯을 때는 목을 땅까지 숙인다
  a.gz=ap(a.gz,s.graze&&!al?1:0,dt*1.7);const dn=R.th+asin(min(.95,(R.py*.96)/R.r)),gz=a.gz*a.gz*(3-2*a.gz);a.y=ap(a.y,ty*(1-gz*.8),q);a.p=ap(a.p,tp,q);const nod=a.mv*sin(a.cy*TAU*(run>.5?1:2)+.6)*(.05+.1*run),chew=gz>.9?.035*sin(o.t*8)*max(0,sin(o.t*.9)):0
  u.rH.value.set((a.p)*(1-gz)+dn*gz+nod+chew,a.y+gz*.28*sin(o.t*.55+o.i),0,0)
  a.tf=max(0,a.tf-dt);if(a.fl&&a.tf<=0){a.fl=0;a.tf=1.3}u.rT.value.x=.25*run*-1*a.mv;u.rT.value.y=.5*sin(o.t*7)*min(1,a.tf)+.12*sin(o.t*1.6+o.i)+.15*a.mv*sin(a.cy*TAU);u.rB.value.x=br
  a.bob=a.mv*(run>.5?.07*L*sin(a.cy*TAU):.014*L*abs(sin(a.cy*TAU*2)));a.pit=a.mv*run*.09*sin(a.cy*TAU+1.1);a.rol=a.mv*(1-run)*.018*sin(a.cy*TAU)-cl(a.tr*.03*sp,-.16,.16)}
 else if(bird){const l=R.legs[0];if(l&&!s.up&&sp>0){const L=l.h*s.sc,A=.5,D=.6,st=2*L*sin(A)/D;a.cy+=sp*dt/st}for(const e of R.legs){const[h,f]=step(a.cy+(e.s>0?.5:0),.6,.5);if(s.up){e.m.rotation.x=ap(e.m.rotation.x,1.15,dt*6);e.u.rL.value.y=ap(e.u.rL.value.y,.35,dt*6);e.u.rL.value.w=.3}else{e.m.rotation.x=h*a.mv;e.u.rL.value.y=1.25*f*a.mv;e.u.rL.value.w=(f?-h*.5+.35*f:-h)*a.mv}}
  const pk=s.peck||0;a.y=ap(a.y,ty*(1-pk),q);a.p=ap(a.p,tp,q);a.r=ap(a.r,tr*(1-pk),q);const c2=fr(a.cy*2),hb=a.mv*(c2<.28?c2/.28:1-(c2-.28)/.72)-.5*a.mv,dn=min(2.1,R.th+asin(min(.96,(R.py*.92)/max(R.r,.01))));u.rH.value.set(a.p*(1-pk)+dn*pk*.82,a.y,a.r,hb*min(.06,R.neck*.3))
  a.tf=max(0,a.tf-dt);if(a.fl&&a.tf<=0){a.fl=0;a.tf=.5}const fan=s.fan?1:0;u.rT.value.set(-.3*sin(min(1,(.5-a.tf)*2)*PI)*(a.tf>0?1:0)+(fan?.12*sin(o.t*3.1):0)+(s.up?-.06:0),(fan?.45*sin(o.t*2.3):0)+(s.up?cl(a.tr*.2,-.35,.35):.05*sin(o.t*.9)),s.up?.5+.4*(1-(s.gl||0)):fan?.9:0,u.rT.value.w);u.rB.value.x=br
  a.rol=s.up?-cl(a.tr*.42,-.75,.75):0;a.bob=s.up?0:a.mv*.012*s.sc*abs(sin(a.cy*TAU));a.pit=pk*.16}
 if(k=='fly'){for(const e of R.wings){const v=e.u.rF.value,c=cos(s.fq||0)*(s.am||0);v.x=-.42*c;v.z=.5*c}return a}
 if(R.wings.length){a.fo=ap(a.fo,s.up?0:1,dt*9);const w=s.fq||0,c=cos(w),am=s.am||0,gl=s.gl||0,bt=k=='bat';for(const e of R.wings){const v=e.u.rF.value;v.x=-am*c*(bt?.55:.4)+gl*.16;v.y=-am*max(0,c)*(bt?1.15:.95)-am*.25*c-gl*.1+gl*.03*sin(o.t*5+o.i);v.z=am*.42*c*(1-gl);v.w=max(a.fo,am*.55*max(0,c)*(bt?1.2:1))}}
 if(k=='bat'){u.rH.value.set(tp*.5,a.y=ap(a.y,ty,dt*6),0,0);a.rol=-cl(a.tr*.4,-.8,.8)}
 if(k=='liz'){const L=R.len*s.sc;a.cy+=sp*dt/(L*.42);a.y=ap(a.y,ty*.55,dt*12);a.p=ap(a.p,tp*.7-(s.bob?.25*max(0,sin(o.t*9))*max(0,sin(o.t*.8)):0),dt*12);u.rH.value.set(a.p,a.y-a.mv*.22*sin(a.cy*TAU),0,0);u.rW.value.set((.045*a.mv+.008)*R.len,a.mv>.05?-a.cy*TAU:o.t*.8,7.5/R.len);u.rB.value.x=br*1.4
  for(const c of R.gp.children)if(c.userData.role=='lleg'){const f=c.position.z>0,x=c.position.x>0?1:-1,[h,l]=step(a.cy+((x>0)==f?0:.5),.6,.55);c.rotation.y=x*h*a.mv;c.rotation.z=x*l*.35*a.mv}}
 if(k=='sea'){a.cy+=dt*(s.fq||1);u.rB.value.y=(s.am||.05)*R.len;u.rW.value.set(0,a.cy*1,TAU/(R.len*1.3))}
 return a}
// 위아래로 물결치는 몸의 한 자리 높이와 기울기(꼬리지느러미를 맞출 때)
export function seaAt(R,z){const u=R.b,e=cl((u.rE.value.x-z)/u.rE.value.y,0,1),k=u.rW.value.z,p=u.rW.value.y+k*z,A=u.rB.value.y;return [A*sin(p)*e*e,-atan2(A*k*cos(p)*e*e-2*A*e/u.rE.value.y*sin(p),1)]}
