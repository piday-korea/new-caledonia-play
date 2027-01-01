// 동물 겉모습 공통 도구: 휘어진 관, 얇은 판, 막대, 눈, 그리고 점마다 계산해 그리는 피부 그림
import * as T from './three.min.js'
import {hash} from './world.js'
const {sin,cos,max,min,abs,hypot,PI,floor,sqrt}=Math
export const TAU=PI*2,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)}
export const hx=h=>[h>>16&255,h>>8&255,h&255],mx=(c,h,k)=>{if(k<=0)return;k=min(1,k);const q=typeof h=='number'?hx(h):h;c[0]+=(q[0]-c[0])*k;c[1]+=(q[1]-c[1])*k;c[2]+=(q[2]-c[2])*k}
// 잡음은 미리 뽑아 둔 표에서 읽는다
const NT=new Float32Array(4096);for(let i=0;i<4096;i++)NT[i]=hash(i*7+3,i%61*5+1);const nh=(i,j)=>NT[((i*73+j*179)^(j*31))&4095]
export const vn=(x,y)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return (nh(i,j)*(1-a)+nh(i+1,j)*a)*(1-b)+(nh(i,j+1)*(1-a)+nh(i+1,j+1)*a)*b}
export const fb=(x,y)=>vn(x,y)*.6+vn(x*2.1+7,y*2.1)*.28+vn(x*4.3,y*4.3+3)*.12,rn=(i,j)=>nh(i|0,j|0)
export const bar=(s,c,w,e=.012)=>1-ss(w-e,w+e,abs(s-c))
export const dot=(s,v,nx,ny,r,q=0,e=.12)=>{const x=s*nx,y=v*ny;let k=0;for(let i=floor(x)-1;i<=floor(x)+1;i++)for(let j=floor(y)-1;j<=floor(y)+1;j++){if(nh(i*5+1,j*9+4)<q)continue;const d=hypot(x-i-.2-.6*nh(i,j*3),y-j-.2-.6*nh(i*3+2,j)),R=r*(.7+.6*nh(i*2,j*7));k=max(k,1-ss(R-e,R+e,d))}return k}
// 어긋나게 겹친 비늘이나 깃털. 0(뿌리)~1(끝)
export const scale=(x,y,nx,ny,cv=.42)=>{const Y=y*ny,r=floor(Y),f=Y-r-.5,X=x*nx+(r&1)*.5+cv*(1-4*f*f);return X-floor(X)}
const fract=x=>x-floor(x);export {fract}
const LN=h=>{if(typeof h!='number')return h;const c=new T.Color(h);return [c.r,c.g,c.b]}
// rows: [높이(픽셀), f(u,v,o)] o.c 색(0~255), o.h 높낮이(0~1), o.a 불투명
export function paintTex(W,rows){const H=rows.reduce((a,r)=>a+r[0],0),A=new Uint8Array(W*H*4),B=new Uint8Array(W*H*4),o={c:[0,0,0],h:.5,a:1};let y0=0;for(const[h,f]of rows){for(let j=0;j<h;j++)for(let i=0;i<W;i++){o.c[0]=o.c[1]=o.c[2]=255;o.h=.5;o.a=1;f((i+.5)/W,(j+.5)/h,o);const q=((y0+j)*W+i)*4,n=(nh(i,j)-.5)*5;A[q]=cl(o.c[0]+n,0,255);A[q+1]=cl(o.c[1]+n,0,255);A[q+2]=cl(o.c[2]+n,0,255);A[q+3]=o.a*255;B[q]=B[q+1]=B[q+2]=cl(o.h)*255;B[q+3]=255}y0+=h}
 const t=(px,s)=>{const t=new T.DataTexture(px,W,H,T.RGBAFormat);if(s)t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t}
 const reg=[];let y=0;for(const[h]of rows){reg.push([(y+1.5)/H,(y+h-1.5)/H]);y+=h}return {map:t(A,1),bump:t(B),reg}}
const cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)
export class Geo{
 constructor(){this.P=[];this.UV=[];this.C=[];this.I=[];this.seam=[]}
 get n(){return this.P.length/3}
 // 중심선을 따라가는 관. st: [z,y,가로 반지름,세로 반지름,x], reg: 그림에서 쓸 칸, sq: 네모진 정도, f(u,A)->배율
 tube(st,seg,sub,reg,o={}){const S=[],N=st.length-1;for(let i=0;i<N;i++)for(let s=0;s<sub;s++){const t=s/sub,g=k=>cr((st[i-1]||st[i])[k]??0,st[i][k]??0,st[i+1][k]??0,(st[i+2]||st[i+1])[k]??0,t);S.push([g(0),g(1),max(.0002,g(2)),max(.0002,g(3)),g(4),(i+t)/N])}{const e=st[N];S.push([e[0],e[1],e[2],e[3],e[4]??0,1])}
  // 양 끝을 둥글게 막는다
  if(o.cap!==0){const E=(a,b)=>{const r=min(a[2],a[3])*.55,d=[a[0]-b[0],a[1]-b[1],a[4]-b[4]],l=hypot(...d)||1;return [[.55,.8],[1,.3]].map(([t,k])=>[a[0]+d[0]/l*r*t,a[1]+d[1]/l*r*t,a[2]*k,a[3]*k,a[4]+d[2]/l*r*t,a[5]])};const A=E(S[0],S[1]),B=E(S.at(-1),S.at(-2));S.unshift(A[1],A[0]);S.push(...B)}
  const b0=this.n,c=LN(o.col??0xffffff),R=seg*2,M=S.length;for(let i=0;i<M;i++){const a=S[max(0,i-1)],b=S[min(M-1,i+1)],q=S[i];let tx=b[4]-a[4],ty=b[1]-a[1],tz=b[0]-a[0];const l=hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;
   // 위쪽 벡터: 접선에 수직인 y 방향, 옆 벡터: 위×접선
   let ux=0,uy=tz,uz=-ty,ul=hypot(uy,uz);if(o.up){ux=-tx*ty;uy=1-ty*ty;uz=-tz*ty;ul=hypot(ux,uy,uz)}if(ul<.05){uy=1;uz=0;ul=1}ux/=ul;uy/=ul;uz/=ul;const sx=uy*tz-uz*ty,sy=uz*tx-ux*tz,sz=ux*ty-uy*tx
   for(let j=0;j<=R;j++){const A=j/seg*PI,v=j<=seg?j/seg:2-j/seg;let x=sin(A),y=cos(A);if(o.sq){const e=1/max(abs(x),abs(y))**o.sq;x*=e;y*=e}const m=o.f?o.f(q[5],A):1,X=x*q[2]*m,Y=y*q[3]*m;this.P.push(q[4]+sx*X+ux*Y,q[1]+sy*X+uy*Y,q[0]+sz*X+uz*Y);this.UV.push((o.u0??0)+((o.u1??1)-(o.u0??0))*(q[5]*.996+.002),reg[0]+(reg[1]-reg[0])*v);this.C.push(...(o.cf?LN(o.cf(q[5],A)):c));if(i&&j){const w=R+1,h=b0+i*w+j;this.I.push(h-w-1,h-1,h,h-w-1,h,h-w)}}}
  this.seam.push([b0,M,R+1]);for(const e of[0,M-1]){const q=S[e],k=this.n,o0=b0+e*(R+1);this.P.push(q[4],q[1],q[0]);this.UV.push(e?(o.u1??1)-.002:(o.u0??0)+.002,reg[0]+(reg[1]-reg[0])*.3);this.C.push(...c);for(let j=0;j<R;j++)e?this.I.push(k,o0+j,o0+j+1):this.I.push(k,o0+j+1,o0+j)}return this}
 // 판: f(u,v) -> [x,y,z]
 sheet(m,r,f,reg,col=0xffffff,o={}){const b0=this.n,c=LN(col);for(let i=0;i<=m;i++)for(let j=0;j<=r;j++){const u=i/m,v=j/r;this.P.push(...f(u,v));this.UV.push((o.u0??0)+((o.u1??1)-(o.u0??0))*u,reg[0]+(reg[1]-reg[0])*((o.v0??0)+((o.v1??1)-(o.v0??0))*v));this.C.push(...(o.cf?LN(o.cf(u,v)):c));if(i&&j){const w=r+1,h=b0+i*w+j;o.flip?this.I.push(h-w-1,h,h-1,h-w-1,h-w,h):this.I.push(h-w-1,h-1,h,h-w-1,h,h-w)}}return this}
 rod(a,b,r0,r1,col,reg,m=7){const b0=this.n,c=LN(col),d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),e=new T.Vector3(abs(d.y)>.9?1:0,abs(d.y)>.9?0:1,0).cross(d).normalize(),g=d.clone().cross(e);for(let i=0;i<2;i++)for(let j=0;j<=m;j++){const A=j/m*TAU,x=cos(A)*(i?r1:r0),y=sin(A)*(i?r1:r0),t=i?b:a;this.P.push(t[0]+e.x*x+g.x*y,t[1]+e.y*x+g.y*y,t[2]+e.z*x+g.z*y);this.UV.push(.05+j/m*.3,reg[0]+(reg[1]-reg[0])*(.1+.8*i));this.C.push(...c);if(i&&j){const w=m+1,h=b0+w+j;this.I.push(h-w-1,h-w,h,h-w-1,h,h-1)}}return this}
 // 굵기가 바뀌는 매끈한 줄기. L: [x,y,z,r]
 limb(L,col,reg,m=8,sub=4){const S=[],N=L.length-1;for(let i=0;i<N;i++)for(let s=0;s<sub;s++)S.push([0,1,2,3].map(k=>{const w=cr((L[i-1]||L[i])[k],L[i][k],L[i+1][k],(L[i+2]||L[i+1])[k],s/sub);return k<3?w:max(.00005,w)}).concat(i));S.push([...L[N],N-1]);const e=S.at(-1),q=S.at(-2),l=hypot(e[0]-q[0],e[1]-q[1],e[2]-q[2])||1;S.push([...[0,1,2].map(k=>e[k]+(e[k]-q[k])/l*e[3]*.6),e[3]*.25,N-1]);const M=S.length,b0=this.n,u=new T.Vector3,t=new T.Vector3,s=new T.Vector3;for(let i=0;i<M;i++){const a=S[max(0,i-1)],b=S[min(M-1,i+1)],p=S[i];t.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();if(!i)u.set(abs(t.y)>.9?1:0,abs(t.y)>.9?0:1,0);u.addScaledVector(t,-u.dot(t)).normalize();s.crossVectors(u,t);const c=LN(typeof col=='function'?col(p[4],i/(M-1)):col);for(let j=0;j<=m;j++){const A=j/m*TAU,x=sin(A)*p[3],y=cos(A)*p[3];this.P.push(p[0]+s.x*x+u.x*y,p[1]+s.y*x+u.y*y,p[2]+s.z*x+u.z*y);this.UV.push(.02+.5*i/(M-1),reg[0]+(reg[1]-reg[0])*(.05+.9*j/m));this.C.push(...c);if(i&&j){const w=m+1,h=b0+i*w+j;this.I.push(h-w-1,h-1,h,h-w-1,h,h-w)}}}this.seam.push([b0,M,m+1]);return this}
 // 마디를 이은 다리나 더듬이
 chain(L,col,reg,m=7){for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1];this.rod(a,b,a[3],b[3],typeof col=='function'?col(i):col,reg,m);if(i)this.ball(a,a[3]*1.02,typeof col=='function'?col(i):col,reg,m,4)}return this}
 ball(p,r,col,reg,m=10,n=7,s=[1,1,1]){const b0=this.n,c=LN(col);for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const t=i/n*PI,A=j/m*TAU;this.P.push(p[0]+sin(t)*cos(A)*r*s[0],p[1]+cos(t)*r*s[1],p[2]+sin(t)*sin(A)*r*s[2]);this.UV.push(.1+.3*j/m,reg[0]+(reg[1]-reg[0])*(.1+.8*i/n));this.C.push(...c);if(i&&j){const w=m+1,h=b0+i*w+j;this.I.push(h-w-1,h,h-1,h-w-1,h-w,h)}}return this}
 // 눈: 바깥(side)을 보는 반구. iris 홍채, rim 눈꺼풀, slit 세로 동공
 eye(p,r,side,iris,rim,reg,o={}){const a=9,m=16,b0=this.n,ir=LN(iris),ri=LN(rim),dk=[.008,.008,.01],f=o.fw??.25,N=new T.Vector3(side,o.up??.12,f).normalize(),E=new T.Vector3(0,1,0).cross(N).normalize(),G=N.clone().cross(E);for(let i=0;i<=a;i++)for(let j=0;j<=m;j++){const t=i/a*PI*.5,A=j/m*TAU,d=sin(t),h=cos(t)*(o.bulge??.75)-.25,ex=d*cos(A),ey=d*sin(A);for(const k of['x','y','z'])this.P.push(({x:p[0],y:p[1],z:p[2]})[k]+r*(N[k]*h+E[k]*ex+G[k]*ey));this.UV.push(.5,reg[0]+(reg[1]-reg[0])*.5);const q=o.slit?hypot(ex*2.6,ey*.9):d,pu=o.pu??.55;this.C.push(...(q<pu?dk:d<.86?ir:ri));if(i&&j){const w=m+1,h=b0+i*w+j;this.I.push(h-w-1,h-1,h,h-w-1,h,h-w)}}
  {const k0=this.n,q=o.gl??1;for(let j=0;j<=6;j++){const A=j/6*TAU,x=r*(.26+cos(A)*.11*q),y=r*(.3+sin(A)*.11*q);for(const k of['x','y','z'])this.P.push(({x:p[0],y:p[1],z:p[2]})[k]+r*N[k]*(.52*(o.bulge??.75)/.75+.01)+E[k]*x+G[k]*y);this.UV.push(.5,reg[0]+(reg[1]-reg[0])*.5);this.C.push(1,1,1);if(j)this.I.push(k0,k0+j-1,k0+j)}}return this}
 build(){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.P,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.UV,2));g.setAttribute('color',new T.Float32BufferAttribute(this.C,3));g.setIndex(this.I);g.computeVertexNormals();const a=g.attributes.normal;for(const[b,M,w]of this.seam)for(let i=0;i<M;i++){const u=b+i*w,v=u+w-1,x=a.getX(u)+a.getX(v),y=a.getY(u)+a.getY(v),z=a.getZ(u)+a.getZ(v),l=hypot(x,y,z)||1;a.setXYZ(u,x/l,y/l,z/l);a.setXYZ(v,x/l,y/l,z/l)}return g}}
export const skinMat=(t,o={})=>new T.MeshStandardMaterial({map:t.map,bumpMap:t.bump,bumpScale:o.bump??1,vertexColors:true,roughness:o.r??.8,metalness:o.m??0,side:T.DoubleSide,alphaTest:.4})
export const mir=f=>{f(1);f(-1)}
// 그룹에 부품을 단다. role은 fauna.js의 움직임이 찾는 이름
export const put=(g,geo,mat,role,pos,d)=>{const o=new T.Mesh(geo.build(),mat);if(pos)o.position.set(...pos);o.userData={role,...d};g.add(o);return o}
