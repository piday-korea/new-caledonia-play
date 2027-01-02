// 바위: 눈에 보이는 바위 모양(삼각형) 그대로 부딪히고, 위에 서고, 손으로 잡고 오른다
import {geoOf} from './gather.js'
const {sin,cos,max,min,abs,hypot,floor,sqrt,PI}=Math
const WALK=.58,R=.3          // 이보다 눕힌 면에는 설 수 있다(법선의 위쪽 성분), 몸 반지름
// 모형의 삼각형을 칸별로 나눠 둔다. 좌표는 놓인 자리에서 잰 미터, 방향은 세계와 같다
function bake(root,meshes,a,cell){const V=[],ca=cos(a),sa=sin(a);root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),M=inv.clone();for(const o of meshes){const p=o.geometry.attributes.position,ix=o.geometry.index,n=ix?ix.count:p.count,e=M.multiplyMatrices(inv,o.matrixWorld).elements;for(let k=0;k<n;k++){const i=ix?ix.getX(k):k,x=p.getX(i),y=p.getY(i),z=p.getZ(i),X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14];V.push(X*ca+Z*sa,Y,-X*sa+Z*ca)}}return index(V,cell)}
function index(V,cell){const T=new Float32Array(V),n=T.length/9,N=new Float32Array(n*3),g=new Map;for(let t=0;t<n;t++){const k=t*9,ax=T[k+3]-T[k],ay=T[k+4]-T[k+1],az=T[k+5]-T[k+2],bx=T[k+6]-T[k],by=T[k+7]-T[k+1],bz=T[k+8]-T[k+2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const l=hypot(x,y,z);if(l<1e-9)continue;N[t*3]=x/l;N[t*3+1]=y/l;N[t*3+2]=z/l
  const i0=floor(min(T[k],T[k+3],T[k+6])/cell),i1=floor(max(T[k],T[k+3],T[k+6])/cell),j0=floor(min(T[k+2],T[k+5],T[k+8])/cell),j1=floor(max(T[k+2],T[k+5],T[k+8])/cell);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const q=i*4096+j;let a=g.get(q);if(!a)g.set(q,a=[]);a.push(t)}}
 return {T,N,g,cell,seen:new Uint32Array(n),st:0}}
export class Rocks{
 constructor(w,x){Object.assign(this,x);this.w=w;this.near=[];this.t=-1;this.small=new Map}
 // 가까운 바위를 모은다: 은신처, 동굴과 폐광 겉, 바닷가 큰 바위, 땅 위의 바위
 update(P){const L=this.near=[];
  for(const b of this.spaces.list)if(b.m&&b.dist<13){b.rk||=bake(b.m,b.m.children.filter(o=>o.isMesh),b.a,.6);const[u,v]=this.spaces.loc(b,P.x,P.z);L.push({o:b.rk,x:b.x,y:b.y,z:b.z,off:P.y<b.y+2.3&&this.spaces.cell(u,v)})}
  for(const b of this.sites.list){if(!b.p)continue;const[u,v]=this.spaces.loc(b,P.x,P.z),low=P.y<b.y+3.2,inn=low&&b.in(u,v);b.skip=!(inn||low&&abs(u-b.p.ue)<b.p.hw+.6&&v>-.6&&v<4.6);if(!b.m||b.dist>b.r)continue;if(!b.rk){const m=[];b.m.traverse(o=>o.isMesh&&o.userData.rk&&m.push(o));b.rk=bake(b.m,m,b.a,.6)}L.push({o:b.rk,x:b.x,y:b.y,z:b.z,off:inn&&v<-.1})}
  for(const o of this.props.o)if(o.k=='rock'&&o.m){const g=o.m.children[0];g.geometry.boundingSphere||g.geometry.computeBoundingSphere();if(hypot(o.x-P.x,o.z-P.z)>g.geometry.boundingSphere.radius+12)continue;o.rk||=bake(o.m,[g],o.a,2.5);L.push({o:o.rk,x:o.x,y:-3,z:o.z})}
  for(const o of this.gat.near||[])if(o.k=='r'&&abs(o.x-P.x)<6&&abs(o.z-P.z)<6){const k=this.gat.id('r',o);let r=this.small.get(k);if(!r){const p=geoOf(this.gat.im.r),c=cos(o.a),s=sin(o.a),V=[];for(let i=0;i<p.count;i++){const x=p.getX(i)*o.s,z=p.getZ(i)*o.s;V.push(x*c+z*s,p.getY(i)*o.s,z*c-x*s)}r=index(V,.5);if(this.small.size>60)this.small.clear();this.small.set(k,r)}L.push({o:r,x:o.x,y:o.y+o.s*.28,z:o.z})}}
 // 상자 안의 삼각형마다 f(바위, 번호)
 each(x0,x1,z0,z1,f){for(const s of this.near){if(s.off)continue;const o=s.o,c=o.cell,st=++o.st,i1=floor((x1-s.x)/c),j0=floor((z0-s.z)/c),j1=floor((z1-s.z)/c);for(let i=floor((x0-s.x)/c);i<=i1;i++)for(let j=j0;j<=j1;j++){const a=o.g.get(i*4096+j);if(a)for(const t of a)if(o.seen[t]!=st){o.seen[t]=st;f(s,t,o.T,o.N)}}}}
 // x, z에서 ymax보다 낮은 가장 높은 디딜 곳
 top(x,z,ymax=1e9,ny=WALK){let b=-1e9;if(this.near.length)this.each(x,x,z,z,(s,t,T,N)=>{if(N[t*3+1]<ny)return;const k=t*9,X=x-s.x,Z=z-s.z,ax=T[k],az=T[k+2],d=(T[k+5]-T[k+8])*(ax-T[k+6])+(T[k+6]-T[k+3])*(az-T[k+8]);if(abs(d)<1e-10)return;const u=((T[k+5]-T[k+8])*(X-T[k+6])+(T[k+6]-T[k+3])*(Z-T[k+8]))/d,v=((T[k+8]-az)*(X-T[k+6])+(ax-T[k+6])*(Z-T[k+8]))/d,w=1-u-v;if(u<-1e-4||v<-1e-4||w<-1e-4)return;const y=s.y+u*T[k+1]+v*T[k+4]+w*T[k+7];if(y<=ymax&&y>b)b=y});return b}
 // 가장 먼저 닿는 면. both: 뒷면도 본다
 ray(x,y,z,dx,dy,dz,len,both){let b=len,h=null;if(!this.near.length)return null;this.each(min(x,x+dx*len),max(x,x+dx*len),min(z,z+dz*len),max(z,z+dz*len),(s,t,T,N)=>{const nx=N[t*3],ny=N[t*3+1],nz=N[t*3+2],dn=dx*nx+dy*ny+dz*nz;if(both?abs(dn)<1e-6:dn>-1e-6)return;const k=t*9,ox=x-s.x-T[k],oy=y-s.y-T[k+1],oz=z-s.z-T[k+2],q=-(ox*nx+oy*ny+oz*nz)/dn;if(q<0||q>=b)return;const px=ox+dx*q,py=oy+dy*q,pz=oz+dz*q,ax=T[k+3]-T[k],ay=T[k+4]-T[k+1],az=T[k+5]-T[k+2],bx=T[k+6]-T[k],by=T[k+7]-T[k+1],bz=T[k+8]-T[k+2],aa=ax*ax+ay*ay+az*az,ab=ax*bx+ay*by+az*bz,bb=bx*bx+by*by+bz*bz,pa=px*ax+py*ay+pz*az,pb=px*bx+py*by+pz*bz,D=aa*bb-ab*ab,u=(bb*pa-ab*pb)/D,v=(aa*pb-ab*pa)/D;if(u<-1e-4||v<-1e-4||u+v>1.0001)return;b=q;h=[nx,ny,nz]});return h&&{t:b,n:h,x:x+dx*b,y:y+dy*b,z:z+dz*b}}
 // 바위 속에 들어가 있는지: 위로 쏘아 처음 만나는 면이 위를 보고 있으면 속이다
 buried(x,y,z){const h=this.ray(x,y,z,0,1,0,30,1);return !!h&&h.n[1]>0}
 // 몸을 바위 밖으로 밀어낸다. h: 몸 높이
 push(P,h){if(!this.near.length){P.rg=null;return}const r=h<.8?.24:R,H=h<.8?[.34]:h<1.5?[.52,.95]:[.52,.98,1.42];let hit=0
  for(let it=0;it<3;it++){let mx=0,mz=0,best=0;for(const e of H){const X=P.x,Y=P.y+e,Z=P.z;this.each(X-r,X+r,Z-r,Z+r,(s,t,T,N)=>{const nx=N[t*3],ny=N[t*3+1],nz=N[t*3+2],k=t*9,px=X-s.x,py=Y-s.y,pz=Z-s.z,sd=(px-T[k])*nx+(py-T[k+1])*ny+(pz-T[k+2])*nz;if(sd>r||sd<-.14)return;const q=near(px,py,pz,T,k),dx=px-q[0],dy=py-q[1],dz=pz-q[2],d=hypot(dx,dy,dz);let ax,az,p;if(sd>=0){if(d>=r)return;if(d<1e-5){ax=nx;az=nz;p=r}else{ax=dx/d;az=dz/d;p=r-d}}else{if(d>-sd+.01)return;ax=nx;az=nz;p=r-sd}const l=hypot(ax,az);if(l<.12)return;p=min(.35,p/l);if(p>best){best=p;mx=ax/l*p;mz=az/l*p}})}if(!best)break;hit=1;P.x+=mx;P.z+=mz}
  const g=P.rg,in1=this.buried(P.x,P.y+min(.9,h*.6),P.z);if(!in1)P.rg=[P.x,P.y,P.z];else if(g&&hypot(g[0]-P.x,g[1]-P.y,g[2]-P.z)<1.5){P.x=g[0];P.z=g[2];if(g[1]>P.y)P.y=g[1]}else{const y=this.top(P.x,P.z);if(y>P.y){P.y=y;P.vy=0}}
  return hit}
 // 바라보는 쪽에 잡을 바위가 있으면 그 자리
 grab(P,a,len=.95){const dx=sin(a),dz=cos(a);let b=null,low=0;for(const e of[1.4,1,.6,.42]){const h=this.ray(P.x,P.y+e,P.z,dx,0,dz,len);if(h&&h.n[1]<.8&&h.n[1]>-.6&&h.n[0]*dx+h.n[2]*dz<-.2){b=h;low=e<.9;break}}return b&&{low,c:[b.x,b.y,b.z],n:b.n,ph:0,t:0}}
 // 바위 면을 따라 손을 옮긴다. up, sd: 이번에 움직일 거리
 crawl(k,up,sd){const n=k.n,hh=hypot(n[0],n[2])||1e-6,T=[-n[0]*n[1]/hh,hh,-n[2]*n[1]/hh],S=[n[2]/hh,0,-n[0]/hh],m=[0,1,2].map(i=>T[i]*up+S[i]*sd),l=hypot(...m);if(l<1e-6)return false;const d=m.map(v=>v/l),c=k.c,o=c.map((v,i)=>v+n[i]*.3)
  // 앞을 막는 면이 있으면 그 면으로 옮겨 잡는다
  let h=this.ray(...o,...d,l+.3);if(h&&h.n[0]*d[0]+h.n[1]*d[1]+h.n[2]*d[2]<-.35){if(h.n[1]<-.62)return false}else{const q=o.map((v,i)=>v+m[i]);h=this.ray(...q,-n[0],-n[1],-n[2],1.1);if(!h){const e=[0,1,2].map(i=>-n[i]*.75-d[i]*.66),f=hypot(...e);h=this.ray(...q.map((v,i)=>v+d[i]*.12),...e.map(v=>v/f),1.3)}if(!h||h.n[1]<-.62)return false}
  const f=min(1,.22+l*3),w=n.map((v,i)=>v+(h.n[i]-v)*f),L=hypot(...w)||1;k.c=[h.x,h.y,h.z];k.n=w.map(v=>v/L);return true}
 // 손 위쪽에 올라설 만한 턱이 있으면 그 자리
 ledge(k){const n=k.n,hh=hypot(n[0],n[2])||1,x=-n[0]/hh,z=-n[2]/hh;for(const d of[.3,.5,.75]){const X=k.c[0]+x*d,Z=k.c[2]+z*d,h=this.ray(X,k.c[1]+1.05,Z,0,-1,0,1.15);if(!h||h.n[1]<WALK+.06)continue;if(this.buried(X,h.y+.5,Z))continue;const a=this.ray(X,h.y+.3,Z,0,1,0,1.5);if(a)continue;if(this.ray(k.c[0]+n[0]*.3,h.y+.55,k.c[2]+n[2]*.3,x,0,z,d+.25))continue;return [X,h.y,Z]}return null}
}
// 점에서 가장 가까운 삼각형 위의 자리
const Q=[0,0,0];function near(px,py,pz,T,k){const ax=T[k],ay=T[k+1],az=T[k+2],abx=T[k+3]-ax,aby=T[k+4]-ay,abz=T[k+5]-az,acx=T[k+6]-ax,acy=T[k+7]-ay,acz=T[k+8]-az,S=(v,w)=>{Q[0]=ax+abx*v+acx*w;Q[1]=ay+aby*v+acy*w;Q[2]=az+abz*v+acz*w;return Q};let x=px-ax,y=py-ay,z=pz-az;const d1=abx*x+aby*y+abz*z,d2=acx*x+acy*y+acz*z;if(d1<=0&&d2<=0)return S(0,0);x=px-T[k+3];y=py-T[k+4];z=pz-T[k+5];const d3=abx*x+aby*y+abz*z,d4=acx*x+acy*y+acz*z;if(d3>=0&&d4<=d3)return S(1,0);const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)return S(d1/(d1-d3),0);x=px-T[k+6];y=py-T[k+7];z=pz-T[k+8];const d5=abx*x+aby*y+abz*z,d6=acx*x+acy*y+acz*z;if(d6>=0&&d5<=d6)return S(0,1);const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)return S(0,d2/(d2-d6));const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const w=(d4-d3)/(d4-d3+d5-d6);return S(1-w,w)}const q=1/(va+vb+vc);return S(vb*q,vc*q)}
