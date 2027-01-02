// 어항: 산 채로 잡은 물고기를 키운다. 먹이, 성장, 번식은 사육장(pets.js)과 같은 규칙을 쓴다
import * as T from './three.min.js'
import {origin,hash} from './world.js'
import {WILD} from './species.js'
import {BUILD} from './props.js'
import {HOMES,ICON} from './gather.js'
import {make} from './fauna.js'
import {guard,loot} from './catch.js'
import {Pets} from './pets.js'
const {sin,cos,min,hypot}=Math
const W=.9,D=.42,Y0=.52,Y1=1.34,SAND=Y0+.07,AN=[-.5,-.1]      // 안쪽 반너비, 반깊이, 바닥과 수면 높이, 말미잘 자리
HOMES.tank={n:'어항',pk:1,d:'산 채로 잡은 물고기를 여덟 마리까지 키웁니다. 통나무집 안에도 놓을 수 있고, 물고기를 넣은 채로 들고 다닐 수 있습니다.',c:{log:2,stone:6,vine:2},r:1.15,sl:.45}
ICON.tank=`<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#2f7ea5" d="M5 15h38v22H5z"/><path fill="#d8c08a" d="M5 32h38v5H5z"/><path fill="#f08a2c" d="M14 23c5-7 13-7 17 0-4 7-12 7-17 0z"/><path fill="#f08a2c" d="m30 23 7-5v10z"/><path fill="#fff" d="M21 18.4h3v9.2h-3z"/><path stroke="#8a6541" stroke-width="3" fill="none" d="M5 10v32M43 10v32M4 38h40"/><path stroke="#cfe6ee" stroke-width="2" d="M5 13h38"/></svg>`
// 작은 물고기만 산다. 곰치처럼 길거나 멸종위기종, 보호종은 넣을 수 없다
const NO=['garden','moray']
export const fits=k=>{const a=WILD[k];return !!a&&a.form=='fish'&&a.p.L<=.5&&!NO.includes(k)&&!guard(k)}
const LOW=['stonefish','goatfish','trigger'],SLOW=['lionfish','stonefish','boxfish','puffer'],HOST=['clown','clownorange']
BUILD.tank=()=>{const g=new T.Group,S=(c,r)=>new T.MeshStandardMaterial({color:c,roughness:r}),add=(q,m,x=0,y=0,z=0)=>{const o=new T.Mesh(q,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o},wd=BUILD.fence().children[0].material,w=W+.03,d=D+.03
 const pole=(a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),o=add(new T.CylinderGeometry(r*.92,r,A.distanceTo(B),9),wd);o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize())}
 for(const x of[-w,w])for(const z of[-d,d])pole([x,-.4,z],[x,Y1+.09,z],.034);for(const y of[Y0-.03,Y1+.07]){for(const z of[-d,d])pole([-w-.06,y,z],[w+.06,y,z],.03);for(const x of[-w,w])pole([x,y,-d-.06],[x,y,d+.06],.03)}for(const z of[-d,d])pole([-w,.14,z],[w,.14,z],.022)
 add(new T.BoxGeometry(W*2,.05,D*2),wd,0,Y0)
 // 모래 바닥: 잔물결 진 면
 {const q=new T.PlaneGeometry(W*2,D*2,40,18).rotateX(-Math.PI/2),p=q.attributes.position,c=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=.014*sin(x*9+2*sin(z*5))+.012*sin(z*17+x*4),n=.86+.14*hash(i,3);p.setY(i,h);c.push(.55*n,.46*n,.32*n)}q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.computeVertexNormals();add(q,new T.MeshStandardMaterial({vertexColors:true,roughness:1}),0,SAND)}
 // 돌, 말미잘, 조개, 물풀
 const rock=S(0x6f6a60,.95);for(const[x,z,r]of[[.42,-.18,.15],[.6,-.05,.1],[.26,-.26,.09],[-.72,-.24,.08],[.05,.2,.045],[-.2,.26,.035]]){const q=new T.SphereGeometry(r,26,18),p=q.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),e=p.getZ(i),f=1+.16*sin(a*31+x*9)*cos(e*27)+.09*sin(b*44+a*20);p.setXYZ(i,a*f,b*f*.8,e*f)}q.computeVertexNormals();add(q,rock,x,SAND+r*.35,z)}
 for(const[k,s,x,z,a]of[['anemone',.62,AN[0],AN[1],0],['bluestar',.55,.3,.16,.6],['cowrie',.7,-.06,.02,2]]){const m=make(k);m.scale.setScalar(m.userData.scale*s);m.position.set(x,SAND,z);m.rotation.y=a;g.add(m)}
 {const P=[],N=[],C=[],I=[];for(let i=0;i<46;i++){const x=(i%3?.66:.12)+.3*(hash(i,1)-.5),z=-.3+.16*hash(i,2),h=.2+.34*hash(i,4),a=hash(i,5)*6.28,u=.011,L=.1*(hash(i,6)-.5),o=P.length/3;for(let j=0;j<=5;j++){const t=j/5,q=u*(1-t*t*.9),l=L*t*t;for(const s of[-1,1]){P.push(Math.max(-W+.02,min(W-.02,x+cos(a)*s*q+l)),SAND+h*t,z+sin(a)*s*q);N.push(0,.5,.85);C.push(.16+.18*t,.4+.24*t,.12+.05*t)}if(j)I.push(o+j*2-2,o+j*2-1,o+j*2,o+j*2-1,o+j*2+1,o+j*2)}}const q=new T.BufferGeometry;for(const[n,v]of[['position',P],['normal',N],['color',C]])q.setAttribute(n,new T.Float32BufferAttribute(v,3));q.setIndex(I);add(q,new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide}))}
 // 물과 유리
 const wa=new T.MeshStandardMaterial({color:0x6fc3d2,roughness:.1,transparent:true,opacity:.2,depthWrite:false}),su=new T.MeshStandardMaterial({color:0xbfe8ee,roughness:.04,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide});const v=add(new T.BoxGeometry(W*2,Y1-Y0-.02,D*2),wa,0,(Y0+Y1)/2);v.castShadow=false;const f=add(new T.PlaneGeometry(W*2,D*2).rotateX(-Math.PI/2),su,0,Y1-.02);f.castShadow=false;v.renderOrder=2;f.renderOrder=3
 return g}
export class Tank extends Pets{
 constructor(w,scene,gat,say){super(w,scene,gat,say,{box:'tank',slot:'nc-fish',cap:8,carry:6,hunger:60,grow:48,brood1:60,ok:fits,T:{t:'어항 돌보기',b:'어항',o:'물고기',w:'물통에 담은 산 물고기',p:'어항에 넣기',e:'비어 있습니다. 산 채로 잡은 물고기를 넣어 주세요.',n:'낚싯대로 잡은 물고기가 올라올 때 R을 한 번 더 누르면 산 채로 담습니다. 바닷속에서는 잠자리채를 들고 물고기에게 다가가 R을 누르세요.',f:'곤충, 조개, 게와 새우, 쌀 중 하나가 필요합니다'}})}
 fits(k){return fits(k)}
 // 산 채로 담는다. o: 바닷속에서 만난 물고기, g: 자란 정도
 keep(k,g=1,o){const n=WILD[k].n;if(this.carried.length>=this.carry){this.say(`산 물고기는 ${this.carry}마리까지 들고 다닐 수 있습니다. 어항을 지어 넣어 주세요`,2800);return}if(o)this.gat.wild.kill(o);const p={id:this.id++,k,x:'',n:'',g:g>.9?1:g,f:.7,c:null};this.list.push(p);this.save();this.say(`${n}: 산 채로 물통에 담았습니다${this.gat.builds.some(b=>b.k=='tank')?'':'. 어항을 지으면 키울 수 있습니다'}`,2800);return p}
 food(){const I=this.gat.items;return ['insect','shell','crab','rice'].find(k=>I[k])||null}
 feed(p){const r=super.feed(p);if(r)p.up=1;return r}
 pair(L,k){return L.filter(p=>p.k==k&&p.g>=1&&p.f>.3).length>1}
 born(k){return `${WILD[k].n} 알이 깨어나 새끼가 생겼습니다`}
 free(p){this.list.splice(this.list.indexOf(p),1);this.save();this.say(`${WILD[p.k].n}: 바다로 돌려보냈습니다`,1800)}
 // 음식 재료로 쓴다
 dish(p){const t=loot({k:p.k,a:WILD[p.k]}),L=[];for(const[k,n]of Object.entries(t?.get||{})){const m=this.gat.put(k,n);if(m)L.push([k,m])}if(!L.length){this.say('가방이 가득 찼습니다',1600);return}this.list.splice(this.list.indexOf(p),1);this.save();this.gat.got(L)}
 save(){const u=this.list.map(p=>p.up);for(const p of this.list)delete p.up;super.save();this.list.forEach((p,i)=>{if(u[i])p.up=u[i]})}
 // 어항 안을 헤엄치는 모습: 느린 곡선을 따라가고 가는 쪽을 바라본다
 pose(m,p,i,b,t,dt){const a=WILD[p.k],L=a.p.L,s=min(1,.27/L)*(.45+.55*p.g),len=L*s,h=hash(p.id,3),e=hash(p.id,7),low=LOW.includes(p.k),still=p.k=='stonefish',host=HOST.includes(p.k),v=(SLOW.includes(p.k)?.5:1)*(.8+.4*e),X=host?.17:W-.1-len*.5,Z=host?.12:D-.08-len*.4,cx=host?AN[0]:0,cz=host?AN[1]+.08:0,A=t*(host?.9:.34)*v+h*40,B=t*(host?1.3:.53)*v+e*40
  let x=cx+X*sin(A),z=cz+Math.max(.03,Z)*sin(B),yw=Math.atan2(X*cos(A)*(host?.9:.34),Math.max(.03,Z)*cos(B)*(host?1.3:.53)),y=low?SAND+.05+a.p.h*.25*len:host?SAND+.2+.05*sin(t*.7+h*9):SAND+.16+(Y1-SAND-.32)*((i*.37+h*.3)%1)+.04*sin(t*.5+h*20)
  if(still){x=.1+.5*(h-.5);z=.12;yw=h*6;y=SAND+.03+a.p.h*.25*len}
  if(p.up>0){p.up-=dt/5;y+=(Y1-.07-y)*Math.min(1,Math.sin(Math.max(0,p.up)*Math.PI)*1.6)}
  const c=cos(b.a),q=sin(b.a);m.scale.setScalar(m.userData.scale*s);m.position.set(b.x+x*c+z*q-origin.x,b.y+y,b.z-x*q+z*c-origin.z);m.rotation.set(0,b.a+yw,0,'YXZ')}
}
