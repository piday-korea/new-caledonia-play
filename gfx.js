// 그래픽 단계와 화면 마무리. 0 낮음: 화면에 바로 그림. 1 보통: 물에 비친 모습, 물살, 공기, 번짐. 2 높음: 여기에 틈새 그늘(AO)과 햇살
// 비친 모습은 Mirror(물 높이 0에서 뒤집은 카메라로 한 번 더 그림), 뱃길은 Wake(뱃길을 위에서 본 그림 한 장), 마무리는 Post
import * as T from './three.min.js'
import {U,origin} from './world.js'
const {sin,cos,max,min,abs,hypot}=Math
// 물 셰이더가 함께 쓰는 값: uMk 비침 세기, uMir 지금 거울을 그리는 중, uWk 뱃길 그림의 자리(x,z,1/너비,켜짐)
Object.assign(U,{uMt:{value:null},uMm:{value:new T.Matrix4},uMk:{value:0},uMir:{value:0},uWt:{value:null},uWk:{value:new T.Vector4(0,0,0,0)}})
const QV='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
export const LV=['낮음','보통','높음']
// 그래픽카드 이름으로 처음 단계를 고른다
export function guess(ren,mobile){if(mobile)return 0;try{const g=ren.getContext(),e=g.getExtension('WEBGL_debug_renderer_info'),n=e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'';if(/RTX|GTX (9[678]|1[06])|RX \d{3,4}|Arc|Apple M|Radeon Pro/i.test(n))return 2;if(/SwiftShader|llvmpipe|Basic Render/i.test(n))return 0}catch{}return 1}
const V=()=>new T.Vector3
export class Mirror{
 constructor(k=.5){this.k=k;this.rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,generateMipmaps:false});this.cam=new T.PerspectiveCamera;this.cam.matrixAutoUpdate=false;this.B=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);this.S=new T.Matrix4().makeScale(1,-1,1);this.X=new T.Matrix4().makeScale(-1,1,1)}
 size(w,h){const a=max(64,Math.round(w*this.k)),b=max(64,Math.round(h*this.k));if(this.rt.width!=a||this.rt.height!=b)this.rt.setSize(a,b)}
 draw(ren,scene,cam,hide){const c=this.cam;cam.updateMatrixWorld();c.matrix.copy(this.S).multiply(cam.matrixWorld).multiply(this.X);c.updateMatrixWorld(true);c.near=cam.near;c.far=cam.far;c.projectionMatrix.copy(cam.projectionMatrix);
  U.uMm.value.copy(this.B).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse)
  // 가까운 자름면을 물 높이에 맞춰 물속의 것은 비치지 않게 한다
  const p=new T.Plane(new T.Vector3(0,1,0),-.02).applyMatrix4(c.matrixWorldInverse),q=new T.Vector4(p.normal.x,p.normal.y,p.normal.z,p.constant),m=c.projectionMatrix.elements,r=new T.Vector4((Math.sign(q.x)+m[8])/m[0],(Math.sign(q.y)+m[9])/m[5],-1,(1+m[10])/m[14]);q.multiplyScalar(2/q.dot(r));m[2]=q.x;m[6]=q.y;m[10]=q.z+1;m[14]=q.w;c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
  const H=hide.filter(o=>o&&o.visible);for(const o of H)o.visible=false;U.uMir.value=1;U.uMt.value=null;const old=ren.getRenderTarget();ren.setRenderTarget(this.rt);ren.render(scene,c);ren.setRenderTarget(old);U.uMir.value=0;for(const o of H)o.visible=true;U.uMt.value=this.rt.texture}
 off(){this.rt.dispose()}
}
// 배가 지나간 자리: 뱃길 띠를 위에서 내려다본 그림으로 굽는다. 빨강은 거품, 초록과 파랑은 물결 기울기
const SPAN=150,NP=96
export class Wake{
 constructor(n=1024){this.rt=new T.WebGLRenderTarget(n,n,{type:T.HalfFloatType,depthBuffer:false});this.P=[];this.cam=new T.OrthographicCamera(-SPAN/2,SPAN/2,SPAN/2,-SPAN/2,.1,10);this.cam.up.set(0,0,-1);this.s=new T.Scene
  const g=this.g=new T.BufferGeometry,M=12;this.M=M;g.setAttribute('position',new T.BufferAttribute(this.a=new Float32Array(NP*(M+1)*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('k',new T.BufferAttribute(this.k=new Float32Array(NP*(M+1)*4),4).setUsage(T.DynamicDrawUsage));g.setAttribute('d',new T.BufferAttribute(this.d=new Float32Array(NP*(M+1)*3),3).setUsage(T.DynamicDrawUsage));const I=[];for(let i=0;i<NP-1;i++)for(let j=0;j<M;j++){const p=i*(M+1)+j;I.push(p,p+1,p+M+2,p,p+M+2,p+M+1)}g.setIndex(I)
  const N=`uniform sampler2D uWn;uniform float uTime;`,mix={transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation}
  // k: 가운데에서 옆으로 몇 m, 지난 시간, 배 빠르기(0~1), 그때의 반너비
  this.m=new T.ShaderMaterial({...mix,uniforms:{uWn:U.uWn,uTime:U.uTime},vertexShader:'attribute vec4 k;attribute vec3 d;varying vec4 q;varying vec3 e;varying vec2 w;void main(){q=k;e=d;w=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:N+`varying vec4 q;varying vec3 e;varying vec2 w;void main(){float x=q.x,t=q.y,v=q.z,W=q.w,s=sign(x),a=abs(x);vec2 p=w+e.z*vec2(e.y,-e.x)*0.;
   float n=texture2D(uWn,w/5.2).z*.6+texture2D(uWn,w/1.7+.3).z*.4,f=texture2D(uWn,w/.62+t*.05).z;
   // 배 뒤의 흰 물거품: 처음에는 빽빽하다가 구멍이 나며 흩어진다
   float core=smoothstep(1.55+t*.10,.25,a)*v,die=exp(-t*.30);float foam=core*(.25+.75*die)*min(1.,die*1.5)*(.62+.7*(n-.3));
   foam+=smoothstep(.55,.0,abs(a-1.15-t*.16))*v*exp(-t*.5)*smoothstep(.35,.7,n)*.8;
   // 양쪽으로 벌어지는 물결 마루
   float y=(a-W)/(.55+.05*t),arm=exp(-y*y)*v*exp(-t*.085);foam+=arm*(.35+n*.6)*exp(-t*.30)*.72;
   float h=-2.*y*arm*.55;float y2=(a-W+1.9+.08*t)/(.6+.05*t);h+=-2.*y2*exp(-y2*y2)*v*exp(-t*.11)*.32;
   // 배 뒤를 따라오는 가로 물결
   float tr=sin(e.z*1.55)*smoothstep(W,W*.35,a)*v*exp(-t*.10)*.16;
   float rough=core*die*.5;vec2 g=vec2(e.y,-e.x)*s*h+e.xy*tr+(texture2D(uWn,w/1.3+t*.1).xy-.5)*rough*1.6;gl_FragColor=vec4(min(foam,1.),g,0.);}`})
  const m=new T.Mesh(g,this.m);m.frustumCulled=false;this.s.add(m)
  // 뱃전을 따라 일어나는 물거품과 뱃머리 물살. 배 좌표로 그린다
  const b=new T.PlaneGeometry(9,15);b.rotateX(-Math.PI/2);this.hm=new T.ShaderMaterial({...mix,uniforms:{uWn:U.uWn,uTime:U.uTime,v:{value:0},r:{value:0}},vertexShader:'varying vec2 p;varying vec2 w;varying vec2 ax;void main(){p=vec2(position.x,position.z);vec4 a=modelMatrix*vec4(position,1.);w=a.xz;ax=normalize((modelMatrix*vec4(1.,0.,0.,0.)).xz);gl_Position=projectionMatrix*viewMatrix*a;}',fragmentShader:N+`uniform float v,r;varying vec2 p,w,ax;float hw(float z){float a=z>.6?1.5*sqrt(max(0.,1.-pow((z-.6)/4.6,2.))):1.5;return z<-4.7?0.:a;}
   void main(){float z=p.y,a=abs(p.x),d=a-hw(z);float n=texture2D(uWn,w/2.2-vec2(0.,uTime*.05)).z*.55+texture2D(uWn,w/.7+uTime*.03).z*.45;
   float in_=step(-4.9,z)*step(z,5.3),calm=exp(-max(d,0.)*9.)*in_*.16*smoothstep(.35,.6,n);
   float back=clamp((5.2-z)/10.,0.,1.),wd=.10+.55*back*v+.25*v,run=smoothstep(wd*1.6,0.,d)*in_*v*(.45+.6*n)*.8;
   float bow=smoothstep(.55,.0,abs(d-.12-.35*(5.2-z)*.35))*smoothstep(1.5,4.6,z)*in_*v*smoothstep(.3,.6,n);
   float o=(d-.1-.33*max(0.,5.2-z))/.5,wv=exp(-o*o)*v*in_;vec2 g=ax*sign(p.x)*(-2.*o*wv*.4+.18*sin(d*9.-uTime*3.)*exp(-max(d,0.)*1.1)*in_*(.25+v*.3));
   gl_FragColor=vec4(min(1.,calm+run+bow),g,0.);}`});this.h=new T.Mesh(b,this.hm);this.h.frustumCulled=false;this.s.add(this.h)}
 tick(dt,ship,sp,on){const P=this.P,near=ship.s;if(near&&on){const l=P[0];if(l&&hypot(l.x-ship.x,l.z-ship.z)>30)P.length=0;const bx=ship.x-sin(ship.a)*4.4,bz=ship.z-cos(ship.a)*4.4;if(abs(sp)>.5&&(!l||hypot(l.x-bx,l.z-bz)>max(.7,abs(sp)*.05))){P.unshift({x:bx,z:bz,a:ship.a,t:0,v:min(1,abs(sp)/9),s:(l?.s||0)+(l?hypot(l.x-bx,l.z-bz):0)});if(P.length>NP-1)P.pop()}}
  for(const p of P)p.t+=dt;while(P.length&&P.at(-1).t>26)P.pop();this.on=P.length>1||!!near;this.v=near&&on?min(1,abs(sp)/9):0}
 draw(ren,ship){const W=U.uWk.value;if(!this.on){W.w=0;return}const P=this.P,M=this.M,a=this.a,k=this.k,d=this.d,px=SPAN/this.rt.width,cx=Math.round((ship.x-sin(ship.a)*28*this.v)/px)*px,cz=Math.round((ship.z-cos(ship.a)*28*this.v)/px)*px;
  const L=ship.s==2&&P.length?[{x:ship.x-sin(ship.a)*3.6,z:ship.z-cos(ship.a)*3.6,a:ship.a,t:0,v:this.v,s:P[0].s+hypot(P[0].x-ship.x,P[0].z-ship.z)},...P]:P,n=min(NP,L.length);let o=0;const s0=L[0]?.s||0
  for(let i=0;i<n;i++){const p=L[i],q=L[min(n-1,i+1)],r=L[max(0,i-1)];let dx=r.x-q.x,dz=r.z-q.z;const l=hypot(dx,dz)||1;dx/=l;dz/=l;const back=s0-p.s,w=1.25+min(back*.34,p.t*2.6),e=w+1.6+.12*p.t,f=i==n-1?0:1;for(let j=0;j<=M;j++,o++){const u=(j/M*2-1),x=u*e;a[o*3]=p.x+dz*x-origin.x;a[o*3+1]=0;a[o*3+2]=p.z-dx*x-origin.z;k[o*4]=x;k[o*4+1]=p.t;k[o*4+2]=p.v*f;k[o*4+3]=w;d[o*3]=dx;d[o*3+1]=dz;d[o*3+2]=p.s}}
  const g=this.g;for(const z of['position','k','d'])g.attributes[z].needsUpdate=true;g.setDrawRange(0,max(0,n-1)*M*6);const h=this.h;h.visible=!!ship.s;h.position.set(ship.x-origin.x,0,ship.z-origin.z);h.rotation.y=ship.a;this.hm.uniforms.v.value=this.v
  const c=this.cam;c.position.set(cx-origin.x,5,cz-origin.z);c.lookAt(cx-origin.x,0,cz-origin.z);const old=ren.getRenderTarget(),cc=ren.getClearColor(new T.Color),al=ren.getClearAlpha(),sh=ren.shadowMap.needsUpdate;ren.shadowMap.needsUpdate=false;ren.setRenderTarget(this.rt);ren.setClearColor(0,0);ren.clear();ren.render(this.s,c);ren.setRenderTarget(old);ren.setClearColor(cc,al);ren.shadowMap.needsUpdate=sh;U.uWt.value=this.rt.texture;W.set(cx-origin.x-SPAN/2,cz-origin.z-SPAN/2,1/SPAN,1)}
 off(){this.rt.dispose();U.uWk.value.w=0}
}
// 뭉게구름: 입체 잡음 속으로 빛을 따라가며 하늘 한 장(방위각 x 높이)에 조금씩 그려 둔다. 빨강 햇빛 받은 양, 초록 하늘빛, 알파 가림
// 하늘과 물그림자는 이 한 장을 읽기만 하므로 값이 싸다
let N3=null
function noise3(n=48){if(N3)return N3;const D=new Uint8Array(n*n*n*2),h=(x,y,z,s)=>{let a=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1440662683)+Math.imul(s,1274126177)|0;a=Math.imul(a^a>>>13,1274126177);return((a^a>>>16)>>>0)/4294967296}
 // 세포 잡음(둥근 뭉치)을 세 겹
 const W=new Float32Array(n*n*n),E=new Float32Array(n*n*n);for(const[f,a,T]of[[4,.625,W],[8,.25,W],[16,.125,W],[12,.65,E],[24,.35,E]]){const c=n/f,P=new Float32Array(f*f*f*3);for(let i=0;i<f*f*f*3;i++)P[i]=h(i,f,7,3);let o=0;for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++,o++){const X=x/c,Y=y/c,Z=z/c,i=X|0,j=Y|0,k=Z|0;let d=9;for(let c0=-1;c0<2;c0++)for(let b=-1;b<2;b++)for(let a0=-1;a0<2;a0++){const q=(((k+c0+f)%f)*f*f+((j+b+f)%f)*f+(i+a0+f)%f)*3,u=i+a0+P[q]-X,v=j+b+P[q+1]-Y,w=k+c0+P[q+2]-Z,l=u*u+v*v+w*w;if(l<d)d=l}T[o]+=a*max(0,1-Math.sqrt(d))}}
 for(let i=0;i<n*n*n;i++){D[i*2]=min(255,W[i]*330);D[i*2+1]=min(255,E[i]*330)}
 const t=new T.Data3DTexture(D,n,n,n);t.format=T.RGFormat;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return N3=t}
const SL=48
export class Clouds{
 constructor(lv){const w=lv>1?3072:2048,h=lv>1?576:384,mk=()=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false,wrapS:T.RepeatWrapping});this.a=[mk(),mk()];this.i=0;this.k=0;this.t=0;this.first=1;this.w=w;this.h=h;this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.s=new T.Scene
  this.m=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{n3:{value:noise3()},uWn:U.uWn,sun:{value:new T.Vector3},cv:{value:.5},tm:{value:0},po:{value:new T.Vector2},st:{value:lv>1?44:30}},vertexShader:QV,fragmentShader:`precision highp sampler3D;uniform sampler3D n3;uniform sampler2D uWn;uniform vec3 sun;uniform float cv,tm,st;uniform vec2 po;varying vec2 v;
   const float LO=850.,HI=3000.;
   float den(vec3 p,float fine){float h=(p.y-LO)/(HI-LO);if(h<0.||h>1.)return 0.;vec2 q=p.xz+po+vec2(tm*9.,tm*3.);float big=texture2D(uWn,q/46000.).z*.6+texture2D(uWn,q/17000.+.37).z*.4,top=mix(.32,1.,smoothstep(.40,.72,texture2D(uWn,q/29000.+.6).z));
    float c=smoothstep(.745-cv*.42,1.0-cv*.40,big);float pf=smoothstep(0.,.06,h)*(1.-smoothstep(top*.35,top,h));vec3 r=vec3(q.x,p.y*1.15,q.y);float w=texture(n3,r/5200.).r;float d=c*pf*1.25+(w-.62)*1.15*min(1.,c*3.);if(d<=0.)return 0.;if(fine>0.){vec2 e=texture(n3,r/1150.).rg;d-=(1.-e.x)*.22*(1.-d*.5)+(1.-texture(n3,r/420.).g)*.10;}return clamp(d*2.6,0.,1.);}
   void main(){float az=(v.x-.5)*6.28318,el=pow(v.y,2.2)*1.5708;vec3 d=vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el));const float R=6.4e6;float b=R*d.y;float t0=-b+sqrt(b*b+2.*R*LO+LO*LO),t1=-b+sqrt(b*b+2.*R*HI+HI*HI);if(t0>70000.){gl_FragColor=vec4(0.);return;}t1=min(t1,t0+mix(9000.,15000.,smoothstep(.1,.3,v.y)));
    float dt=(t1-t0)/st,t=t0+dt*mix(.5,fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),.6);float T=1.,L=0.,A=0.,dz=0.,ww=0.;float mu=dot(d,sun),hg=.55*(1.-.36)/pow(1.36-1.2*mu,1.5)*.25+.22;
    for(float i=0.;i<st;i++){vec3 p=d*t;p.y+=dot(p.xz,p.xz)/(2.*R);float n=den(p,t<26000.?1.:0.);if(n>.01){float s=0.;float l=70.;vec3 q=p;for(int j=0;j<5;j++){q+=sun*l;s+=den(q,j<2?1.:0.)*l;l*=1.75;}float e=n*.0105,tr=exp(-e*dt),li=(exp(-s*.011)+.24*exp(-s*.0020))*(1.-.55*exp(-n*6.))*(.55+hg*2.2),am=mix(.22,1.,smoothstep(LO,HI*.8,p.y))*(1.-.35*n);L+=T*(1.-tr)*li;A+=T*(1.-tr)*am;dz+=T*(1.-tr)*t;ww+=T*(1.-tr);T*=tr;if(T<.02)break;}t+=dt;}
    float a=1.-T,z=ww>0.?dz/ww:0.;gl_FragColor=vec4(L,A,exp(-z/17000.),a);}`});const q=new T.Mesh(new T.PlaneGeometry(2,2),this.m);q.frustumCulled=false;this.s.add(q)}
 // 한 번에 좁은 띠 하나만 그리고, 다 그리면 앞뒤 그림을 바꾼다
 tick(ren,dt,cv,x,z,time){const u=this.m.uniforms,A=this.a;this.t+=dt;U.uCm.value=min(1,this.t/3.4);if(!this.first&&this.k>=SL){if(this.t<3.5)return;this.i^=1;this.k=0;this.t=0;U.uCa.value=A[this.i^1].texture;U.uCb.value=A[this.i].texture}
  const old=ren.getRenderTarget(),sh=ren.shadowMap.needsUpdate,go=(r,k,n)=>{if(!k){u.cv.value=cv;u.sun.value.copy(U.uSun.value);if(u.sun.value.y<-.03)u.sun.value.set(.4,.8,-.3).normalize();u.po.value.set(x%2.3e6,z%2.3e6);u.tm.value=time}r.scissorTest=true;r.scissor.set(Math.floor(this.w*k/n),0,Math.ceil(this.w/n)+1,this.h);ren.setRenderTarget(r);ren.render(this.s,this.cam)};ren.shadowMap.needsUpdate=false
  if(this.first){this.first=0;for(const r of A)go(r,0,1);this.k=SL;U.uCa.value=A[0].texture;U.uCb.value=A[1].texture;this.i=1;this.t=9;U.uCk.value=1}else go(A[this.i^1],this.k++,SL)
  ren.setRenderTarget(old);ren.shadowMap.needsUpdate=sh}
 off(){for(const r of this.a)r.dispose();U.uCk.value=0;U.uCa.value=U.uCb.value=null}
}
// 화면 마무리: 장면을 넓은 밝기로 그려 두고 공기, 번짐, 틈새 그늘, 햇살을 얹은 뒤 색을 맞춘다
export class Post{
 constructor(lv){this.lv=lv;const o={type:T.HalfFloatType,generateMipmaps:false};this.rt=new T.WebGLRenderTarget(4,4,{...o,samples:4});this.rt.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);this.b=[2,3,4,5,6].map(()=>[new T.WebGLRenderTarget(4,4,{...o,depthBuffer:false}),new T.WebGLRenderTarget(4,4,{...o,depthBuffer:false})]);this.ao=lv>1?[0,1].map(()=>new T.WebGLRenderTarget(4,4,{depthBuffer:false})):null
  this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.q=new T.Mesh(new T.PlaneGeometry(2,2));this.q.frustumCulled=false;this.s=new T.Scene;this.s.add(this.q)
  const mk=(u,f,e={})=>new T.ShaderMaterial({uniforms:u,vertexShader:QV,fragmentShader:f,depthTest:false,depthWrite:false,...e}),t=()=>({value:null}),v2=()=>({value:new T.Vector2})
  this.down=mk({t:t(),px:v2(),th:{value:0}},`uniform sampler2D t;uniform vec2 px;uniform float th;varying vec2 v;vec3 g(vec2 o){vec3 c=min(texture2D(t,v+o*px).rgb,vec3(24.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*3.,l);c/=1.+.06*l;}return c;}void main(){gl_FragColor=vec4((g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.25,1.);}`)
  this.blur=mk({t:t(),px:v2()},`uniform sampler2D t;uniform vec2 px;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+px*1.385).rgb+texture2D(t,v-px*1.385).rgb)*.316;c+=(texture2D(t,v+px*3.231).rgb+texture2D(t,v-px*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`)
  const D=`uniform sampler2D dp;uniform vec2 nf;float lin(vec2 u){float z=texture2D(dp,u).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}`
  if(this.ao){this.aom=mk({dp:t(),nf:v2(),tn:v2(),px:v2()},`${D}uniform vec2 tn,px;varying vec2 v;vec3 P(vec2 u){float z=lin(u);return vec3((u*2.-1.)*tn*z,-z);}
   void main(){vec3 p=P(v);if(-p.z>140.){gl_FragColor=vec4(1.);return;}vec3 a=P(v+vec2(px.x,0.))-p,b=p-P(v-vec2(px.x,0.)),c=P(v+vec2(0.,px.y))-p,d=p-P(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
   float R=.55+.018*-p.z,o=0.,s=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;float pr=min(R/(-p.z*tn.y)*.5,.12);for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,g=s+float(i)*2.4;vec2 u=v+vec2(cos(g)*tn.y/tn.x,sin(g))*pr*sqrt(k);vec3 e=P(u)-p;float l=length(e);o+=max(0.,dot(e,n)/max(l,.001)-.12)*smoothstep(R*1.6,R*.5,l);}
   gl_FragColor=vec4(vec3(clamp(1.-o/12.*1.7,0.,1.)),1.);}`);this.aob=mk({t:t(),dp:t(),nf:v2(),px:v2()},`${D}uniform sampler2D t;uniform vec2 px;varying vec2 v;void main(){float z=lin(v),s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 u=v+(vec2(float(i),float(j))+.5)*px;float k=step(abs(lin(u)-z),z*.03+.1)+.001;s+=texture2D(t,u).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`)}
  this.out=mk({t:t(),dp:t(),b0:t(),b1:t(),b2:t(),b3:t(),ao:t(),nf:v2(),tn:v2(),ca:{value:new T.Matrix3},cy:{value:0},uSun:U.uSun,uSunC:U.uSunC,uHor:U.uHor,uZen:U.uZen,uUnder:U.uUnder,hz:{value:1},su:{value:new T.Vector3},bl:{value:1}},`${D}uniform sampler2D t,b0,b1,b2,b3,ao;uniform vec2 tn;uniform mat3 ca;uniform vec3 uSun,uSunC,uHor,uZen,su;uniform float cy,uUnder,hz,bl;varying vec2 v;
   void main(){vec3 c=texture2D(t,v).rgb;float z=lin(v);vec3 r=vec3((v*2.-1.)*tn,-1.);float d=z*length(r);vec3 w=normalize(ca*r);float far=step(.9*nf.y,z);
   ${lv>1?'c*=mix(texture2D(ao,v).r,1.,max(far,smoothstep(60.,140.,d)));':''}
   if(uUnder<.5){float s=max(dot(w,uSun),0.),y1=cy+w.y*d,h=(exp(-max(cy,0.)/260.)+exp(-max(y1,0.)/260.))*.5;float k=(1.-exp(-d*hz*h))*(1.-far);float dn=smoothstep(0.,-.12,w.y);vec3 in_=mix(uHor,mix(uHor,uZen,.30)*.95,dn)+uSunC*(pow(s,8.)*(.05+.16*dn)+pow(s,10.)*.05+pow(s,64.)*.10);c=mix(c,in_,k);c+=uSunC*pow(s,10.)*.05*far;}
   vec3 b=texture2D(b0,v).rgb*.35+texture2D(b1,v).rgb*.3+texture2D(b2,v).rgb*.25+texture2D(b3,v).rgb*.3;c+=b*bl;
   ${lv>1?`if(su.z>.0){vec2 e=(su.xy-v)/20.,u=v+e*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 g=vec3(0.);float k=1.;for(int i=0;i<20;i++){g+=min(texture2D(b0,u).rgb,vec3(3.))*k;k*=.93;u+=e;}c+=g/20.*su.z*.55;}`:''}
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`)
 }
 size(w,h){if(this.w==w&&this.h==h)return;this.w=w;this.h=h;this.rt.setSize(w,h);this.b.forEach((p,i)=>{const k=2<<i;for(const r of p)r.setSize(max(2,w/k|0),max(2,h/k|0))});if(this.ao)for(const r of this.ao)r.setSize(w>>1,h>>1)}
 pass(ren,m,to,u={}){for(const k in u){const q=m.uniforms[k];q.value?.isVector2&&Array.isArray(u[k])?q.value.set(...u[k]):q.value=u[k]}this.q.material=m;ren.setRenderTarget(to);ren.render(this.s,this.cam)}
 draw(ren,scene,cam,hz){const sz=ren.getDrawingBufferSize(new T.Vector2);this.size(sz.x,sz.y);ren.setRenderTarget(this.rt);ren.render(scene,cam);const sh=ren.shadowMap.needsUpdate;ren.shadowMap.needsUpdate=false;const nf=[cam.near,cam.far],ty=Math.tan(cam.fov*Math.PI/360),tn=[ty*cam.aspect,ty],dp=this.rt.depthTexture;let src=this.rt,w=this.w,h=this.h
  this.b.forEach(([a,b],i)=>{this.pass(ren,this.down,a,{t:src.texture,px:[.5/src.width*1.0,.5/src.height*1.0],th:i?0:.85});if(i){this.pass(ren,this.blur,b,{t:a.texture,px:[1/a.width,0]});this.pass(ren,this.blur,a,{t:b.texture,px:[0,1/a.height]})}src=a})
  if(this.ao){this.pass(ren,this.aom,this.ao[0],{dp,nf,tn,px:[1/w,1/h]});this.pass(ren,this.aob,this.ao[1],{t:this.ao[0].texture,dp,nf,px:[2/w,2/h]})}
  const u=this.out.uniforms;u.ca.value.setFromMatrix4(cam.matrixWorld);const s=V().copy(U.uSun.value).multiplyScalar(1000).add(cam.position).project(cam),f=V().set(0,0,-1).applyQuaternion(cam.quaternion).dot(U.uSun.value),e=max(abs(s.x),abs(s.y));u.su.value.set(s.x*.5+.5,s.y*.5+.5,f>0&&U.uSun.value.y>-.02?max(0,min(1,(1.9-e)/.8)):0)
  this.pass(ren,this.out,null,{t:this.rt.texture,dp,b0:this.b[1][0].texture,b1:this.b[2][0].texture,b2:this.b[3][0].texture,b3:this.b[4][0].texture,ao:this.ao?this.ao[1].texture:null,nf,tn,cy:cam.position.y,hz});ren.shadowMap.needsUpdate=sh}
 off(){this.rt.depthTexture.dispose();this.rt.dispose();for(const p of this.b)for(const r of p)r.dispose();this.ao?.forEach(r=>r.dispose())}
}
// 단계에 따라 위의 것들을 켜고 끈다
export class Gfx{
 constructor(ren,lv){this.ren=ren;this.n=0;this.set(lv)}
 set(lv){this.lv=lv;this.mir?.off();this.wake?.off();this.post?.off();this.sky?.off();this.mir=this.wake=this.post=this.sky=null;U.uMk.value=0;if(lv){this.mir=new Mirror(lv>1?.6:.42);this.wake=new Wake(lv>1?1536:1024);this.post=new Post(lv);this.sky=new Clouds(lv)}}
 // k: {ship, sp 배 빠르기, on 배를 모는 중, uw 물속, wet 둘레에 물이 있음, hide 거울에서 뺄 것, hz 공기 흐림}
 draw(scene,cam,dt,k){const r=this.ren;if(!this.lv){r.render(scene,cam);return}if(!k.uw)this.sky.tick(r,dt,k.cv,k.x,k.z,k.t);this.wake.tick(dt,k.ship,k.sp,k.on);const sz=r.getDrawingBufferSize(new T.Vector2);
  if(k.wet&&!k.uw&&cam.position.y>.05){this.mir.size(sz.x,sz.y);const l=this.last,still=l&&l.distanceTo(cam.position)<20;if(this.lv>1||this.n++%2==0||!still){this.mir.draw(r,scene,cam,k.hide);this.last=(l||V()).copy(cam.position)}U.uMk.value=min(1,U.uMk.value+.25)}else U.uMk.value=0
  if(k.uw)U.uWk.value.w=0;else this.wake.draw(r,k.ship);this.post.draw(r,scene,cam,k.hz)}
 // 다른 카메라로 바로 그릴 때(사진): 거울은 그 카메라 것이 아니므로 끈다
 plain(f){const a=U.uMk.value;U.uMk.value=0;f();U.uMk.value=a}
}
