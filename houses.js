// 마을 건물 안: 가까이 가면 멀리서 보이던 상자를 문과 방, 가구가 있는 진짜 집으로 바꾼다
// 벽은 [u0,u1,v0,v1,아래,위] 상자 목록 하나로 그림, 충돌, 카메라를 함께 처리한다
import * as T from './three.min.js'
import {origin,hash} from './world.js'
const {min,max,abs,hypot,sin,cos,PI,round,floor,ceil}=Math
const SIZE={7:[11,8,2.9,2.3],8:[15,8.5,3.1,2],9:[22,13,3.3,0]},TH=.18,DW=.62,DH=2.12
// 물건: t 도구로 챙김, i 가방에 들어가는 것 [물건, 수], book 요리책
import {TOOLS} from './gather.js'
export const FIND={fry:{n:'프라이팬',t:'fry'},pot2:{n:'냄비',t:'pot'},blanket:{n:'담요',t:'blanket'},flash:{n:'손전등',t:'flash'},coat:{n:'우비',t:'coat'},radio:{n:'라디오',t:'radio'},knife2:{n:'부엌칼',t:'knife'},
 can:{n:'통조림',i:['can',1]},biscuit:{n:'비스킷',i:['biscuit',2]},rice:{n:'쌀',i:['rice',2]},egg:{n:'달걀',i:['egg',3]},salt2:{n:'소금',i:['salt',2]},sugar:{n:'설탕',i:['f_cane',2]},coffee2:{n:'커피 원두',i:['f_coffee',2]},rope:{n:'밧줄',i:['vine',3]},book:{n:'요리책',book:1},matches:{n:'성냥',i:['match',2]},med:{n:'약 상자',i:['med',2]}}
const K0=['fry','pot2','can','rice','egg','salt2','sugar','coffee2','biscuit','knife2','matches','can','rice'],K1=['blanket','coat','flash','rope','book','med'],K2=['radio','book','flash','can','biscuit','matches','rope','coffee2']
let GR;const grain=()=>GR||=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#f2f2f2';g.fillRect(0,0,256,256);for(let i=0;i<26000;i++){const v=Math.random();g.fillStyle=`rgba(${v<.5?'60,55,45':'255,255,255'},${Math.random()*.07})`;g.fillRect(Math.random()*256,Math.random()*256,1,1)}for(let i=0;i<40;i++){g.fillStyle=`rgba(90,80,60,${Math.random()*.02})`;g.beginPath();g.arc(Math.random()*256,Math.random()*256,8+Math.random()*30,0,7);g.fill()}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t})()
// 색 있는 상자와 면을 한 덩어리로 모은다
class Bag{constructor(){this.P=[];this.N=[];this.U=[];this.K=[]}
 geo(g,col,x=0,y=0,z=0,ry=0){if(g.index)g=g.toNonIndexed();g.rotateY(ry);g.translate(x,y,z);const p=g.attributes.position,n=g.attributes.normal,c=new T.Color(col);for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],b=[n.getX(i),n.getY(i),n.getZ(i)];this.P.push(...a);this.N.push(...b);this.U.push(...(abs(b[1])>.6?[a[0]/2,a[2]/2]:abs(b[0])>abs(b[2])?[a[2]/2,a[1]/2]:[a[0]/2,a[1]/2]));this.K.push(c.r,c.g,c.b)}return this}
 box(u0,u1,v0,v1,y0,y1,col){return this.geo(new T.BoxGeometry(u1-u0,y1-y0,v1-v0),col,(u0+u1)/2,(y0+y1)/2,(v0+v1)/2)}
 quad(a,b,c,d,col){const A=new T.Vector3(...a),n=new T.Vector3(...b).sub(A).cross(new T.Vector3(...d).sub(A)).normalize(),k=new T.Color(col);for(const p of[a,b,c,a,c,d]){this.P.push(...p);this.N.push(n.x,n.y,n.z);this.U.push(p[0]/2,p[2]/2);this.K.push(k.r,k.g,k.b)}return this}
 mesh(m){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.N,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.U,2));g.setAttribute('color',new T.Float32BufferAttribute(this.K,3));const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o}}
let MT;const mats=()=>MT||={solid:new T.MeshStandardMaterial({map:grain(),vertexColors:true,roughness:.88,side:T.DoubleSide}),glass:new T.MeshStandardMaterial({color:0x9fc0cc,roughness:.05,metalness:.3,transparent:true,opacity:.28,depthWrite:false})}
const cyl=(r,h,n=14,r2=r)=>new T.CylinderGeometry(r2,r,h,n)
// 줍는 물건의 모형
function thing(k){const b=new Bag;if(k=='fry'){b.geo(cyl(.13,.035,20,.15),0x25282a,0,.02,0).geo(cyl(.125,.004,20),0x3c4042,0,.039,0).box(.14,.36,-.014,.014,.025,.045,0x1a1a1a)}
 else if(k=='pot2'){b.geo(cyl(.12,.15,20),0xa8adb0,0,.075,0).geo(cyl(.125,.015,20),0x8d9396,0,.157,0).geo(new T.SphereGeometry(.018,8,6),0x202020,0,.178,0).box(-.17,-.115,-.03,.03,.1,.115,0x202020).box(.115,.17,-.03,.03,.1,.115,0x202020)}
 else if(k=='blanket'){for(let i=0;i<4;i++)b.box(-.22+i*.004,.22-i*.004,-.16,.16,i*.045,i*.045+.042,i%2?0xb8543c:0xc9664a);b.box(-.221,.221,-.05,.03,.001,.182,0xe8dcc0)}
 else if(k=='flash'){b.geo(cyl(.02,.16,12).rotateZ(PI/2),0x2c3033,0,.025,0).geo(cyl(.03,.05,14,.022).rotateZ(PI/2),0xd8b030,.1,.028,0)}
 else if(k=='coat'){b.box(-.2,.2,-.14,.14,0,.07,0xe0b020).box(-.19,.0,-.13,.13,.07,.1,0xe8bc30)}
 else if(k=='radio'){b.box(-.15,.15,-.045,.045,0,.17,0x7a2c24).geo(cyl(.05,.01,18).rotateX(PI/2),0x1c1c1c,-.07,.08,.048).box(.01,.13,.045,.05,.1,.14,0xe8dcc0).geo(cyl(.004,.28,5),0xc0c4c6,.13,.3,0)}
 else if(k=='knife2'){b.box(-.02,.16,-.014,.014,.005,.012,0xc8ccd0).box(-.14,-.02,-.013,.013,.002,.022,0x3a2418)}
 else if(k=='can'){b.geo(cyl(.038,.1,16),0xc8402c,0,.05,0).geo(cyl(.039,.008,16),0xc0c4c6,0,.1,0).geo(cyl(.0385,.03,16),0xf0e4c8,0,.05,0)}
 else if(k=='biscuit'){b.box(-.1,.1,-.03,.03,0,.14,0xd8a040).box(-.101,.101,-.031,.031,.05,.1,0x7a3a1c)}
 else if(k=='rice'){b.geo(new T.SphereGeometry(.12,14,10).scale(1,1.15,.75),0xe8e0cc,0,.13,0).box(-.06,.06,.075,.095,.08,.18,0x4c8a4a).geo(cyl(.03,.05),0xd8ceb4,0,.28,0)}
 else if(k=='egg'){b.box(-.13,.13,-.07,.07,0,.035,0x9a9488);for(let i=0;i<6;i++)b.geo(new T.SphereGeometry(.026,10,8).scale(1,1.25,1),i%3?0xe8c8a0:0xf4ece0,-.085+(i%3)*.085,.05,i<3?-.032:.032)}
 else if(k=='salt2'||k=='sugar'||k=='coffee2'){b.geo(cyl(.045,.12,16),{salt2:0xf4f4f0,sugar:0xf0dcae,coffee2:0x4a2a18}[k],0,.06,0).geo(cyl(.047,.025,16),0x9a6a3c,0,.13,0)}
 else if(k=='rope'){for(let i=0;i<4;i++)b.geo(new T.TorusGeometry(.12-.008*(i%2),.016,6,24).rotateX(PI/2),0xc0a46c,0,.018+i*.027,0)}
 else if(k=='book'){b.box(-.09,.09,-.125,.125,0,.035,0x2f6a58).box(-.082,.093,-.118,.118,.006,.029,0xf0e8d4).box(-.05,.05,-.04,.04,.0352,.037,0xf0c860)}
 else if(k=='med'){b.box(-.12,.12,-.08,.08,0,.13,0xf4f4f2).box(-.05,.05,.08,.083,.05,.08,0xd03028).box(-.015,.015,.08,.083,.015,.115,0xd03028)}
 else b.box(-.05,.05,-.03,.03,0,.02,0xc8302c).box(-.04,.04,-.02,.02,.02,.022,0xf0d060)
 return b.mesh(mats().solid)}
// 집 한 채의 벽, 가구, 물건 자리를 정한다
function plan(t,s,seed){const[w0,d0,h0,rf]=SIZE[t],W=w0*s/2,D=d0*s/2,h=h0*s,H=n=>hash(seed,n),walls=[],col=[],b=new Bag,gl=new Bag,spots=[];const cream=[0xece4d4,0xdfe6e2,0xe8d8c0,0xd8dfe6][H(1)*4|0],wood=0x8a6541,dark=0x54402f
 // 벽 한 줄: a 방향 축(u 또는 v), 구멍 목록 [가운데, 너비 절반, 아래, 위]
 const wall=(ax,c,a0,a1,holes,color)=>{const put=(p,q,y0,y1)=>{if(q-p<.01||y1-y0<.01)return;const B=ax=='u'?[p,q,c-TH/2,c+TH/2,y0,y1]:[c-TH/2,c+TH/2,p,q,y0,y1];b.box(...B,color);return B};let x=a0;for(const[m,r,y0,y1]of holes.sort((p,q)=>p[0]-q[0])){const q=put(x,m-r,0,h);if(q)walls.push(q);const lo=put(m-r,m+r,0,y0);const up=put(m-r,m+r,y1,h);if(y0>0){walls.push(ax=='u'?[m-r,m+r,c-TH/2,c+TH/2,0,h]:[c-TH/2,c+TH/2,m-r,m+r,0,h]);const f=.05,F=(p,q,y,Y)=>ax=='u'?b.box(p,q,c-TH/2-.03,c+TH/2+.03,y,Y,0xf6f4ee):b.box(c-TH/2-.03,c+TH/2+.03,p,q,y,Y,0xf6f4ee);F(m-r,m+r,y0,y0+f);F(m-r,m+r,y1-f,y1);F(m-r,m-r+f,y0,y1);F(m+r-f,m+r,y0,y1);F(m-.02,m+.02,y0,y1);ax=='u'?gl.box(m-r,m+r,c-.008,c+.008,y0,y1,0xffffff):gl.box(c-.008,c+.008,m-r,m+r,y0,y1,0xffffff)}else if(up)walls.push(up);x=m+r}const q=put(x,a1,0,h);if(q)walls.push(q)}
 const win=(p,r=.75)=>[p,r,.95,2.1],shop=t==9,dx=shop?0:-W*.35,split=shop?null:W*.18
 const fr=[[dx,DW,0,DH]];for(let x=-W+1.6;x<W-1.2;x+=shop?3.4:2.9)if(abs(x-dx)>1.7&&(split==null||abs(x-split)>1))fr.push(win(x,shop?1.2:.75));wall('u',D-TH/2,-W,W,fr,cream)
 const bk=[];for(let x=-W+1.7;x<W-1.2;x+=3.3)if(split==null||abs(x-split)>1)bk.push(win(x));wall('u',-D+TH/2,-W,W,bk,cream);wall('v',-W+TH/2,-D+TH,D-TH,[win(-D*.3),win(D*.4)],cream);wall('v',W-TH/2,-D+TH,D-TH,[win(D*.35)],cream)
 // 바닥, 토대, 천장
 b.box(-W,W,-D,D,-4,-.06,0x8d877c);b.box(-W+TH,W-TH,-D+TH,D-TH,-.06,0,shop?0xb8b2a4:0x9a7450);if(!shop)for(let v=-D+.5;v<D;v+=.42)b.box(-W+TH,W-TH,v,v+.012,0,.002,0x6a4c34);b.geo(new T.BoxGeometry(W*2,.12,D*2),new T.Color(2.1,2.05,1.95),0,h+.06,0)
 // 가구: 상자마다 충돌도 넣는다
 const F=(u0,u1,v0,v1,y0,y1,c,hit=1)=>{b.box(u0,u1,v0,v1,y0,y1,c);if(hit&&y0<1.2)col.push([u0,u1,v0,v1,y0,y1])},S=(u,v,y,L)=>spots.push({u,v,y,L}),iL=-W+TH,iR=W-TH,iB=-D+TH,iF=D-TH
 const table=(u,v,c=wood)=>{b.box(u-.7,u+.7,v-.45,v+.45,.72,.76,c);for(const a of[-.62,.62])for(const e of[-.38,.38])b.box(u+a-.03,u+a+.03,v+e-.03,v+e+.03,0,.72,dark);col.push([u-.7,u+.7,v-.45,v+.45,0,.76]);for(const[a,e,r]of[[-.35,.72,0],[.35,.72,0],[-.35,-.72,PI],[.35,-.72,PI]]){b.geo(new T.BoxGeometry(.4,.04,.4),c,u+a,.45,v+e);b.geo(new T.BoxGeometry(.4,.5,.035),c,u+a,.72,v+e+(r?-.19:.19));for(const q of[-.17,.17])for(const z of[-.17,.17])b.geo(new T.BoxGeometry(.035,.45,.035),dark,u+a+q,.225,v+e+z)}}
 const shelf=(u,v,w,k,books)=>{F(u-w/2,u+w/2,v-.17,v+.17,0,.06,dark,0);for(const e of[-w/2,w/2-.03])b.box(u+e,u+e+.03,v-.17,v+.17,0,1.9,dark);b.box(u-w/2,u+w/2,v-.17,v-.15,0,1.9,wood);col.push([u-w/2,u+w/2,v-.17,v+.17,0,1.9]);for(let i=0;i<5;i++){const y=.06+i*.44;b.box(u-w/2,u+w/2,v-.17,v+.17,y-.03,y,wood);if(books&&i!=2&&i!=3&&i<4)for(let x=-w/2+.08;x<w/2-.1;x+=.055)if(hash(x*99|0,i+seed)>.25)b.box(u+x,u+x+.045,v-.12,v+.08,y,y+.2+.1*hash(x*77|0,i),[0x7a3c30,0x35566a,0x6a7040,0xc0a060,0x4a3a5a][hash(x*55|0,i*3)*5|0])}S(u-w/4,v,.94,k);S(u+w/4,v,1.38,k)}
 if(shop){F(W-4.4,W-3.8,-2.5,2.5,0,1.02,0x7a5a40);b.box(W-4.5,W-3.7,-2.6,2.6,1.02,1.06,0xd8d0c0);S(W-4.1,-1.4,1.07,K0);S(W-4.1,1.2,1.07,K2);for(const x of[-W*.55,-W*.1,W*.28])for(const z of[-D*.45,D*.2]){F(x-.35,x+.35,z-1.5,z+1.5,0,.14,0x6a6d6e);for(const y of[.55,.98,1.41])b.box(x-.35,x+.35,z-1.5,z+1.5,y-.03,y,0xb8bcbe);for(const e of[-1.5,1.47])b.box(x-.35,x+.35,z+e,z+e+.03,0,1.5,0x8a8e90);b.box(x-.01,x+.01,z-1.5,z+1.5,0,1.5,0xa0a4a6);col.push([x-.35,x+.35,z-1.5,z+1.5,0,1.5]);for(let i=0;i<26;i++){const y=[.14,.55,.98][i%3],q=-1.35+hash(i,seed+x|0)*2.7,c=[0xc8402c,0x3c7a9a,0xe0b040,0x5c9a4a,0xe8e0d0][hash(i*3,seed)*5|0];b.box(x+(i%2?.1:-.26),x+(i%2?.26:-.1),z+q-.06,z+q+.06,y,y+.16+.1*hash(i,2),c)}S(x+.2,z-.6,1.41,x<-W*.3?K0:K2);S(x-.2,z+.7,1.41,x>0?K1:K0)}}
 else{
  wall('v',split,iB,iF,[[D*.15,DW-.08,0,DH]],cream)
  // 부엌: 뒤쪽 벽을 따라
  F(iL,iL+3,iB,iB+.6,0,.88,0xc9c0ae);b.box(iL,iL+3.03,iB,iB+.64,.88,.92,0x4a4c4c);for(let i=0;i<5;i++)b.box(iL+.04+i*.6,iL+.57+i*.6,iB+.6,iB+.615,.1,.82,0xe4dcc8);b.box(iL+.5,iL+1,iB+.12,iB+.5,.9,.925,0xb8bcbe);b.geo(cyl(.012,.24,8),0xc8ccce,iL+.75,1.04,iB+.1);b.box(iL+1.55,iL+2.1,iB+.08,iB+.56,.92,.93,0x16181a);for(const[a,z]of[[1.69,.2],[1.96,.2],[1.69,.43],[1.96,.43]])b.geo(cyl(.08,.008,16),0x3a3c3e,iL+a,.934,iB+z)
  b.box(iL,iL+1.9,iB,iB+.33,1.5,2.1,0xd8cfba);F(iL+3.1,iL+3.75,iB,iB+.65,0,1.75,0xe8eaea);b.box(iL+3.1,iL+3.75,iB+.65,iB+.665,1.12,1.13,0x8a8e90);b.box(iL+3.16,iL+3.18,iB+.66,iB+.69,1.2,1.55,0x9a9ea0);S(iL+1.3,iB+.32,.925,K0);S(iL+1.83,iB+.32,.94,['fry','pot2','fry','pot2','egg']);S(iL+2.55,iB+.32,.925,K0);S(iL+.25,iB+.4,.925,K0)
  // 거실
  const tx=iL+1.9+(t==8?.8:0);table(tx,D*.28);S(tx-.3,D*.28+.1,.765,K0);S(tx+.35,D*.28-.1,.765,K2);b.geo(new T.BoxGeometry(2.1,.012,1.5),0x8a3c34,split-1.5,.007,D*.3);const sx=split-TH/2-.45;const sv=D*.62;F(split-2.3,split-.35,iF-.85,iF-.05,0,.42,0x4c6a6a);b.box(split-2.3,split-.35,iF-.25,iF-.05,.42,.85,0x45605f);for(const q of[split-2.3,split-.53])b.box(q,q+.18,iF-.85,iF-.05,.42,.6,0x45605f);S(split-1.3,iF-.5,.43,K2)
  // 침실
  const bx=iR-1.05,bz=iB+1.15;F(bx-.95,bx+.95,bz-1.05,bz+1.05,0,.32,dark);b.box(bx-.92,bx+.92,bz-1,bz+1.02,.32,.52,0xf2eee4);b.box(bx-.94,bx+.94,bz-.35,bz+1.04,.45,.56,[0x6a8aa0,0xa0605a,0x7a8a5a][H(4)*3|0]);for(const q of[-.45,.45])b.geo(new T.BoxGeometry(.62,.13,.4),0xfbf9f2,bx+q,.58,bz-.72);b.box(bx-.95,bx+.95,bz-1.09,bz-1.03,0,1,wood);F(bx-1.5,bx-1.02,iB,iB+.42,0,.5,wood);S(bx-1.26,iB+.22,.51,K2);S(bx+.3,bz+.5,.57,K1);F(iR-.55,iR,iF-1.7,iF-.1,0,2,0x9a7450);b.box(iR-.565,iR-.55,iF-.91,iF-.89,.05,1.95,dark);if(t==8){shelf(split+1.2,iF-.2,1.1,K1,1)}else shelf(split+.85,iF-.2,.9,K1,1);S(iR-.9,0,.01,K1)}
 // 현관: 열린 문짝, 문틀, 전등
 const dc=[0x3f6a78,0x7a4030,0x5a6a40][H(7)*3|0];b.geo(new T.BoxGeometry(DW*2-.08,DH-.05,.05),dc,dx-DW+.06-(DW-.04)*cos(1.75),DH/2-.02,D-TH-(DW-.04)*sin(1.75)*1,1.75);for(const q of[-DW-.07,DW])b.box(dx+q,dx+q+.07,D-TH-.02,D+.03,0,DH+.07,0xf6f4ee);b.box(dx-DW,dx+DW,D-TH-.02,D+.03,DH,DH+.07,0xf6f4ee)
 const lamps=shop?[[-W*.5,0],[0,0],[W*.5,0]]:[[split-(split+W)/2,0],[(split+W)/2,0]];for(const[u,v]of lamps){b.geo(cyl(.006,.35,5),0x303030,u,h-.17,v);b.geo(new T.SphereGeometry(.11,12,8),0xfff2d8,u,h-.42,v)}
 return {W,D,h,rf:rf*s,dx,walls,col,b,gl,spots,lamps,shop}}
export class Houses{
 constructor(w,scene,veg,gat,say){Object.assign(this,{w,scene,veg,gat,say});this.on=new Map;this.near=[];this.t=0}
 open(p){const t=p.t,a0=round(p.a*2)/2,seed=(round(p.x*3)*31+round(p.z*3)*17)%99991,q=plan(t,p.s,seed),b={...q,p,x:p.x,y:p.y,z:p.z,seed},w=this.w;
  // 문 앞 땅이 바닥과 더 가까운 쪽으로 문을 낸다
  const drop=(a,l)=>{b.a=a;const[x,z]=this.out(b,q.dx,q.D+l);return max(0,p.y-w.height(x,z))};b.a=drop(a0+PI,1.5)<drop(a0,1.5)?a0+PI:a0;b.st=max(1.3,drop(b.a,1.5)*1.9);b.drop=drop(b.a,b.st);b.a0=a0
  const g=q.b,o=.7,r=q.rf,C=new T.Color().setRGB(...p.c),{W,D,h}=q;if(!q.shop){const A=[-W-o,h-.02,D+o],B=[W+o,h-.02,D+o],E=[W+o,h-.02,-D-o],F=[-W-o,h-.02,-D-o],L=[-W*.55,h+r,0],R=[W*.55,h+r,0];g.quad(A,B,R,L,C);g.quad(E,F,L,R,C);g.quad(B,E,R,R,C);g.quad(F,A,L,L,C);g.quad(A,F,E,B,0xe8e2d4);g.box(-W-o,W+o,D+o-.03,D+o+.03,h-.16,h+.02,0xf2eee4);g.box(-W-o,W+o,-D-o-.03,-D-o+.03,h-.16,h+.02,0xf2eee4)}
  else{const H=12.5*p.s;g.box(-W,W,-D,D,h+.12,H,0xe9e3d6);for(let f=1;f<4;f++)for(let x=-W+2;x<W-1;x+=3)for(const s of[-1,1]){g.box(x-.75,x+.75,s*D-.04,s*D+.04,f*3.1*p.s+1,f*3.1*p.s+2.3,0x2c3b45);g.box(x-.8,x+.8,s*D-.1,s*D+.1,f*3.1*p.s+.92,f*3.1*p.s+1,0xf5f2ea)}g.box(-3,3,D,D+1.3,h-.1,h+.02,C)}
  const n=ceil(b.drop/.17);for(let i=0;i<n;i++){const z=D+(b.st)*(i/n);g.box(q.dx-.95,q.dx+.95,D-.02,z+b.st/n,-b.drop-.4,-i*b.drop/n-.01,0x9a948a)}
  const m=new T.Group;m.add(g.mesh(mats().solid));const gm=q.gl.mesh(mats().glass);gm.castShadow=false;gm.renderOrder=2;m.add(gm);b.m=m;m.rotation.y=b.a;this.scene.add(m);b.things=[]
  const used={};q.spots.forEach((s,i)=>{if(hash(seed+i*7,i*3+1)>.62)return;let k=s.L[hash(seed*3+i,i*5)*s.L.length|0];if(used[k])return;used[k]=1;const[x,z]=this.out(b,s.u,s.v),th={k,x,z,y:b.y+s.y,i,b};th.g={x:p.x+i,z:p.z};if(this.gat.out('h',th.g))return;th.m=thing(k);th.m.position.set(s.u,s.y+.004,s.v);th.m.rotation.y=hash(seed,i+40)*6.28;m.add(th.m);b.things.push(th)})
  p.open=1;this.on.set(p,b)}
 close(p){const b=this.on.get(p);this.scene.remove(b.m);b.m.traverse(o=>o.geometry?.dispose());p.open=0;this.on.delete(p)}
 update(dt,P,all){this.t-=dt;if(this.t<=0){this.t=.35;let ch=0;const L=(this.veg.nearP||[]).filter(p=>(p.t>6&&p.t<10)),low=P.mode!='fly'||P.y<60;for(const[p,b]of[...this.on]){
   // 지형이 더 자세히 들어오면 건물 목록이 새로 만들어진다. 같은 집이면 이어받고, 달라졌으면 다시 짓는다
   const q=this.veg.cell(floor(p.x/32),floor(p.z/32)).p.find(q=>q.x==p.x&&q.z==p.z&&q.t==p.t);if(!low||!q||hypot(p.x-P.x,p.z-P.z)>58||q!==p&&q.y!=p.y){this.close(p);ch=1}else if(q!==p){this.on.delete(p);q.open=1;b.p=q;this.on.set(q,b);ch=1}}
   L.sort((a,b)=>hypot(a.x-P.x,a.z-P.z)-hypot(b.x-P.x,b.z-P.z));for(const p of L)if(!this.on.has(p)&&low&&hypot(p.x-P.x,p.z-P.z)<42&&this.on.size<14){this.open(p);ch=1;if(!all)break}if(ch)this.veg.lp=null}
  this.near=[];for(const b of this.on.values()){b.m.position.set(b.x-origin.x,b.y,b.z-origin.z);const d=hypot(b.x-P.x,b.z-P.z);if(d<b.W+b.D+6)this.near.push(b)}
  this.cur=this.inside(P.x,P.z);if(this.cur){const b=this.cur,[u]=this.loc(b,P.x,P.z),l=b.lamps.reduce((a,c)=>abs(c[0]-u)<abs(a[0]-u)?c:a),[x,z]=this.out(b,...l);this.lamp=[x,b.y+b.h-.5,z]}}
 loc(b,x,z){const dx=x-b.x,dz=z-b.z,c=cos(b.a),s=sin(b.a);return [dx*c-dz*s,dx*s+dz*c]}
 out(b,u,v){const c=cos(b.a),s=sin(b.a);return [b.x+u*c+v*s,b.z-u*s+v*c]}
 floor(x,z){for(const b of this.near){const[u,v]=this.loc(b,x,z);if(abs(u)<b.W&&abs(v)<b.D)return b.y;if(abs(u-b.dx)<1&&v>0&&v<b.D+b.st)return b.y-b.drop*(v-b.D)/b.st}return -1e9}
 push(P){for(const b of this.near){let[u,v]=this.loc(b,P.x,P.z),hit=false;if(abs(u)>b.W+1||abs(v)>b.D+1)continue;const R=.27;for(let n=0;n<2;n++)for(const L of[b.walls,b.col])for(const q of L){if(q[4]>1.9||b.y+q[5]<P.y+.1)continue;const nu=min(q[1],max(q[0],u)),nv=min(q[3],max(q[2],v)),du=u-nu,dv=v-nv,d=hypot(du,dv);if(d>=R)continue;hit=true;if(d>1e-5){u=nu+du/d*R;v=nv+dv/d*R}else{const e=[u-q[0],q[1]-u,v-q[2],q[3]-v],m=min(...e),i=e.indexOf(m);if(i==0)u=q[0]-R;if(i==1)u=q[1]+R;if(i==2)v=q[2]-R;if(i==3)v=q[3]+R}}if(hit){const[x,z]=this.out(b,u,v);P.x=x;P.z=z}}}
 solid(x,y,z,w){for(const b of this.near){const[u,v]=this.loc(b,x,z),h=y-b.y;if(abs(u)>b.W+.2||abs(v)>b.D+.2)continue;if(h>b.h-.12&&h<b.h+(b.shop?9:.5))return true;for(const q of b.walls)if(u>q[0]-.12&&u<q[1]+.12&&v>q[2]-.12&&v<q[3]+.12&&h>q[4]-.1&&h<q[5]+.1)return true;if(!w)for(const q of b.col)if(q[5]>1.2&&u>q[0]-.06&&u<q[1]+.06&&v>q[2]-.06&&v<q[3]+.06&&h<q[5])return true}return false}
 inside(x,z){return this.near.find(b=>{const[u,v]=this.loc(b,x,z);return abs(u)<b.W&&abs(v)<b.D})}
 // 손이 닿는 물건
 reach(P){const b=this.inside(P.x,P.z);if(!b)return null;let r=null,rd=1.5;for(const t of b.things){const d=hypot(t.x-P.x,t.z-P.z)-.2*max(0,cos(Math.atan2(t.x-P.x,t.z-P.z)-P.yaw));if(d<rd&&this.gat.clear(P,t.x,t.y-.1,t.z,.4)){rd=d;r=t}}return r}
 bed(P){const b=this.inside(P.x,P.z);if(!b||b.shop)return false;const[u,v]=this.loc(b,P.x,P.z);return hypot(u-(b.W-TH-1.05),v-(-b.D+TH+1.15))<2.5}
 take(t){const g=this.gat,f=FIND[t.k];let msg;if(f.t){if(g.tools.includes(f.t))return;g.tools.push(f.t);g.save();msg=`${f.n} 획득. ${TOOLS[f.t].d}`}else if(f.book){if(!g.cook.study())return this.say('이미 다 아는 요리책입니다',1600)}else{const m=g.put(...f.i);if(!m)return this.say('가방이 가득 찼습니다. Q로 열어 비워 주세요');msg=`${f.n} ${m} 획득`}g.quest?.hit('home');g.take('h',t.g);t.m.parent?.remove(t.m);t.b.things.splice(t.b.things.indexOf(t),1);this.snd?.('s');if(msg)this.say(msg,f.t?4200:2000)}
}
