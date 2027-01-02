// 큰 낚싯배: 모형, 갑판 위 걷기, 운전 자리. 배의 좌표는 +v가 뱃머리, 갑판 높이는 물 위 DK
import * as T from './three.min.js'
import {origin} from './world.js'
const {sin,cos,max,min,abs,hypot,sqrt,PI}=Math
export const DK=.95,BOW=5.3,STERN=-4.7,HELM=[0,1.35]
// 반너비와 뱃전 높이
const hw=v=>v>.6?1.72*sqrt(max(0,1-((v-.6)/(BOW-.6))**2)):1.72-.12*((.6-v)/5.3)**2,gun=v=>DK+.6+.55*max(0,(v-.5)/4.8)**2+.06*max(0,-v/4.7)
// 조타실과 갑판 위 물건 [u0,u1,v0,v1,아래,위], 높이는 갑판 기준
const BX=[[-.98,.98,2.02,2.42,0,1.08],[-1.0,-.9,.72,2.42,0,1.0],[.9,1.0,.72,2.42,0,1.0],[-1.5,-.72,-1.15,-.45,0,.62],[-1.08,1.08,.5,2.6,2.3,2.42],[-.1,.1,2.75,2.95,0,3]]
const S=(c,r=.8,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m})
function planks(a,n){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');for(let i=0;i<n;i++){const y=i*512/n,k=.86+.2*Math.random();g.fillStyle=`rgb(${a.map(v=>v*k|0)})`;g.fillRect(0,y,512,512/n+1);for(let j=0;j<90;j++){g.fillStyle=`rgba(${Math.random()<.5?'30,18,8':'255,235,205'},${.03+Math.random()*.07})`;g.fillRect(Math.random()*512,y+Math.random()*512/n,40+Math.random()*180,1)}g.fillStyle='rgba(18,10,5,.6)';g.fillRect(0,y,512,2);const q=Math.random()*512;g.fillRect(q,y,2,512/n)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function model(){const g=new T.Group,wd=new T.MeshStandardMaterial({map:planks([150,106,68],8),roughness:.78}),dk=new T.MeshStandardMaterial({map:planks([176,142,102],10),roughness:.85}),hl=new T.MeshStandardMaterial({map:planks([226,220,204],9),roughness:.6,side:T.DoubleSide}),rd=S(0x8e2f22,.6),gr=S(0x1f5a52,.55),dr=S(0x4a3220,.8),rp=S(0xc8b184,.95),ir=S(0x3a3f42,.5,.6)
 const add=(o,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const e=new T.Mesh(o,m);e.position.set(x,y,z);e.rotation.set(rx,ry,rz);e.castShadow=e.receiveShadow=true;g.add(e);return e},bx=(q,m,y=DK)=>add(new T.BoxGeometry(q[1]-q[0],q[5]-q[4],q[3]-q[2]),m,(q[0]+q[1])/2,y+(q[4]+q[5])/2,(q[2]+q[3])/2)
 // 선체: 앞뒤 단면을 이어 붙인다
 const N=34,M=12,pos=[],uv=[],ix=[],ix2=[],K=v=>-.75+.35*max(0,(v-2)/3.3)**2;for(let i=0;i<=N;i++){const v=STERN+(BOW-STERN)*i/N;for(let j=0;j<=M;j++){const t=j/M,y=K(v)+(gun(v)-K(v))*t,fl=1+.1*max(0,t-.5)*max(0,v/5);pos.push(hw(v)*min(1,Math.pow(t,.42)*1.0)*fl,y,v+.35*max(0,v-4)*t);uv.push(v/3.2,y/1.15)}}
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;(j<5?ix2:ix).push(a,b,a+1,b,b+1,a+1)}
 for(const[I,m]of[[ix,hl],[ix2,new T.MeshStandardMaterial({color:0x7e2c20,roughness:.7,side:T.DoubleSide})]])for(const s of[1,-1]){const e=new T.BufferGeometry;e.setAttribute('position',new T.Float32BufferAttribute(pos.map((p,i)=>i%3?p:p*s),3));e.setAttribute('uv',new T.Float32BufferAttribute(uv,2));e.setIndex(s>0?I:I.map((_,i)=>I[i-i%3+2-i%3]));e.computeVertexNormals();add(e,m)}
 // 뱃고물 판: 가운데는 사다리 자리로 낮다
 {const h=new T.Shape,w=hw(STERN);h.moveTo(0,-.75);for(let j=1;j<=M;j++){const t=j/M;h.lineTo(w*Math.pow(t,.42),-.75+(gun(STERN)+.75)*t)}h.lineTo(.5,gun(STERN));h.lineTo(.5,DK);h.lineTo(-.5,DK);h.lineTo(-.5,gun(STERN));for(let j=M;j>0;j--){const t=j/M;h.lineTo(-w*Math.pow(t,.42),-.75+(gun(STERN)+.75)*t)}const e=new T.ExtrudeGeometry(h,{depth:.07,bevelEnabled:false});const u=e.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/3.2,u.getY(i)/1.15);add(e,hl,0,0,STERN-.03)}
 {const h=new T.Shape;h.moveTo(-hw(STERN),STERN);const V=[];for(let i=0;i<=40;i++)V.push(STERN+(BOW-.12-STERN)*i/40);for(const v of V)h.lineTo(hw(v)-.01,v);for(const v of V.reverse())h.lineTo(-hw(v)+.01,v);const e=new T.ShapeGeometry(h);const u=e.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i)/3,u.getX(i)/1.5);const o=add(e,dk,0,DK,0,PI/2);o.material.side=T.DoubleSide}
 for(const s of[1,-1]){const c=[],b=[];for(let i=0;i<=30;i++){const v=STERN+(BOW-STERN)*i/30,z=v+.35*max(0,v-4);c.push(new T.Vector3(s*hw(v)*(1+.05*max(0,v/5)),gun(v)+.02,z));b.push(new T.Vector3(s*(hw(v)+.015),gun(v)-.34,z))}add(new T.TubeGeometry(new T.CatmullRomCurve3(c),60,.055,6),wd);add(new T.TubeGeometry(new T.CatmullRomCurve3(b),60,.035,5),gr);for(let v=-4;v<4;v+=1)add(new T.BoxGeometry(.05,.56,.09),dr,s*(hw(v)-.045),DK+.28,v)}
 for(const s of[-.5,.5])add(new T.BoxGeometry(.09,.72,.1),wd,s,DK+.34,STERN);for(let i=0;i<5;i++)add(new T.CylinderGeometry(.025,.025,.7,7),wd,0,DK-.25-i*.32,STERN-.14,0,0,PI/2);for(const s of[-.34,.34])add(new T.BoxGeometry(.05,1.8,.05),wd,s,DK-.75,STERN-.12)
 // 조타실
 for(const q of BX.slice(0,3))bx(q,wd);bx(BX[3],gr);add(new T.BoxGeometry(.84,.06,.76),wd,-1.11,DK+.65,-.8);bx(BX[4],rd);add(new T.BoxGeometry(2.3,.05,2.26),wd,0,DK+2.28,1.55);for(const x of[-.95,.95])for(const z of[.77,2.37])add(new T.BoxGeometry(.09,2.3,.09),wd,x,DK+1.15,z);add(new T.BoxGeometry(.06,1.2,.06),wd,0,DK+1.68,2.38);for(const y of[1.1,2.2])add(new T.BoxGeometry(1.9,.08,.08),wd,0,DK+y,2.37);const gl=add(new T.PlaneGeometry(1.84,1.06),new T.MeshStandardMaterial({color:0xbfe0e6,transparent:true,opacity:.16,roughness:.05,metalness:.3,side:T.DoubleSide}),0,DK+1.65,2.38);gl.castShadow=false
 const wh=new T.Group;wh.position.set(0,DK+1.12,1.9);wh.rotation.x=-.25;const w=(o,m,z=0)=>{const e=new T.Mesh(o,m);e.rotation.z=z;e.castShadow=true;wh.add(e)};w(new T.TorusGeometry(.3,.025,8,28),wd);for(let i=0;i<4;i++)w(new T.CylinderGeometry(.015,.015,.82,6),wd,i*PI/4);w(new T.SphereGeometry(.05,10,8),S(0xb08a3c,.35,.7));g.add(wh);g.userData.wheel=wh
 // 돛대와 돛, 접은 돛
 const mz=2.85;add(new T.CylinderGeometry(.05,.085,7,9),wd,0,DK+3.5,mz);add(new T.CylinderGeometry(.045,.045,4.6,7),wd,0,DK+2.85,mz-2.25,PI/2);{const Y=DK+2.95,e=new T.PlaneGeometry(1,1,14,14),p=e.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)+.5,b=p.getY(i)+.5,l=(1-b)*4.35*a;p.setXYZ(i,.5*sin(a*PI*.9)*sin(min(1,b*1.25+.1)*PI)*(1-b*.5),Y+b*3.9,mz-.07-l)}e.computeVertexNormals();const c=document.createElement('canvas');c.width=c.height=256;const k=c.getContext('2d');k.fillStyle='#e6dcc4';k.fillRect(0,0,256,256);for(let i=0;i<8;i++){k.fillStyle=i%2?'rgba(120,96,60,.10)':'rgba(255,255,255,.08)';k.fillRect(i*32,0,32,256);k.fillStyle='rgba(80,60,36,.35)';k.fillRect(i*32,0,1,256)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const o=add(e,new T.MeshStandardMaterial({map:t,roughness:.95,side:T.DoubleSide}));g.userData.sail=o;const f=add(new T.CapsuleGeometry(.13,4,6,10),S(0xd8cdb2,.95),0,DK+3.02,mz-2.45,PI/2);g.userData.furl=f}
 {const ln=[];for(const q of[[0,DK+6.9,mz,0,gun(5)+.05,BOW+.3],[0,DK+6.9,mz,1.6,gun(1),.9],[0,DK+6.9,mz,-1.6,gun(1),.9]])ln.push(...q);const e=new T.BufferGeometry;e.setAttribute('position',new T.Float32BufferAttribute(ln,3));g.add(new T.LineSegments(e,new T.LineBasicMaterial({color:0x3a2e20})))}
 // 밧줄, 통, 구명환, 등불, 닻, 낚싯대 꽂이
 for(let i=0;i<4;i++)add(new T.TorusGeometry(.26-i*.03,.03,7,26),rp,.95,DK+.04+i*.05,3.1-.02*i,PI/2);{const b=add(new T.CylinderGeometry(.24,.22,.5,16),S(0x3a6a86,.6),1.25,DK+.25,-3.9);b.material.side=T.DoubleSide;for(let i=0;i<7;i++)add(new T.SphereGeometry(.07,10,8),S(i%2?0xd8442e:0xf0a030,.5),1.25+.12*cos(i*.9),DK+.5,-3.9+.12*sin(i*.9))}
 {const r=add(new T.TorusGeometry(.27,.07,10,26),S(0xe8642c,.6),1.07,DK+.62,1.5,0,PI/2);r.castShadow=false}for(const s of[-1,1])for(const v of[-2.2,-3.3])add(new T.CylinderGeometry(.04,.035,.42,8,1,true),ir,s*(hw(v)-.12),DK+.66,v,0,0,-s*.25);{const l=add(new T.CylinderGeometry(.07,.08,.2,10),new T.MeshStandardMaterial({color:0xffe2a0,emissive:0xffb050,emissiveIntensity:.2}),.8,DK+2.14,.58);g.userData.lamp=l;add(new T.ConeGeometry(.11,.08,10),ir,.8,DK+2.27,.58)}
 add(new T.CylinderGeometry(.03,.03,.7,7),ir,-.62,gun(4)-.1,4.1,0,0,.5);add(new T.TorusGeometry(.2,.03,6,14,PI),ir,-.78,gun(4)-.42,4.1,0,PI/2,0);return g}
export class Ship{
 constructor(w,scene){this.w=w;this.m=model();this.m.visible=false;scene.add(this.m);this.a=this.x=this.z=this.y=0;this.pt=this.rl=0;this.r=13;this.W=[];this.s=0;let d=null;try{d=JSON.parse(localStorage.getItem('nc-boat'))}catch{}if(d&&isFinite(d.x+d.z+d.a))Object.assign(this,d,{s:1})}
 // s: 0 아직 안 꺼냄, 1 닻을 내리고 서 있음, 2 몰고 있음
 save(){try{localStorage.setItem('nc-boat',JSON.stringify({x:this.x,z:this.z,a:this.a}))}catch{}}
 loc(x,z){const dx=x-this.x,dz=z-this.z,c=cos(this.a),s=sin(this.a);return [dx*c-dz*s,dx*s+dz*c]}
 out(u,v){const c=cos(this.a),s=sin(this.a);return [this.x+u*c+v*s,this.z-u*s+v*c]}
 deck(u,v){return this.y+DK-v*sin(this.pt)+u*sin(this.rl)}
 hull(u,v,e=0){return v>STERN-e&&v<BOW+e&&abs(u)<hw(min(BOW-.01,max(STERN,v)))+e}
 // 갑판 위에 있는지
 on(P){if(!this.s||P.mode=='boat')return false;const[u,v]=this.loc(P.x,P.z);return this.hull(u,v)&&P.y>this.y+DK-.5&&P.y<this.y+DK+2.2}
 helm(P){const[u,v]=this.loc(P.x,P.z);return this.on(P)&&hypot(u-HELM[0],v-HELM[1])<.95}
 near(P,d){return this.s==1&&hypot(this.x-P.x,this.z-P.z)<d}
 // spaces.js가 부르는 것들
 fl(u,v){return this.s&&this.hull(u,v)&&(this.py??-9)>this.y+DK-.55?this.deck(u,v):-1e9}
 in(){return false}
 rm(u,v,r){const q=BX[4];return u>q[0]-r&&u<q[1]+r&&v>q[2]-r&&v<q[3]+r&&(this.py??0)<this.y+DK+1?q[4]:1e9}
 so(u,h,v){h-=DK;for(const q of BX)if(u>q[0]-.1&&u<q[1]+.1&&v>q[2]-.1&&v<q[3]+.1&&h>q[4]-.1&&h<q[5]+.1)return true;return h<.5&&h>-1.7&&this.hull(u,v,.1)}
 push(P,h){this.py=P.y;if(this.s!=1)return;let[u,v]=this.loc(P.x,P.z),hit=0;const k=P.y-this.y-DK;
  if(k>-.5){if(k>.56||!this.hull(u,v,.05)){}else{const w=hw(v)-.34;if(v>-4.25||abs(u)>.5){if(v<STERN+.34){v=STERN+.34;hit=1}if(abs(u)>w){if(w>.1){u=Math.sign(u)*w;hit=1}else{v-=.05;u*=.9;hit=1}}}
    for(const q of BX){if(q[4]>=h||k>q[5])continue;const a=min(q[1],max(q[0],u)),b=min(q[3],max(q[2],v)),du=u-a,dv=v-b,d=hypot(du,dv),R=.26;if(d>=R)continue;hit=1;if(d>1e-5){u=a+du/d*R;v=b+dv/d*R}else{const e=[u-q[0],q[1]-u,v-q[2],q[3]-v],i=e.indexOf(min(...e));if(i==0)u=q[0]-R;if(i==1)u=q[1]+R;if(i==2)v=q[2]-R;if(i==3)v=q[3]+R}}}}
  else if(P.y>this.y-2.6&&this.hull(u,v,.3)){const w=hw(min(BOW-.01,max(STERN,v)))+.3,e=[w-abs(u),v-STERN+.3,BOW+.3-v],i=e.indexOf(min(...e));if(i==0)u=(Math.sign(u)||1)*w;else v=i==1?STERN-.3:BOW+.3;hit=1}
  if(hit)[P.x,P.z]=this.out(u,v)}
 update(t,P,sp,lean){const m=this.m;if(!this.s||hypot(this.x-P.x,this.z-P.z)>2600){m.visible=false;return}m.visible=true;const q=this.s==2,k=q?1:.45;this.y=sin(t*1.15)*.05*k;this.pt=sin(t*.9)*.02*k-(q?min(1,max(0,sp/60))*.05:0);this.rl=sin(t*.75)*.022*k-(q?lean*.06:0);m.position.set(this.x-origin.x,this.y,this.z-origin.z);m.rotation.set(this.pt,this.a,this.rl,'YXZ');const s=q&&abs(sp)>.6;m.userData.sail.visible=s;m.userData.furl.visible=!s}
}
