// 숨은 장소: 동굴, 버려진 니켈 광산, 난파선. 땅속 길은 글자 지도 하나로 벽, 천장, 충돌, 모양을 함께 만든다.
import * as T from './three.min.js'
import {origin,hash,toX,toZ} from './world.js'
import {PLACES} from './places.js'
import {LOW,CRAWL} from './spaces.js'
import {Geo,paintTex,rn,fb,vn,bar,ss,cl,mx} from './skin.js'
const {sin,cos,max,min,abs,hypot,PI,floor,round}=Math,TAU=PI*2
const set3=(c,v)=>{c[0]=c[1]=c[2]=v}
const store=(k,d)=>{try{return JSON.parse(localStorage.getItem('nc-'+k))??d}catch{return d}},keep=(k,v)=>{try{localStorage.setItem('nc-'+k,JSON.stringify(v))}catch{}}
// # 바위, . 높은 길, o 천장이 높은 방, c 앉는 길, x 엎드리는 길, E 입구, C 상자, w 물웅덩이, p 버팀목, t 석순. 아래쪽이 바깥
const MAPS={cave:[`
##############
####ooCo######
###ooooo######
###oowoo##..##
####ooo#xx..##
#####.##x#.K##
#####c##x#..##
#####c##xx.###
####oo.###c###
###ooooo#...##
###ootoocc..##
####oooo######
#####..#######
#####EE#######`,`
#############
####oCoo#####
###ooooo#####
###oowo######
####oo#######
#####x#######
#####x##.K###
####oo.c..###
###oooo##.###
###otoo##c###
####oo#oo.###
#####c.oo####
####oo.######
#####EE######`],
mine:[`
#############
####.C..#####
####....#####
#####xx######
#####..######
#####pp######
#####..##.K##
#####..cc..##
#####pp##..##
#####..######
#####..######
#####pp######
#####..######
#####EE######`,`
#############
###C.########
###..########
###..x.######
####.#x.#####
######..#####
######pp##.##
######..cc.K#
######..##..#
######pp#####
######..#####
######..#####
######pp#####
######EE#####`]}
const S=1.4,ST=.33,HT={'.':8,o:11,c:4,x:2,E:8,C:11,K:8,w:11,p:8,t:11},KIND={cave:'동굴',mine:'버려진 니켈 광산',wreck:'난파선'}
// [종류, 가까운 곳, 지도 번호]
const SITES=[['cave','pins',0],['cave','hienghene',1],['cave','lifou',1],['cave','mare',0],['mine','thio',0],['mine','prony',1],['wreck','noumea',0],['wreck','bourail',0],['wreck','pins',0],['wreck','amedee',0],['wreck','poindimie',0]]
export const LOOT={cave:[['torch',1],['salt',2],['stone',4],['coin',2]],mine:[['can',2],['match',2],['stone',6],['coin',1]],wreck:[['coin',4],['can',2],['vine',3],['salt',2]],side:[['biscuit',2],['match',1],['coin',1]]}
// 글자 지도를 벽 상자와 칸 정보로 바꾼다
function parse(kind,n){const L=MAPS[kind][n].trim().split('\n'),W=L[0].length,D=L.length,at=(i,j)=>L[j]?.[i]??'#',open=(i,j)=>at(i,j)!='#',u=i=>(i-W/2)*S,v=j=>(j-D)*S,cells=[],B=[],hs=(i,j)=>{const c=at(i,j);return c=='p'?8:HT[c]||0},used=new Set
 for(let j=0;j<D;j++)for(let i=0;i<W;i++){const c=at(i,j);if(open(i,j))cells.push({i,j,c,u:u(i+.5),v:v(j+.5),h:hs(i,j)})
  if(used.has(i+'_'+j))continue;const key=(a,b)=>open(a,b)?hs(a,b):-1,k=key(i,j);let w=1,d=1;while(i+w<W&&key(i+w,j)==k&&!used.has((i+w)+'_'+j))w++;up:while(j+d<D){for(let q=0;q<w;q++)if(key(i+q,j+d)!=k||used.has((i+q)+'_'+(j+d)))break up;d++}for(let q=0;q<w;q++)for(let r=0;r<d;r++)used.add((i+q)+'_'+(j+r));const lo=k<0?0:k==4?LOW:k==2?CRAWL:k*ST-.1;B.push([u(i),u(i+w),v(j),v(j+d),lo,4.6])}
 const e=cells.filter(c=>c.c=='E'),ue=e.reduce((a,c)=>a+c.u,0)/e.length,hw=e.length*S/2;for(const s of[-1,1])B.push([ue+(s<0?-hw-1.5:hw),ue+(s<0?-hw:hw+1.5),0,.9,0,3]);B.push([ue-hw,ue+hw,0,.9,8*ST-.1,4])
 // 입구에서 얼마나 먼지: 깊을수록 어둡다
 const q=e.map(c=>[c.i,c.j,0]),far={};for(const c of e)far[c.i+'_'+c.j]=0;while(q.length){const[i,j,d]=q.shift();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(i+a)+'_'+(j+b);if(open(i+a,j+b)&&!(k in far)){far[k]=d+1;q.push([i+a,j+b,d+1])}}}
 return {L,W,D,at,open,u,v,cells,B,ue,hw,far,hs}}
// ── 바위와 나무 재질: 세 방향에서 그림을 입혀 늘어나지 않게 한다
// 이어 붙여도 티가 나지 않는 잡음: u, v는 0~1, n은 그 안의 칸 수
const pn=(u,v,n,m=n)=>{const x=u*n,y=v*m,i=floor(x),j=floor(y),p=x-i,q=y-j,a=p*p*(3-2*p),b=q*q*(3-2*q),h=(i,j)=>rn(i%n+n*3,j%m+n*5);return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b},pf=(u,v,n,m=n)=>pn(u,v,n)*.52+pn(u,v,n*2)*.26+pn(u,v,n*4)*.14+pn(u,v,n*8)*.08,rg=(u,v,n)=>1-2*abs(pf(u,v,n)-.5)
const TX={},tex=k=>TX[k]||=(()=>{const f={rock:(u,v,o)=>{const a=pf(u,v,5),b=pf(u,v,22),r=rg(u+.37,v,4)**5,w=a*.55+b*.45;set3(o.c,92+120*w);mx(o.c,0x8a7a62,ss(.45,.68,pf(u,v+.5,3))*.5);mx(o.c,0x35302a,ss(.72,1,r)*.35);mx(o.c,0xd8d2c4,ss(.6,.75,b)*.35);o.h=.55*a+.45*b-.12*r},
 red:(u,v,o)=>{const a=pf(u,v,5),b=pf(u,v,26),r=rg(u,v+.3,5)**6,w=a*.5+b*.5;o.c[0]=108+92*w;o.c[1]=82+74*w;o.c[2]=64+60*w;mx(o.c,0x7c8468,ss(.56,.72,pf(u+.4,v,4))*.55);mx(o.c,0x3a2a22,ss(.7,1,r)*.4);mx(o.c,0xb89a78,ss(.58,.72,b)*.4);o.h=.5*a+.5*b-.12*r},
 wood:(u,v,o)=>{const a=pn(u,v,48,3)*.45+pn(u,v,120,6)*.35+pn(u,v,12,4)*.2,g=pf(u,v,4),s=ss(.66,.8,pn(u,v,36,2));o.c[0]=92+62*a;o.c[1]=76+54*a;o.c[2]=60+44*a;mx(o.c,0x2a2119,s*.5);mx(o.c,0x6c6a5c,ss(.45,.7,g)*.45);o.h=a-.5*s},
 iron:(u,v,o)=>{const a=pf(u,v,10),b=pf(u,v,40);set3(o.c,40+34*a);mx(o.c,0x6a4026,ss(.5,.68,pf(u,v,7)*.6+b*.4)*.75);o.h=.4+.3*b},
 rust:(u,v,o)=>{const a=pf(u,v,8),b=pf(u,v,36);o.c[0]=74+84*a;o.c[1]=46+42*a+14*b;o.c[2]=34+22*b;mx(o.c,0x2c2826,ss(.5,.72,pf(u+.3,v,5))*.7);o.h=.3+.4*a+.3*b},
 hull:(u,v,o)=>{const a=pf(u,v,8),b=pf(u,v,40),py=v*8,px=u*6+(floor(py)%2)*.5,se=max(bar(py-floor(py),.03,.03,.03),bar(px-floor(px),.02,.014,.014)),g=pf(u+.2,v,6);o.c[0]=82+74*a;o.c[1]=54+48*a;o.c[2]=42+34*b;mx(o.c,0x241e1a,se*.7);mx(o.c,0x66785a,ss(.42,.62,g)*.8);mx(o.c,0xb8ac94,ss(.6,.68,b)*ss(.35,.55,a)*.7);mx(o.c,0x9a5070,ss(.6,.7,pf(u,v+.6,7))*.6);o.h=.35*a+.45*b-.25*se+.25*ss(.42,.62,g)}}[k],t=paintTex(384,[[384,f]]);for(const m of[t.map,t.bump])m.wrapS=m.wrapT=T.RepeatWrapping;return t})()
function rockMat(k,sc,o={}){const t=tex(k),m=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:o.r??.95,metalness:o.m??0,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.tR={value:t.map};s.uniforms.tB={value:t.bump};const G3=o.g?(s.defines={...s.defines,GR:1}):0;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float op;varying float vOp;varying vec3 vQ,vM;\n#ifdef GR\nattribute vec2 gp;varying vec2 vG;\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\nvOp=op;vQ=position;vM=normal;\n#ifdef GR\nvG=gp;\n#endif')
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nuniform sampler2D tR,tB;
#ifdef GR
varying vec2 vG;
#endif
varying float vOp;varying vec3 vQ,vM;vec3 tw(){vec3 w=pow(abs(normalize(vM)),vec3(4.));return w/(w.x+w.y+w.z);}`).replace('#include <map_fragment>',`
#ifdef GR
vec3 k3=texture2D(tR,vG).rgb;diffuseColor.rgb*=k3;float h3=texture2D(tB,vG).r;
#else
vec3 W3=tw();vec3 q3=vQ*${sc.toFixed(3)};vec3 k3=texture2D(tR,q3.zy).rgb*W3.x+texture2D(tR,q3.xz).rgb*W3.y+texture2D(tR,q3.xy).rgb*W3.z;diffuseColor.rgb*=k3;float h3=texture2D(tB,q3.zy).r*W3.x+texture2D(tB,q3.xz).r*W3.y+texture2D(tB,q3.xy).r*W3.z;
#endif
`).replace('#include <normal_fragment_maps>',`{vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),R1=cross(b,normal),R2=cross(normal,a);float D=dot(a,R1);vec3 G=sign(D)*(dFdx(h3)*R1+dFdy(h3)*R2);normal=normalize(abs(D)*normal-${(o.b??.09).toFixed(3)}*G);}`).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=vOp;')};return m}
export {mat as rockTex}
const MT={},mat=(k,sc,o)=>MT[k+sc+(o?.b||'')+(o?.g||'')]||=rockMat(k,sc,o)
const attr=(g,n,a,s)=>g.setAttribute(n,new T.Float32BufferAttribute(a,s))
// 나뭇결이 긴 쪽을 따라 흐르게 그림 자리를 잡는다
const gid={n:0},grain=g=>{g.computeBoundingBox();const b=g.boundingBox,s=['x','y','z'].map(k=>b.max[k]-b.min[k]),L=s.indexOf(max(...s)),[A,B]=[0,1,2].filter(k=>k!=L),p=g.attributes.position,U=[],o=(gid.n++*.37)%1;for(let i=0;i<p.count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)];U.push(o+(q[A]+q[B])*.9,o+q[L]*.55)}attr(g,'gp',U,2);return g}
const flat=(g,v=1)=>{const n=g.attributes.position.count;grain(g);if(!g.attributes.color)attr(g,'color',new Array(n*3).fill(1),3);attr(g,'op',new Array(n).fill(v),1);return g}
const M=(g,m,sh=1)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=!!sh;return o}
// 속이 빈 안쪽 면: 칸의 경계를 잘게 나누고 둥글게 다듬은 뒤 울퉁불퉁하게 민다
function inner(p,kind,seed){const N=4,V=new Map,P=[],F=[],OP=[],I=[],vid=(a,y,b,op)=>{const k=a+','+y+','+b;let i=V.get(k);if(i==null){i=P.length;V.set(k,i);P.push([p.u(0)+a*S/N,y*ST,p.v(0)+b*S/N]);F.push(y==0);OP.push([0,0])}OP[i][0]+=op;OP[i][1]++;return i}
 const quad=(a,b,c,d)=>{I.push(a,b,c,a,c,d)},X=p.D+1
 for(let j=0;j<X;j++)for(let i=0;i<p.W;i++){const E=j==p.D,o=E?p.at(i,p.D-1)=='E':p.open(i,j);if(!o)continue;const h=E?8:p.hs(i,j),op=E?1:max(.2,.82**(p.far[i+'_'+j]??9)),H=(a,b)=>b>=X?h:b==p.D?(p.at(a,p.D-1)=='E'?8:0):p.hs(a,b)
  for(let a=0;a<N;a++)for(let b=0;b<(E?1:N);b++){const x=i*N+a,z=j*N+b;quad(vid(x,0,z,op),vid(x,0,z+1,op),vid(x+1,0,z+1,op),vid(x+1,0,z,op));quad(vid(x,h,z,op),vid(x+1,h,z,op),vid(x+1,h,z+1,op),vid(x,h,z+1,op))}
  for(const[di,dj]of E?[]:[[1,0],[-1,0],[0,1],[0,-1]]){const n=H(i+di,j+dj);for(let y=n;y<h;y++)for(let a=0;a<N;a++){const A=di?[(i+(di>0))*N,j*N+a,(i+(di>0))*N,j*N+a+1]:[i*N+a,(j+(dj>0))*N,i*N+a+1,(j+(dj>0))*N],q=[vid(A[0],y,A[1],op),vid(A[2],y,A[3],op),vid(A[2],y+1,A[3],op),vid(A[0],y+1,A[1],op)];(di>0||dj<0)?quad(...q):quad(q[3],q[2],q[1],q[0])}}}
 const nb=P.map(()=>new Set);for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){nb[I[i+k]].add(I[i+(k+1)%3]);nb[I[i+(k+1)%3]].add(I[i+k])}
 for(let it=0;it<(kind=='mine'?1:3);it++){const Q=P.map((q,i)=>{const s=[0,0,0];for(const n of nb[i])for(let k=0;k<3;k++)s[k]+=P[n][k];return q.map((v,k)=>k==1&&F[i]?0:v+(s[k]/nb[i].size-v)*.5)});Q.forEach((q,i)=>P[i]=q)}
 const g=new T.BufferGeometry;attr(g,'position',P.flat(),3);g.setIndex(I);g.computeVertexNormals();const nn=g.attributes.normal,ps=g.attributes.position,K=[],O=[];for(let i=0;i<P.length;i++){const[x,y,z]=P[i],n=fb(x*.9+seed,z*.9+y*.8)*.6+fb(x*2.3+y*1.7,z*2.3-y+seed)*.4,k=F[i]?0:-(.02+(kind=='mine'?.3:.55)*max(0,n-.25));if(F[i])ps.setY(i,-.035*n);else ps.setXYZ(i,x+nn.getX(i)*k,max(.0,y+nn.getY(i)*k),z+nn.getZ(i)*k);const t=(.62+.38*ss(0,1,y))*(.8+.4*n),f=F[i]?.72:1;K.push(t*f,t*f*(F[i]?.96:1),t*f*(F[i]?.9:1));O.push(OP[i][0]/OP[i][1])}attr(g,'color',K,3);attr(g,'op',O,1);g.computeVertexNormals();return g}
// 겉을 덮은 바위 언덕
function shell(p,kind,seed,gy){const a0=p.u(0)-.9,a1=p.u(p.W)+.9,b0=p.v(0)-.9,b1=p.v(p.D)+.35,nx=floor((a1-a0)/.55),nz=floor((b1-b0)/.55),P=[],K=[],I=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=a0+(a1-a0)*i/nx,v=b0+(b1-b0)*j/nz,d=min(u-a0,a1-u,v-b0,(b1-v)*1.4),cr=min(hypot(max(0,2.6-(u-a0)),max(0,2.6-(v-b0))),hypot(max(0,2.6-(a1-u)),max(0,2.6-(v-b0)))),q=ss(.05,2.3,d+2.2*(fb(u*.55+seed,v*.55)-.5)-max(0,cr-2.6)*.9),n=fb(u*.33+seed,v*.33),r=fb(u*1.1,v*1.1+seed),top=kind=='mine'?4+1.9*n+.5*r:4+2.6*n+1.5*abs(r-.5)*2,g=gy(u,v)-.7,y=g+(top-g)*q,w=1.7*(fb(v*.7+y*.6,u*.7+seed)-.5);P.push(u+w*q*(1-q)*2,y,v+w*q*(1-q)*2);const t=.72+.5*(r-.3);K.push(t,t,t);if(i&&j){const h=j*(nx+1)+i;I.push(h-nx-2,h-1,h,h-nx-2,h,h-nx-1)}}
 const J=[];for(let t=0;t<I.length;t+=3){let hit=0;for(let k=0;k<3;k++){const q=I[t+k]*3;if(abs(P[q]-p.ue)<p.hw+.45&&P[q+2]>-3.2&&P[q+1]<3.1)hit=1}if(!hit)J.push(I[t],I[t+1],I[t+2])}
 const g=new T.BufferGeometry;attr(g,'position',P,3);g.setIndex(J);g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<P.length/3;i++){const m=ss(.5,.85,n.getY(i))*ss(.35,.6,fb(P[i*3]*.6+seed,P[i*3+2]*.6)+.1);if(kind=='cave'){K[i*3]*=1-.55*m;K[i*3+1]*=1-.25*m;K[i*3+2]*=1-.68*m}else K[i*3+1]*=1+.15*m}attr(g,'color',K,3);attr(g,'op',new Array(P.length/3).fill(1),1);return g}
function stone(s,i,kind){const g=new T.IcosahedronGeometry(1,3),q=g.attributes.position;const V=new Map,I=[],P=[];for(let j=0;j<q.count;j++){const x=q.getX(j),y=q.getY(j),z=q.getZ(j),k=[x,y,z].map(v=>v.toFixed(3)).join();let n=V.get(k);if(n==null){n=P.length/3;V.set(k,n);const r=s*(.78+.55*(fb(x*1.3+i*3.1+4,z*1.3+y*1.1+i)-.3)+.12*sin(x*5+i)*sin(z*4+y*3));P.push(x*r,y*r*.82,z*r)}I.push(n)}const o=new T.BufferGeometry;attr(o,'position',P,3);o.setIndex(I);o.computeVertexNormals();const n=o.attributes.normal,K=[];for(let j=0;j<P.length/3;j++){const t=.78+.25*n.getY(j),m=kind=='cave'?ss(.55,.9,n.getY(j))*.8:0;K.push(t*(1-.5*m),t*(1-.22*m),t*(1-.62*m))}attr(o,'color',K,3);attr(o,'op',new Array(P.length/3).fill(1),1);return o}
const box=(a,b,c,v)=>flat(new T.BoxGeometry(a,b,c),v)
function add(g,o,x,y,z,rx=0,ry=0,rz=0){o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o}
// 쇠띠를 두른 나무 상자. 뚜껑이 열린다
export function chest(op=1){const g=new T.Group,wd=mat('wood',1,{g:1}),ir=mat('iron',1.4,{r:.6,m:.15});add(g,M(box(.9,.42,.52,op),wd),0,.21,0);const l=new T.Group;l.position.set(0,.42,-.26);const c=flat(new T.CylinderGeometry(.27,.27,.9,18,1,false,0,PI),op);c.rotateZ(PI/2);c.scale(1,.72,.97);add(l,M(c,wd),0,0,.26);for(const x of[-.36,0,.36]){add(g,M(box(.07,.43,.55,op),ir),x,.212,0);const r=flat(new T.TorusGeometry(.265,.022,6,14,PI),op);r.rotateY(PI/2);r.scale(1,.74,1);add(l,M(r,ir),x,0,.26)}add(l,M(box(.15,.17,.04,op),ir),0,-.03,.535);g.add(l);g.userData.lid=l;return g}
const post=(g,x,z,h,op,i)=>add(g,M(flat(new T.CylinderGeometry(.1,.125,h,9,3),op),mat('wood',1,{g:1})),x,h/2-.04,z,(hash(i,1)-.5)*.07,i,(hash(i,2)-.5)*.07)
// 동굴과 광산
function dig(b,gy){const p=b.p,g=new T.Group,k=b.kind,tx=k=='mine'?'red':'rock',rm=mat(tx,k=='mine'?.23:.2,{b:k=='mine'?.12:.2});g.add(M(inner(p,k,b.seed),rm));const rk=o=>{o.userData.rk=1;return o};g.add(rk(M(shell(p,k,b.seed,gy),rm)))
 // 입구 둘레
 let i=0;const st=(x,y,z,s)=>{const o=add(g,M(stone(s,i+b.seed,k),rm),x,y,z,0,i++*1.9);if(s>.24)rk(o);return o};for(const s of[-1,1]){const x=p.ue+s*(p.hw+.95);st(x,.3,.55,1.15);st(x-s*.05,1.55,.2,1);st(x+s*1.2,.2,-.1,1.25);st(x-s*.15,2.7,-.15,.85)}for(const x of[-.9,0,.9])st(p.ue+x*p.hw,3.5,-.05,.92);for(const x of[-1.3,-.3,.7,1.5])st(p.ue+x*p.hw,4.15+.3*hash(i,4),-1.15,1.25);for(const s of[-1,1])for(let n=0;n<7;n++){const e=p.W*S/2,x=s*(e+.3*hash(n,s+4)),z=p.v(0)*(n+.3)/6.6;st(x,gy(x,z)+.25,z,.8+.9*hash(n,s+9));if(n%2)st(s*(e-.5),gy(x,z)+2.2,z+.6,.9+.6*hash(n,s+6))}for(let n=0;n<7;n++){const x=p.u(0)+p.W*S*(n+.5)/7,z=.15;if(abs(x-p.ue)>p.hw+2.3)st(x,gy(x,z)+.4,z,1+.9*hash(n,8));const y=p.v(0)-.2;st(x,gy(x,y)+.3,y,1+.9*hash(n,11))}for(let n=0;n<7;n++){const a=hash(n,b.seed)*TAU,x=p.ue+(n%2?1:-1)*(p.hw+1.6+hash(n,3)*4),z=1+hash(n,5)*2.6;st(x,gy(x,z)+.05,z,.25+.4*hash(n,7))}
 // 입구 앞 비탈
 {const n=6,P=[],K=[],I=[],w=p.hw+.5;for(let a=0;a<=n;a++)for(let c=0;c<=6;c++){const z=.6+a/n*3.6,x=p.ue+(c/3-1)*(w+a*.12+(c%3?0:.9*(hash(a,c+b.seed)-.4)));const fy=z<4.3?b.fl(p.ue,z)-b.y:gy(x,z);P.push(x,(c==0||c==6)?min(fy,gy(x,z))-.35:fy-.02,z);const ds=.5+.12*hash(a,c*3);K.push(ds,ds*.96,ds*.88);if(a&&c){const h=a*7+c;I.push(h-8,h-1,h,h-8,h,h-7)}}const q=new T.BufferGeometry;attr(q,'position',P,3);attr(q,'color',K,3);attr(q,'op',new Array(P.length/3).fill(1),1);q.setIndex(I);q.computeVertexNormals();g.add(M(q,rm))}
 for(let n=0;n<26;n++){const s=n%2?1:-1,z=.9+3.6*hash(n,21),x=p.ue+s*(p.hw+.35+.9*hash(n,22));st(x,max(gy(x,z),z<4.3?b.fl(p.ue,z)-b.y-.15:-9)+.02,z,.07+.2*hash(n,23)**2)}
 const op=c=>max(.2,.82**(p.far[c.i+'_'+c.j]??9));b.chests=[];b.water=[]
 for(const c of p.cells){if(c.c=='C'||c.c=='K'){const q=chest(op(c));let a=0,wall=[[0,-1,0],[1,0,-PI/2],[-1,0,PI/2],[0,1,PI]].find(([x,z])=>!p.open(c.i+x,c.j+z))||[0,0,0];a=wall[2];const x=c.u+wall[0]*.28,z=c.v+wall[1]*.28;add(g,q,x,0,z,0,a);b.chests.push({u:x,v:z,main:c.c=='C',m:q,id:c.c})}
  if(c.c=='w'){const P=[0,.02,0],I=[];for(let n=0;n<=28;n++){const a=n/28*TAU,r=1.05+.35*fb(cos(a)*2+4,sin(a)*2+b.seed);P.push(cos(a)*r,.02,sin(a)*r);if(n)I.push(0,n+1,n)}const q=new T.BufferGeometry;attr(q,'position',P,3);q.setIndex(I);q.computeVertexNormals();add(g,M(q,new T.MeshStandardMaterial({color:0x10282e,roughness:.04,metalness:.3}),0),c.u,0,c.v);b.water.push([c.u,c.v])}
  if(k=='cave'&&c.h>=11){for(let n=0;n<4;n++){const r=hash(c.i*9+n,c.j*5+b.seed);if(r<.35)continue;const u=c.u+(hash(c.i+n*3,c.j)-.5)*S,v=c.v+(hash(c.j+n*5,c.i)-.5)*S,L=.2+1.2*r*hash(n,c.i)**2,G=new Geo,w=.03+.08*r*hash(n,c.j);G.limb([[0,.25,0,w*2.2],...[.15,.3,.45,.6,.75,.9].map((t,q)=>[.03*(hash(q,n)-.5),-L*t,.03*(hash(n,q)-.5),w*(1.15-t)*(.8+.45*hash(q,n+c.i))]),[0,-L,0,.007]],0xffffff,[0,1],9,3);add(g,M(flat(G.build(),op(c)),rm),u,11*ST+.12,v);if(r>.72&&(!p.open(c.i+1,c.j)||!p.open(c.i-1,c.j))){const H=new Geo,h=.3+.5*hash(n,c.j);H.limb([[0,-.1,0,w*3.6],[.01,h*.25,0,w*2],[0,h*.45,.01,w*2.1],[.01,h*.7,0,w*1.5],[0,h*.92,0,w*1.2],[0,h,0,w*.5]],0xffffff,[0,1],9,3);add(g,M(flat(H.build(),op(c)),rm),c.u+(p.open(c.i+1,c.j)?-.5:.5),0,v)}}}
  if(c.c=='t'){const G=new Geo;G.limb([[0,-.1,0,.62],[.03,.5,0,.4],[0,1.3,.02,.3],[.02,2.2,0,.27],[0,3.1,0,.42],[0,3.9,0,.7]],0xffffff,[0,1],16,5);add(g,M(flat(G.build(),op(c)),rm),c.u,0,c.v)}}
 if(k=='mine'){const wd=mat('wood',1,{g:1}),ir=mat('rust',1.1,{r:.65,m:.15}),rows=[...new Set(p.cells.filter(c=>c.c=='p').map(c=>c.j))];for(const j of[...rows,p.D-1]){const cs=p.cells.filter(c=>c.j==j&&(c.c=='p'||c.c=='E')),a=min(...cs.map(c=>c.u))-S/2+.13,e=max(...cs.map(c=>c.u))+S/2-.13,v=j==p.D-1?.75:cs[0].v,o=j==p.D-1?1:op(cs[0]);post(g,a,v,2.45,o,j);post(g,e,v,2.45,o,j+9);add(g,M(box(e-a+.5,.2,.22,o),wd),(a+e)/2,2.5,v,0,0,(hash(j,4)-.5)*.05);if(j!=p.D-1)for(let n=0;n<5;n++)add(g,M(box(.2,.05,1.9,o),wd),a+(e-a)*(n+.5)/5,2.6,v,0,(hash(n,j)-.5)*.16)}
  // 철길과 광차
  const ue=p.ue,col=p.cells.filter(c=>abs(c.u-ue)<S&&c.h>=8&&!'Cx'.includes(c.c)),top=min(...col.filter(c=>{for(let j=c.j;j<p.D;j++)if(!p.open(c.i,j)||p.hs(c.i,j)<8)return false;return true}).map(c=>c.v))-.4,len=2.2-top;for(const s of[-1,1])add(g,M(box(.06,.09,len,.5),ir),ue+s*.33,.06,top+len/2);for(let z=top+.3;z<2;z+=.72)add(g,M(box(1.05,.07,.18,.5),wd),ue+(hash(z*9|0,1)-.5)*.1,.02,z,0,(hash(z*7|0,2)-.5)*.1)
  const cart=new T.Group,tub=new T.CylinderGeometry(.62,.42,.62,4,1,true);tub.rotateY(PI/4);tub.scale(1,1,1.35);add(cart,M(flat(tub,.6),ir),0,.68,0);add(cart,M(box(.6,.05,.86,.6),ir),0,.38,0);for(const x of[-.33,.33])for(const z of[-.34,.34]){const w=flat(new T.CylinderGeometry(.15,.15,.07,14),.6);w.rotateZ(PI/2);add(cart,M(w,ir),x,.2,z)}for(let n=0;n<9;n++)add(cart,M(stone(.16+.08*hash(n,2),n,k),rm),(hash(n,4)-.5)*.5,.8+.1*hash(n,6),(hash(n,5)-.5)*.8);const cz=top+.95;add(g,cart,ue+.1,0,cz,0,.04,0);b.W.push([ue-.45,ue+.65,cz-.6,cz+.6,0,1]);
  // 밖에 버려진 광차와 광석 더미
  const o=cart.clone();o.traverse(rk);const x=ue+3.4,z=3.1;add(g,o,x,gy(x,z)+.35,z,.1,1.1,1.35);b.W.push([x-.7,x+.7,z-.7,z+.7,0,1.1]);for(let n=0;n<14;n++){const a=ue-3.2-hash(n,1)*2,c=2+hash(n,2)*2.2;add(g,M(stone(.16+.3*hash(n,3),n,k),rm),a,gy(a,c)+.08,c)}}
 return g}
// ── 난파선: 길이 24m. 옆구리가 터져 있고 갑판에 구멍이 나 있다. 안쪽 창고에 상자가 있다
const HB=3.3,HH=4.2,plan=t=>t>0?(1-t**2.6)**.9:(1-(-t)**5)**.75,sec=y=>.3+.7*Math.pow(cl(y/HH),.42),hw=(v,y)=>HB*plan(cl(v/12,-1,1))*sec(y)
const torn=(s,v,y)=>s>0&&((v+.3)/2.3)**2+((y-1.9)/1.75)**2<1+.55*(fb(v*1.7+4,y*1.7)-.5)*2||s<0&&((v+7)/1.2)**2+((y-3.4)/1)**2<1+.5*(fb(v*2,y*2)-.5),gap=(u,v)=>abs(u)<1.25&&v>3.4&&v<5.9||v>-7.4&&v<-4&&abs(u+.5)<1.9+.8*(fb(u*2,v*1.5)-.5)
function wreck(b,gy){const g=new T.Group,hm=mat('hull',.16,{b:.14,r:.9}),wd=mat('wood',.5,{b:.1}),G=new Geo,D=new Geo,R=new Geo;const shade=(u,v)=>{const k=.75+.3*fb(u*7,v*9);return new T.Color(k,k,k)}
 const cut=(G,f)=>{const J=[];for(let t=0;t<G.I.length;t+=3){const c=[0,1,2].map(k=>(G.P[G.I[t]*3+k]+G.P[G.I[t+1]*3+k]+G.P[G.I[t+2]*3+k])/3);if(!f(...c))J.push(G.I[t],G.I[t+1],G.I[t+2])}G.I=J}
 for(const s of[-1,1]){const Q=new Geo;Q.sheet(96,22,(a,c)=>{const v=-11.98+a*23.9,y=-1+c*(HH+1.75+.8*ss(.55,1,abs(a*2-1)));return [s*(y<0?hw(v,0)*(1+y*.5):hw(v,y))+.05*(fb(v*2,y*2)-.5),y,v]},[0,1],0xffffff,{cf:(a,c)=>{const k=.72+.4*fb(a*30,c*8);return new T.Color(k,k,k)}});cut(Q,(x,y,z)=>torn(s,z,y));g.add(M(flat(Q.build(),.9),hm))}
 D.sheet(80,20,(a,c)=>{const v=-11.6+a*22.8,u=(c*2-1)*hw(v,HH)*.985;return [u,HH-.35+.1*(fb(u,v)-.5)+.25*(v/12)**2,v]},[0,1]);cut(D,(x,y,z)=>gap(x,z));g.add(M(flat(D.build(),.8),wd))
 // 늑골, 들보, 용골
 for(let v=-10.8;v<11;v+=1.2)for(const s of[-1,1]){const L=[];for(let k=0;k<=7;k++){const y=-.4+k/7*(HH+(torn(s,v,2)?-.6*hash(v*9|0,2):.3));L.push([s*(hw(v,max(0,y))-.1),y,v,.085])}R.limb(L,0xffffff,[0,1],6,2)}
 for(let v=-10.8;v<11;v+=1.8){if(gap(0,v))continue;const w=hw(v,HH)-.05;R.rod([-w,HH-.5,v],[w,HH-.5,v],.09,.09,0xffffff,[0,1],6)}
 // 부러진 돛대 셋과 뱃머리 기둥
 const mast=(v,h,ax,az)=>{const e=[sin(az)*h,HH-.5+cos(az)*cos(ax)*h,v+sin(ax)*h];R.limb([[0,-.2,v,.24],[0,HH,v,.22],[...e,.15]],0xffffff,[0,1],10,3);return e};for(const[a,e]of[[11.9,12.3],[-11.95,-11.95]])R.limb([[0,-1.2,a*.985,.16],[0,.6,a,.15],[0,2.4,(a+e)/2,.15],[0,HH+1,e,.14]],0xffffff,[0,1],8,3);mast(7.2,3.4,.05,.06);mast(.9,1.3,.1,-.1);const e=mast(-8.6,4.6,-.12,.16);R.rod([e[0]-1.6,e[1]-1,e[2]],[e[0]+1.3,e[1]-.5,e[2]+.1],.07,.05,0xffffff,[0,1],7);R.limb([[0,HH+.6,11.2,.2],[0,HH+1.5,13.4,.15],[.1,HH+2.1,15,.08]],0xffffff,[0,1],9,3);R.limb([[2.6,gy(4.6,-3)+.3,-4.5,.2],[5,gy(5,-1)+.35,-.5,.18],[7.6,gy(7.6,4)+.3,4.4,.1]],0xffffff,[0,1],9,4);for(let n=0;n<10;n++){const u=3.6+hash(n,2)*3.4,v=-2.6+hash(n,4)*5.5,a=hash(n,6)*TAU,l=.5+hash(n,8)*.9,y=gy(u,v)+.1;R.rod([u-cos(a)*l,y,v-sin(a)*l],[u+cos(a)*l,y+.25*hash(n,9),v+sin(a)*l],.08,.06,0xffffff,[0,1],6)}g.add(M(flat(R.build(),.8),wd))
 // 칸막이와 선실
 for(const[v,a]of[[2.6,-1],[-3.4,1]]){const Q=new Geo;Q.sheet(16,12,(c,d)=>{const y=-.3+d*(HH-.1);return [(c*2-1)*(hw(v,max(0,y))-.03),y,v]},[0,1]);cut(Q,(x,y)=>abs(x-a*.9)<.95&&y<2.3);g.add(M(flat(Q.build(),.6),wd))}
 // 안에 쌓인 모래
 {const P=[],K=[],I=[];for(let a=0;a<=40;a++)for(let c=0;c<=10;c++){const v=-11.4+a/40*22.6,y=.35+.35*fb(c*.5,a*.3),u=(c/5-1)*hw(v,y);P.push(u,y,v);K.push(.3,.27,.21);if(a&&c){const h=a*11+c;I.push(h-12,h-1,h,h-12,h,h-11)}}const q=new T.BufferGeometry;attr(q,'position',P,3);attr(q,'color',K,3);q.setIndex(I);q.computeVertexNormals();g.add(M(q,new T.MeshStandardMaterial({vertexColors:true,roughness:1})))}
 b.chests=[];for(const[u,v,a,m]of[[-.3,8.3,PI,1],[.6,-9.3,0,0]]){const q=chest(.7);add(g,q,u,.55,v,.06,a+.15,-.05);b.chests.push({u,v,y:.55,main:!!m,m:q,id:m?'C':'K'})}b.water=[];return g}
function hullBoxes(){const B=[];for(let v=-12;v<12;v+=1){const c=v+.5,w=hw(c,2);for(const s of[-1,1])for(const[y0,y1]of[[0,1.1],[1.1,2.6],[2.6,HH+.7]]){if(torn(s,c,(y0+y1)/2))continue;const x=hw(c,(y0+y1)/2);B.push(s>0?[x-.12,x+.3,v,v+1,y0-(y0?0:2),y1]:[-x-.3,-x+.12,v,v+1,y0-(y0?0:2),y1])}for(let u=-3;u<3;u+=1)if(abs(u+.5)<w+.5&&!gap(u+.5,c))B.push([u,u+1,v,v+1,HH-.6,HH-.25])}for(const[v,a]of[[2.6,-1],[-3.4,1]]){B.push([-3.2,a*.9-.95,v-.08,v+.08,-2,HH-.4],[a*.9+.95,3.2,v-.08,v+.08,-2,HH-.4],[a*.9-.95,a*.9+.95,v-.08,v+.08,2.3,HH-.4])}return B}

export class Sites{
 constructor(w,scene,veg,props,spaces,say){Object.assign(this,{w,scene,veg,props,spaces,say});this.m=new Map;this.list=[];spaces.extra=[];this.found=store('sites',{});this.dark=0;this.t=0}
 clear(x,z,r){return this.props.o.some(o=>hypot(o.x-x,o.z-z)<(o.r||8)+r)||PLACES.some(p=>hypot(toX(p.lon)-x,toZ(p.lat)-z)<r+14)||this.spaces.list.some(b=>hypot(b.x-x,b.z-z)<r+8)}
 rot(b,u,v){const c=cos(b.a),s=sin(b.a);return [b.x+u*c+v*s,b.z-u*s+v*c]}
 // 땅굴 자리: 안쪽 바닥이 땅보다 낮지 않고 입구 앞이 걸어 들어갈 만한 곳
 land(x0,z0,p,seed,loaded){const w=this.w;let best=null;for(let i=0;i<420;i++){const a=hash(i,seed)*TAU,r=70+560*(i/420),x=x0+cos(a)*r,z=z0+sin(a)*r,h=w.height(x,z),c=w.cls(x,z);if(h<2.5||[50,80,90,95].includes(c)||!loaded(x,z))continue;let rough=0;for(let k=0;k<8;k++)rough=max(rough,abs(w.height(x+cos(k*.785)*9,z+sin(k*.785)*9)-h));if(rough>3.4||best&&rough*.6>best.s||this.clear(x,z,15))continue
   for(let q=0;q<8;q++){const b={x,z,a:q*.785+hash(seed,4)},at=(u,v)=>w.height(...this.rot(b,u,v));let hi=-1e9,lo=1e9;for(const c of p.cells){const g=at(c.u,c.v);hi=max(hi,g);lo=min(lo,g)}const e0=at(p.ue,1.2),e1=at(p.ue,4.4),e2=at(p.ue,7.5),y=max(hi,e0)+.06;if(min(e1,e2)<1.2)continue;const s=abs(y-e1)*1.2+abs(e2-e1)*.5+(hi-lo)*.25+r/900;if(y-e1>1.5||e1-y>.5)continue;if(!best||s<best.s)best={...b,y,s,e:e1}}
   if(best&&best.s<.55)break}return best}
 sea(x0,z0,seed,loaded){const w=this.w;let best=null;for(let i=0;i<700;i++){const a=hash(i,seed)*TAU,r=90+1100*(i/700),x=x0+cos(a)*r,z=z0+sin(a)*r,h=w.height(x,z);if(h>-7.5||h<-15||!loaded(x,z))continue;const A=hash(i,seed+2)*TAU;let lo=1e9,hi=-1e9;for(const[u,v]of[[0,12],[0,-12],[4,0],[-4,0],[0,6],[0,-6],[3,9],[-3,-9]]){const g=w.height(x+u*cos(A)+v*sin(A),z-u*sin(A)+v*cos(A));lo=min(lo,g);hi=max(hi,g)}if(hi-lo>1.1)continue;let sh=9;for(let k=0;k<12&&sh>1;k++)for(const d of[90,160,230])if(w.height(x+cos(k*.5236)*d,z+sin(k*.5236)*d)>.2)sh=min(sh,d/230);const s=(hi-lo)*.5+sh+r/1500;if(!best||s<best.s)best={x,z,a:A,y:hi-.5,s};if(best.s<.9)break}return best}
 add(k,x0,z0,kind,id,n,loaded){const seed=round(abs(x0)+n*7)%911+(kind=='mine'?30:0),p=kind=='wreck'?null:parse(kind,n),f=p?this.land(x0,z0,p,seed,loaded):this.sea(x0,z0,seed,loaded);this.m.set(k,f);if(!f)return;const b={...f,kind,id:k,seed:seed%97,p,near:id,r:p?26:24,n:KIND[kind]};b.W=p?p.B:hullBoxes()
  if(p){b.fl=(u,v)=>{if(abs(u-p.ue)<p.hw+.5&&v>=0&&v<4.4){if(v<1)return b.y;const t=(v-1)/3.4,[x,z]=this.rot(b,p.ue,4.4);return b.y+(max(b.e,this.w.height(x,z))-b.y)*t}return v<0&&v>p.v(0)&&abs(u)<p.W*S/2?b.y:-1e9};b.in=(u,v)=>v<.4&&v>p.v(0)&&abs(u)<p.W*S/2&&p.open(floor(u/S+p.W/2),min(p.D-1,floor(v/S+p.D)))}else{b.fl=()=>-1e9;b.in=()=>false}
  this.list.push(b);this.spaces.extra.push(b);if(p){const[x,z]=this.rot(b,0,p.v(0)/2),r=hypot(p.W,p.D)*S/2+.5;this.veg.off.push([x,z,r,r-1],[...this.rot(b,p.ue,3),4,3.6]);b.cx=x;b.cz=z;this.veg.cells.clear();this.veg.gcells?.clear();this.veg.key='';const fl=this.spaces.flora;if(fl){fl.cells.clear();fl.key=''}}else{b.cx=b.x;b.cz=b.z}}
 update(dt,P,loaded){this.t-=dt;if(this.t<0||!dt){this.t=.5;SITES.forEach(([kind,id,n])=>{const k=kind+'_'+id;if(this.m.has(k))return;const p=PLACES.find(p=>p.id==id),x=toX(p.lon),z=toZ(p.lat);if(hypot(x-P.x,z-P.z)<1000&&loaded(x,z))this.add(k,x,z,kind,id,n,loaded)})}
  let dk=0;for(const b of this.list){const d=hypot(b.cx-P.x,b.cz-P.z);b.dist=d;if(d<420&&!b.m){const gy=(u,v)=>this.w.height(...this.rot(b,u,v))-b.y;b.m=b.p?dig(b,gy):wreck(b,gy);this.scene.add(b.m);for(const c of b.chests)[c.x,c.z]=this.rot(b,c.u,c.v)}else if(d>800&&b.m){this.scene.remove(b.m);b.m.traverse(o=>o.geometry?.dispose());b.m=null}
   if(!b.m)continue;b.m.position.set(b.x-origin.x,b.y,b.z-origin.z);b.m.rotation.y=b.a;for(const c of b.chests){const l=c.m.userData.lid,o=this.gat?.out('h',this.key(b,c))?-1.75:0;l.rotation.x+=(o-l.rotation.x)*min(1,dt*4)}
   if(d<30&&b.p){const[u,v]=this.spaces.loc(b,P.x,P.z);if(b.in(u,v)){const f=b.p.far[floor(u/S+b.p.W/2)+'_'+min(b.p.D-1,floor(v/S+b.p.D))]??9;dk=ss(1,7,f)}}
   if(P.mode!='fly'&&(this.found[b.id]||'h')=='h'){if(d<(b.p?26:20)){this.found[b.id]=1;keep('sites',this.found);this.say(`${b.n}을 발견했습니다. 지도에 표시합니다`,3200)}else if(d<300&&!b.hint){b.hint=1;const a=Math.atan2(P.z-b.cz,b.cx-P.x),D=['동쪽','북동쪽','북쪽','북서쪽','서쪽','남서쪽','남쪽','남동쪽'][(round(a/.7854)+8)%8];this.say(`${D} ${round(d/10)*10}m쯤에 ${b.p?(b.kind=='mine'?'버려진 광산이':'동굴이'):'가라앉은 배가'} 있는 것 같습니다`,4200)}}}
  this.dark+=(dk-this.dark)*min(1,dt*2.5||1);this.dim=1-.62*this.dark}
 reveal(b){if(this.found[b.id])return;this.found[b.id]='h';keep('sites',this.found)}
 key(b,c){return {x:toX(PLACES.find(p=>p.id==b.near).lon)+(c.main?0:20)+b.kind.length*100,z:b.kind.charCodeAt(0)}}
 inside(x,z){return this.list.some(b=>b.p&&!b.skip&&b.dist<30&&b.in(...this.spaces.loc(b,x,z)))}
 water(P){for(const b of this.list)if(b.m&&b.dist<30)for(const[u,v]of b.water){const[x,z]=this.rot(b,u,v);if(hypot(x-P.x,z-P.z)<1.9&&abs(b.y-P.y)<2)return {x,z,y:b.y}}return null}
 target(P,g){for(const b of this.list)if(b.m&&b.dist<30)for(const c of b.chests){if(hypot(c.x-P.x,c.z-P.z)>(b.p?1.6:2.3)||!b.p&&abs(b.y+c.y-P.y-.9)>2.2||b.p&&abs(b.y-P.y)>2||!g.clear(P,c.x,b.y+(c.y||0)+.2,c.z,.6))continue;const o={x:c.x,z:c.z,b,c};return g.out('h',this.key(b,c))?{no:1,n:'빈 상자'}:{k:'look',o,n:'낡은 상자 열기',hits:1}}return null}
 open({b,c},g){const L=LOOT[c.main?b.kind:'side'],q=L.reduce((a,l)=>a+l[1],0);if(g.total+q>g.cap)return this.say('가방에 자리가 모자랍니다. Q로 열어 비워 주세요',2200);g.take('h',this.key(b,c));const got=[];for(const[k,n]of L){const m=g.put(k,n);if(m)got.push([k,m])}if(b.kind=='mine'&&c.main&&!g.tools.includes('flash')){g.tools.push('flash');g.save();setTimeout(()=>this.say('손전등도 찾았습니다. L로 켜고 끕니다',3000),5600)}g.got(got);const id=b.id+c.id,first=!this.found[id];if(c.main)g.quest?.hit(b.kind);if(first){this.found[id]=1;keep('sites',this.found)}if(first||Math.random()<.35)setTimeout(()=>g.cook?.study(),2700)}
 // 물속에서 배의 벽, 갑판, 바닥에 부딪힌다. 몸은 발 위 0.75~1.35m에 떠 있다
 swim(P,ox,oy,oz){for(const b of this.list){if(b.p||!b.m||b.dist>26)continue;const A=.72,Z=1.4,R=.3;for(let n=0;n<2;n++)for(const q of b.W){let[u,v]=this.spaces.loc(b,P.x,P.z);const lo=b.y+q[4],hi=b.y+q[5];if(P.y+Z<=lo||P.y+A>=hi)continue;const nu=min(q[1],max(q[0],u)),nv=min(q[3],max(q[2],v)),d=hypot(u-nu,v-nv);if(d>=R)continue;if(oy+A>=hi-.02){P.y=hi-A;continue}if(oy+Z<=lo+.02){P.y=lo-Z;continue}if(d>1e-5){u=nu+(u-nu)/d*R;v=nv+(v-nv)/d*R}else{const e=[u-q[0],q[1]-u,v-q[2],q[3]-v],i=e.indexOf(min(...e));if(i==0)u=q[0]-R;if(i==1)u=q[1]+R;if(i==2)v=q[2]-R;if(i==3)v=q[3]+R}[P.x,P.z]=this.rot(b,u,v)}}}
 pins(){return this.list.filter(b=>this.found[b.id]).map(b=>{const[x,z]=b.p?this.rot(b,b.p.ue,5.5):[b.x,b.z];return {n:`${b.n} (${PLACES.find(p=>p.id==b.near).n.split(',')[0]})`,x,z,yaw:b.a+PI,home:1,site:b.kind,lock:this.found[b.id]=='h',d:this.found[b.id]=='h'?'마을에서 들은 곳입니다. 직접 찾아가면 다음부터 바로 이동할 수 있습니다.':b.p?'찾아낸 곳입니다. 입구 앞으로 이동합니다.':'찾아낸 곳입니다. 배가 가라앉은 바다 위로 이동합니다.'}})}
}
