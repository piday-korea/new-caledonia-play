// 채집과 제작: 돌, 나뭇가지, 통나무, 덩굴, 먹을거리를 모으고 도구를 만든다.
import * as T from './three.min.js'
import {origin,hash} from './world.js'
import {BUILD} from './props.js'
import {PLANTS} from './species.js'
export const ITEMS={stone:{n:'돌'},stick:{n:'나뭇가지'},log:{n:'통나무'},vine:{n:'덩굴'},coco:{n:'코코넛',eat:.5},fish:{n:'물고기',eat:.5},cooked:{n:'구운 물고기',eat:1}}
export const TOOLS={axe:{n:'돌도끼',d:'나무를 베어 통나무를 얻습니다.',c:{stick:2,stone:2,vine:1}},spear:{n:'창',d:'바닷속 물고기를 잡습니다.',c:{log:1,stone:1,vine:1}},pick:{n:'돌곡괭이',d:'큰 바위를 깨서 돌을 많이 얻습니다.',c:{stick:2,stone:3,vine:1}},knife:{n:'돌칼',d:'덩굴을 한 번에 세 개씩 얻습니다.',c:{stick:1,stone:1}},pole:{n:'채집 장대',d:'나무에 오르지 않고 코코넛을 땁니다.',c:{log:1,vine:2}},boat:{n:'배',d:'바다를 건너 다른 섬으로 갈 수 있습니다. 한 번 만들면 계속 가지고 있습니다.',c:{log:6,vine:4}}}
for(const k in PLANTS){const e=PLANTS[k].eat;if(e)ITEMS['f_'+k]={n:e[0],eat:e[1]}}
// 지을 수 있는 것. r: 필요한 빈터 반지름, sl: 허용 경사
export const HOMES={fire:{n:'모닥불',d:'가까이 있으면 체력이 빨리 차고, 물고기를 구울 수 있습니다.',c:{stick:4,stone:5},r:.8,sl:.5},tent:{n:'움막',d:'잠을 자고 아침을 맞을 수 있습니다.',c:{stick:6,vine:4},r:2,sl:.4},hut:{n:'통나무집',d:'안으로 들어가 잠을 잘 수 있는 튼튼한 집입니다.',c:{log:10,stick:6,vine:6},r:3.6,sl:.22},fence:{n:'울타리',d:'이어 붙여 마당을 만듭니다.',c:{stick:3,log:1},r:.3,sl:.6}}
export const CAP=60
const store=(k,d)=>{try{return JSON.parse(localStorage.getItem('nc-'+k))??d}catch{return d}},keep=(k,v)=>{try{localStorage.setItem('nc-'+k,JSON.stringify(v))}catch{}}
const MIN=60000,LIFE={s:10*MIN,k:10*MIN,r:20*MIN,t:20*MIN,b:5*MIN,c:10*MIN,f:10*MIN,x:20*MIN}   // 다시 생기는 시간
const S=14
function rockGeo(seed,d,flat){const g=new T.IcosahedronGeometry(1,d),p=g.attributes.position,k=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.2*Math.sin(x*3+seed)*Math.cos(z*2.6+seed*2)+.13*Math.sin(y*5+x*4+seed)+.05*Math.sin(x*13+z*11);p.setXYZ(i,x*f,y*f*flat,z*f*.85);const v=.72+.28*Math.sin(x*9+seed)*Math.sin(z*8)+.12*y;k.push(v,v*.98,v*.93)}g.setAttribute('color',new T.Float32BufferAttribute(k,3));g.computeVertexNormals();return g}
function part(g,geo,c,x=0,y=0,z=0,rx=0,rz=0,rough=.9){const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:rough,flatShading:!!geo.userData.flat}));m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.castShadow=true;g.add(m);return m}
function toolMesh(k){const g=new T.Group,W=0x80603f,R=0x6f716c,V=0x9a8a4c,cyl=(r,l)=>new T.CylinderGeometry(r*.85,r,l,8),chip=(x,y,z)=>{const q=new T.OctahedronGeometry(1,1);q.scale(x,y,z);q.userData.flat=true;return q}
 if(k=='axe'){part(g,cyl(.019,.66),W,0,.16);part(g,chip(.032,.075,.13),R,0,.42,.06);part(g,cyl(.03,.07),V,0,.42)}
 if(k=='pick'){part(g,cyl(.02,.74),W,0,.18);part(g,chip(.03,.042,.25),R,0,.49);part(g,cyl(.032,.07),V,0,.49)}
 if(k=='spear'){part(g,cyl(.018,1.9),W,0,.25);part(g,chip(.012,.15,.042),R,0,1.3);part(g,cyl(.024,.1),V,0,1.17)}
 if(k=='knife'){part(g,cyl(.018,.13),W,0,.01);part(g,chip(.011,.13,.035),R,0,.18);part(g,cyl(.022,.05),V,0,.08)}
 if(k=='pole'){part(g,cyl(.02,3.1),W,0,.95);part(g,cyl(.013,.2),W,0,2.52,.07,.9);part(g,cyl(.027,.09),V,0,2.44)}
 return g}
export class Gather{
 constructor(w,veg,und,scene,say){Object.assign(this,{w,veg,und,scene,say});const b=store('bag',{});this.items=b.items||{};this.tools=b.tools||[];this.held=b.held||null;this.gone=store('gone',{});this.colliders=[];this.fall=[];this.hits={};this.act=null
  const t=Date.now();for(const k in this.gone)if(this.gone[k]<t)delete this.gone[k]
  veg.isGone=p=>this.out('t',p)
  const mk=(g,c,m)=>{const i=new T.InstancedMesh(g,m||new T.MeshStandardMaterial({vertexColors:true,roughness:.95}),c);i.instanceColor=new T.InstancedBufferAttribute(new Float32Array(c*3).fill(1),3);i.castShadow=i.receiveShadow=true;i.frustumCulled=false;i.count=0;scene.add(i);return i}
  const st=new T.CylinderGeometry(.022,.034,1,6,4);st.rotateZ(Math.PI/2);{const p=st.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+.05*Math.sin(p.getX(i)*5))}st.computeVertexNormals()
  const su=new T.CylinderGeometry(.27,.36,.6,14);su.translate(0,.15,0)
  const br=veg.pro.broad.parts[0][1]
  this.im={s:mk(rockGeo(2,2,.68),160),k:mk(st,120,new T.MeshStandardMaterial({map:br.map,color:0xcbb293,roughness:1})),r:mk(rockGeo(5,3,.8),40),t:mk(su,60,[new T.MeshStandardMaterial({map:br.map,color:0xc4ad92,roughness:1}),new T.MeshStandardMaterial({color:0xd2a96c,roughness:.9}),new T.MeshStandardMaterial({color:0x5d4632})])}
  this.builds=store('builds',[]);this.bm=new Map;this.light=new T.PointLight(0xff8a3c,0,16,1.6);scene.add(this.light);veg.builds=this.builds;this.plan=null;this.okM=new T.MeshBasicMaterial({color:0x9ff0b0,transparent:true,opacity:.45,depthWrite:false});this.noM=new T.MeshBasicMaterial({color:0xff6a3d,transparent:true,opacity:.45,depthWrite:false})
  this.stumps=store('stumps',[]).filter(s=>s[4]>t);this.mesh={};this.tv=[new T.Vector3,new T.Vector3,new T.Vector3,new T.Vector3];this.M4=new T.Matrix4}
 id(k,o){return k+Math.round(o.x*2)+'_'+Math.round(o.z*2)}
 out(k,o){const t=this.gone[this.id(k,o)];return t&&t>Date.now()}
 take(k,o){this.gone[this.id(k,o)]=Date.now()+LIFE[k];keep('gone',this.gone);this.key=''}
 get total(){return Object.values(this.items).reduce((a,b)=>a+b,0)}
 save(){keep('bag',{items:this.items,tools:this.tools,held:this.held})}
 add(k,n){const m=Math.min(n,CAP-this.total);if(m<=0){this.say('가방이 가득 찼습니다. Q로 열어 비워 주세요');return 0}this.items[k]=(this.items[k]||0)+m;this.save();this.say(`${ITEMS[k].n} +${m}`,1500);return m}
 drop(k){if(this.items[k]){if(!--this.items[k])delete this.items[k];this.save()}}
 can(k){return !this.tools.includes(k)&&Object.entries(TOOLS[k].c).every(([i,n])=>(this.items[i]||0)>=n)}
 craft(k){if(!this.can(k))return false;for(const[i,n]of Object.entries(TOOLS[k].c)){this.items[i]-=n;if(!this.items[i])delete this.items[i]}this.tools.push(k);this.held=k;this.save();return true}
 get boat(){return this.tools.includes('boat')}
 // ── 짓기
 has(c){return Object.entries(c).every(([i,n])=>(this.items[i]||0)>=n)}
 startPlan(k){this.endPlan();const g=BUILD[k]();g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=false;o.material=this.okM}});this.scene.add(g);this.plan={k,g,turn:0,ok:false}}
 endPlan(){if(this.plan){this.scene.remove(this.plan.g);this.plan=null}}
 // 지을 자리의 기준 높이와 가능 여부
 site(k,x,z,a){const H=HOMES[k],w=this.w,r=H.r;let lo=1e9,hi=-1e9;for(let i=0;i<9;i++){const q=i*.785,d=i<8?r*.8:0,h=w.height(x+Math.cos(q)*d,z+Math.sin(q)*d);lo=Math.min(lo,h);hi=Math.max(hi,h)}const c=w.cls(x,z);let why='';if(lo<.5)why='물에서는 지을 수 없습니다';else if((hi-lo)/(r*1.6+.4)>H.sl)why='땅이 너무 가파릅니다';else if(c==50)why='마을 안에는 지을 수 없습니다';else if(this.veg.colliders.some(q=>q[3]&&q[3].t!=3&&Math.hypot(q[0]-x,q[1]-z)<r+(q[2]||.3)))why='나무나 건물이 가로막고 있습니다';else if((this.near||[]).some(o=>o.k=='r'&&Math.hypot(o.x-x,o.z-z)<r+o.s*.6))why='바위가 가로막고 있습니다';else if(this.builds.some(b=>Math.hypot(b.x-x,b.z-z)<(k=='fence'&&b.k=='fence'?1:r+HOMES[b.k].r)*.95))why='다른 것과 너무 가깝습니다'
  return {y:k=='hut'?hi+.08:k=='fire'?w.height(x,z)+.02:k=='fence'?w.height(x,z):(lo+hi)/2,why}}
 place(){const p=this.plan;if(!p)return;if(p.why){this.say(p.why,1800);return}const c=HOMES[p.k].c;if(!this.has(c)){this.endPlan();return}for(const[i,n]of Object.entries(c)){this.items[i]-=n;if(!this.items[i])delete this.items[i]}this.builds.push({k:p.k,x:p.x,z:p.z,y:p.y,a:p.a});this.changed();this.save();this.say(`${HOMES[p.k].n} 완성`,1800);this.endPlan()}
 changed(){keep('builds',this.builds);this.key='';this.veg.gcells.clear();this.veg.lp=null}
 raze(b){this.builds.splice(this.builds.indexOf(b),1);for(const[i,n]of Object.entries(HOMES[b.k].c)){const m=Math.min(Math.floor(n/2),CAP-this.total);if(m>0)this.items[i]=(this.items[i]||0)+m}const m=this.bm.get(b);if(m){this.scene.remove(m);this.bm.delete(b)}this.changed();this.save()}
 local(b,x,z){const dx=x-b.x,dz=z-b.z,c=Math.cos(b.a),s=Math.sin(b.a);return [dx*c-dz*s,dx*s+dz*c]}
 floor(x,z){for(const b of this.builds)if(b.k=='hut'&&Math.abs(b.x-x)<5&&Math.abs(b.z-z)<5){const[u,v]=this.local(b,x,z);if(Math.abs(u)<2.7&&Math.abs(v)<2.2)return b.y+.06;if(Math.abs(u)<.75&&v>0&&v<2.95)return b.y-.15}return -1e9}
 inside(x,z){return this.builds.find(b=>{if(b.k!='hut'&&b.k!='tent')return false;const[u,v]=this.local(b,x,z);return b.k=='hut'?Math.abs(u)<2.5&&Math.abs(v)<2:Math.hypot(u,v)<2.1})}
 fireNear(x,z,r=4.5){return this.builds.find(b=>b.k=='fire'&&Math.hypot(b.x-x,b.z-z)<r)}
 drawBuilds(P,C,night){let f=null,fd=60;for(const b of this.builds){const d=Math.hypot(b.x-P.x,b.z-P.z);let m=this.bm.get(b);if(d<700&&!m){m=BUILD[b.k]();this.scene.add(m);this.bm.set(b,m)}if(m){m.visible=d<900;m.position.set(b.x-origin.x,b.y,b.z-origin.z);m.rotation.y=b.a}if(b.k=='fire'&&d<fd){fd=d;f=b}}
  this.light.intensity=f?(10+14*night)*(.85+.15*Math.sin(this.ft=(this.ft||0)+.37)+.08*Math.sin(this.ft*2.7)):0;if(f)this.light.position.set(f.x-origin.x,f.y+.75,f.z-origin.z)
  const p=this.plan;if(p){const d=HOMES[p.k].r+1.7;p.x=P.x+Math.sin(C.yaw)*d;p.z=P.z+Math.cos(C.yaw)*d;p.a=C.yaw+Math.PI+p.turn;const s=P.mode=='walk'?this.site(p.k,p.x,p.z,p.a):{y:0,why:'땅 위에서 지을 수 있습니다'};p.y=s.y;p.why=s.why;p.g.position.set(p.x-origin.x,p.y,p.z-origin.z);p.g.rotation.y=p.a;p.g.visible=P.mode=='walk';const m=s.why?this.noM:this.okM;p.g.traverse(o=>{if(o.isMesh)o.material=m})}}
 hold(k){this.held=this.held==k?null:k;this.save()}
 // 주변 칸의 돌, 나뭇가지, 바위를 놓는다 (같은 자리는 늘 같은 결과)
 scatter(x,z){const ci=Math.floor(x/S),cj=Math.floor(z/S),key=ci+','+cj+','+this.w.ver+','+origin.x+','+origin.z;if(key===this.key)return;this.key=key;this.near=[];const w=this.w
  for(let i=ci-4;i<=ci+4;i++)for(let j=cj-4;j<=cj+4;j++)for(let n=0;n<5;n++){const a=hash(i*53+n*7,j*19+n),b=hash(i*11+n,j*83+n*5),r=hash(i*5+n*29,j*41+n*3),o={x:(i+a)*S,z:(j+b)*S},k=n<2?'s':n<4?'k':'r';if(r>(k=='r'?.2:.75)||(this.gone[this.id(k,o)]||0)>Date.now())continue;const h=w.height(o.x,o.z),C=w.cls(o.x,o.z);if(h<.35||C==50||C==80||C==0)continue;if(k=='k'&&C!=10&&C!=20&&C!=95)continue;if(k=='r'&&h<2)continue;o.k=k;o.y=h;o.s=k=='s'?.10+.07*b:k=='k'?.7+.5*b:.65+.55*b;o.a=r*40;this.near.push(o)}
  const c={s:0,k:0,r:0,t:0},M=this.M4,q=new T.Quaternion,V=new T.Vector3,Sc=new T.Vector3,Y=new T.Vector3(0,1,0),C=new T.Color;this.colliders=[]
  const put=(k,o,y,s,tone)=>{const im=this.im[k];if(c[k]>=im.instanceMatrix.count)return;M.compose(V.set(o.x-origin.x,y,o.z-origin.z),q.setFromAxisAngle(Y,o.a||0),Sc.setScalar(s));im.setMatrixAt(c[k],M);im.setColorAt(c[k]++,C.setHex(tone))}
  for(const o of this.near){if(o.k=='k'){M.compose(V.set(o.x-origin.x,o.y+.035,o.z-origin.z),q.setFromAxisAngle(Y,o.a),Sc.set(o.s,1,1));const im=this.im.k;if(c.k<im.instanceMatrix.count)im.setMatrixAt(c.k++,M);continue}put(o.k,o,o.y+(o.k=='s'?o.s*.35:o.s*.28),o.s,[0x8b8a84,0x7b6a5a,0x9a9488][(o.a|0)%3]);if(o.k=='r')this.colliders.push([o.x,o.z,o.s*.8])}
  for(const b of this.builds)if(Math.hypot(b.x-x,b.z-z)<120){const q=(u,v,r)=>{const c=Math.cos(b.a),s=Math.sin(b.a);this.colliders.push([b.x+u*c+v*s,b.z-u*s+v*c,r])};if(b.k=='fire')q(0,0,.45);if(b.k=='fence')for(let u=-1.5;u<=1.5;u+=.5)q(u,0,.1);if(b.k=='hut'){for(let u=-2.6;u<=2.61;u+=.4){q(u,-2.1,.18);if(Math.abs(u)>.9)q(u,2.1,.18)}for(let v=-2.1;v<=2.11;v+=.4)for(const s of[-2.6,2.6])q(s,v,.18)}}
  if(this.flora)this.colliders.push(...this.flora.colliders.filter(q=>q[2]>0));
  const t=Date.now();this.stumps=this.stumps.filter(s=>s[4]>t);for(const s of this.stumps)if(Math.hypot(s[0]-x,s[1]-z)<90){put('t',{x:s[0],z:s[1],a:s[0]},s[2],s[3],0xffffff);this.colliders.push([s[0],s[1],.3*s[3]])}
  for(const k in this.im){const m=this.im[k];m.count=c[k];m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}}
 // 지금 손이 닿는 대상
 target(P,cl){const has=k=>this.tools.includes(k);if(this.plan)return {k:'place',n:'여기에 짓기'};if(P.mode=='boat')return null;if(P.mode=='climb'){const p=cl.p;if(p.t==5&&cl.h>this.veg.climbTop(p)-1.6&&!this.out('c',p))return {k:'coco',o:p,n:'코코넛 따기',hits:1};return null}
  if(P.mode=='swim'){if(P.y>-1.7)return null;let b=null,bd=3.2;this.und.fp.forEach(f=>{if(!f.y||f.off>this.und.t)return;const d=Math.hypot(f.x-P.x,f.y-P.y-.9,f.z-P.z);if(d<bd){bd=d;b=f}});for(const f of this.wild?.animals||[]){if(f.a.form!='fish'||f.a.p.L>1||f.k=='napoleon'||f.dead)continue;const d=Math.hypot(f.x-P.x,f.y-P.y-.9,f.z-P.z);if(d<bd){bd=d;b=f}}return b&&(has('spear')?{k:'fish',o:b,n:'물고기 잡기',hits:1,tool:'spear'}:{no:1,n:'물고기: 창이 필요합니다'})}
  if(P.mode!='walk')return null;if(this.items.fish&&this.fireNear(P.x,P.z,2.6))return {k:'cook',n:'물고기 굽기'};{const h=this.inside(P.x,P.z);if(h)return {k:'sleep',n:'잠자기'}}let b=null,bd=1.9;for(const o of this.near||[]){const d=Math.hypot(o.x-P.x,o.z-P.z)-(o.k=='r'?o.s*.8:0);if(d<bd){bd=d;b=o}}
  {const o=this.spaces?.crate(P);if(o)return this.out('x',o)?{no:1,n:'빈 상자'}:{k:'x',o,n:'보급 상자 열기',hits:1}}
  {let f=null,fd=1.5;for(const o of this.flora?.fruits||[]){if(this.out('f',o))continue;const d=Math.hypot(o.x-P.x,o.z-P.z)-Math.min(1,o.R*.45);if(d<fd){fd=d;f=o}}if(f&&(!b||fd<bd)){const e=PLANTS[f.k].eat;return {k:'f',o:f,n:`${e[0]} ${PLANTS[f.k].dig?'캐기':'따기'}`,hits:1}}}
  if(b&&b.k!='r')return b.k=='s'?{k:'s',o:b,n:'돌 줍기',hits:1}:{k:'k',o:b,n:'나뭇가지 줍기',hits:1}
  let t=null,td=1.35;for(const[x,z,r,p]of this.veg.colliders){if(!p||p.t>6)continue;const d=Math.hypot(x-P.x,z-P.z)-(r||.5);if(d<td&&!((p.t==3||p.t==6)&&this.out('b',p))){td=d;t=p}}
  if(b&&(!t||bd<td))return has('pick')?{k:'r',o:b,n:'바위 깨기',hits:3,tool:'pick'}:{no:1,n:'바위: 돌곡괭이가 필요합니다'}
  if(!t)return null;if(t.t==3||t.t==6)return {k:'b',o:t,n:'덩굴 모으기',hits:1,tool:has('knife')?'knife':null}
  if(t.t==5&&has('pole')&&this.held=='pole'&&!this.out('c',t))return {k:'coco',o:t,n:'장대로 코코넛 따기',hits:1,tool:'pole'}
  if(has('axe'))return {k:'t',o:t,n:'나무 베기',hits:t.s>1?5:4,tool:'axe'}
  return this.out('b',t)?{no:1,n:'나무 베기: 돌도끼가 필요합니다'}:{k:'br',o:t,n:'나뭇가지 꺾기',hits:2}}
 begin(P,t){if(this.act||!t||t.no)return;if(t.k=='place'||t.k=='cook'||t.k=='sleep')return;if(this.total>=CAP){this.say('가방이 가득 찼습니다. Q로 열어 비워 주세요');return}if(t.tool&&this.held!=t.tool){this.held=t.tool;this.save()}this.act={t:0,d:t.k=='s'||t.k=='k'?.5:.62,g:t,hit:false};if(P.mode=='walk'&&t.o)P.yaw=Math.atan2(t.o.x-P.x,t.o.z-P.z)}
 finish(P,t,snd){const key=t.k+this.id('',t.o),n=this.hits[key]=(this.hits[key]||0)+1;snd?.(t.k);if(n<t.hits){if(t.k=='t')this.shake={p:t.o,t:0};return}delete this.hits[key]
  const o=t.o;if(t.k=='s'){if(this.add('stone',1))this.take('s',o)}else if(t.k=='k'){if(this.add('stick',1))this.take('k',o)}else if(t.k=='r'){if(this.add('stone',5))this.take('r',o)}else if(t.k=='b'){if(this.add('vine',t.tool?3:1))this.take('b',o)}else if(t.k=='x'){this.take('x',o);const L=[['log',2+Math.random()*3|0],['vine',2+Math.random()*3|0],['stone',3],['coco',1]];const got=[];for(const[i,n]of L){const m=Math.min(n,CAP-this.total);if(m>0){this.items[i]=(this.items[i]||0)+m;got.push(`${ITEMS[i].n} ${m}`)}}this.save();this.say(got.length?got.join(', ')+' 획득':'가방이 가득 찼습니다',2600)}else if(t.k=='f'){if(this.add('f_'+o.k,PLANTS[o.k].eat[3])){this.take('f',o);this.flora.dirty=(this.flora.dirty||0)+1}}else if(t.k=='br'){if(this.add('stick',2))this.take('b',o)}else if(t.k=='coco'){if(this.add('coco',2))this.take('c',o)}
  else if(t.k=='fish'){if(this.add('fish',1)){if(this.wild?.animals.includes(o))this.wild.kill(o);else o.off=this.und.t+90}}
  else if(t.k=='t'){this.take('t',o);this.veg.remove(o,P.x,P.z);const until=Date.now()+LIFE.t;this.stumps.push([o.x,o.z,o.y+.1,Math.min(1.3,o.s*1.05),until]);keep('stumps',this.stumps);const g=new T.Group,i=new T.Group;for(const[a,m]of this.veg.pro[this.veg.names[o.t]].parts){const q=new T.Mesh(a,m);q.castShadow=true;i.add(q)}i.scale.setScalar(o.s);i.rotation.y=o.a;g.add(i);this.scene.add(g);const d=Math.atan2(o.x-P.x,o.z-P.z);this.fall.push({g,o,t:0,ax:new T.Vector3(Math.cos(d),0,-Math.sin(d)),n:o.t==5?2:3+(o.s>1?1:0)})}}
 update(dt,P,hero,turn,AX,snd){this.scatter(P.x,P.z)
  for(const f of this.fall){f.t+=dt;const k=Math.min(1,f.t/1.9),a=1.5*k*k*k;f.g.quaternion.setFromAxisAngle(f.ax,a);f.g.position.set(f.o.x-origin.x,f.o.y+.3-Math.max(0,f.t-3.1)*.6,f.o.z-origin.z);if(k==1&&!f.done){f.done=1;snd?.('fall');this.add('log',f.n)}if(f.t>4.6){this.scene.remove(f.g);f.dead=1}}this.fall=this.fall.filter(f=>!f.dead)
  const A=this.act;let arm=null;if(A){A.t+=dt;const u=Math.min(1,A.t/A.d),low=A.g.k=='s'||A.g.k=='k';if(low){const b=Math.sin(u*Math.PI);turn(hero,'Bip01_Spine',AX,b*1.05);turn(hero,'Bip01_L_Thigh',AX,-b*.75);turn(hero,'Bip01_R_Thigh',AX,-b*.75);turn(hero,'Bip01_L_Calf',AX,b*1.25);turn(hero,'Bip01_R_Calf',AX,b*1.25);hero.root.position.y-=b*.2;arm=-b*.5}else if(A.g.k=='fish')arm=-1.55+(u<.45?u*1.2:.54-(u-.45)*1.6);else if(P.mode!='climb'){const s=u<.5?u/.5:1-(u-.5)/.22;arm=u<.5?-2.5*Math.sin(s*1.57):u<.72?-2.5*Math.max(0,s)-1.0*(1-Math.max(0,s)):-1.0*(1-(u-.72)/.28);turn(hero,'Bip01_Spine',AX,u<.5?-.12*s:.25*Math.sin(Math.min(1,(1-u)/.5)*1.57))}
   if(arm!=null){turn(hero,'Bip01_R_UpperArm',AX,arm);if(!low)turn(hero,'Bip01_R_Forearm',AX,-.3)}
   if(!A.hit&&u>=(low?.5:A.g.k=='fish'?.6:.7)){A.hit=true;this.finish(P,A.g,snd)}if(u>=1)this.act=null}
  const hk=P.mode=='fly'||P.mode=='climb'||P.mode=='boat'?null:this.held;if(hk&&!this.mesh[hk]){this.mesh[hk]=toolMesh(hk);this.scene.add(this.mesh[hk])}for(const k in this.mesh)this.mesh[k].visible=k==hk&&hero.root.visible
  if(hk){const[a,b,c,d]=this.tv,H=hero.bones.Bip01_R_Hand,F=hero.bones.Bip01_R_Forearm;H.getWorldPosition(a);F.getWorldPosition(b);c.copy(a).sub(b).normalize();d.set(1,0,0).applyQuaternion(hero.root.quaternion);b.crossVectors(c,d).normalize();if(!A&&(hk=='spear'||hk=='pole')&&P.mode=='walk'){b.set(0,1,0).addScaledVector(c,-.08).normalize();c.crossVectors(d,b).normalize()}else if(hk=='spear'&&A){b.copy(c);c.crossVectors(d,b).normalize()}else{d.crossVectors(b,c).normalize()}this.M4.makeBasis(d,b,c);const m=this.mesh[hk];m.quaternion.setFromRotationMatrix(this.M4);c.copy(a).sub(F.getWorldPosition(b)).normalize();m.position.copy(a).addScaledVector(c,.08)}}
}
const P=(d,x='')=>`<svg viewBox="0 0 48 48" aria-hidden="true">${d}${x}</svg>`
export const ICON={boat:P('<path fill="#8a6541" d="M4 31h40c-3 8-8 10-20 10S7 39 4 31z"/><path fill="#6b4d31" d="M4 31h40l-1 3H5z"/><path stroke="#6b4d31" stroke-width="2.5" d="M22 31V6"/><path fill="#e9dfc8" d="M24 7c10 6 14 13 14 21H24z"/><path fill="#d9ccb0" d="M20 11v17H9c1-7 5-13 11-17z"/>'),
cooked:P('<path fill="#b06a32" d="M6 24c8-12 22-12 29 0-7 12-21 12-29 0z"/><path fill="#8a4d22" d="m33 24 10-8v16z"/><path stroke="#6a3515" stroke-width="2" d="m15 17 4 14M22 16l4 15"/>'),
fire:P('<path stroke="#8a6541" stroke-width="5" d="m9 41 30-7M9 34l30 7"/><path fill="#ff6a3d" d="M24 5c2 8 11 12 11 21a11 11 0 0 1-22 0c0-6 4-8 5-13 3 2 4 4 4 6 2-4 3-8 2-14z"/><path fill="#ffc04a" d="M25 18c0 5 5 6 5 11a6 6 0 0 1-12 0c0-4 2-4 3-7 1 1 2 2 2 3 1-2 2-4 2-7z"/>'),
tent:P('<path fill="#a08a5a" d="M24 7 43 41H5z"/><path fill="#6b5836" d="m24 17 9 24H15z"/><path stroke="#8a6541" stroke-width="2.5" d="M21 3 43 41M27 3 5 41"/>'),
hut:P('<path fill="#8a6541" d="M9 22h30v19H9z"/><path stroke="#6b4d31" stroke-width="1.5" d="M9 27h30M9 32h30M9 37h30"/><path fill="#a08a5a" d="M24 5 45 24H3z"/><path fill="#2e2115" d="M20 27h8v14h-8z"/>'),
fence:P('<path stroke="#8a6541" stroke-width="4.5" d="M9 10v31M24 10v31M39 10v31"/><path stroke="#a98259" stroke-width="3.5" d="M3 19h42M3 31h42"/>'),
stone:P('<path fill="#8d8f8b" d="M8 32 14 17l13-6 12 8 3 13-9 7H15z"/><path fill="#b5b7b1" d="m14 17 13-6 4 9-11 5z"/><path fill="#6d6f6b" d="m31 20 8-1 3 13-9 7z"/>'),
stick:P('<path stroke="#8a6541" stroke-width="5" d="M9 38 38 10M24 24l12 3"/><path stroke="#b08a60" stroke-width="1.5" d="M11 35 36 11"/>'),
log:P('<path fill="#77563a" d="M12 17h26v16H12z"/><path stroke="#55402c" stroke-width="1.5" d="M19 21h15M17 27h18"/><ellipse cx="12" cy="25" rx="6" ry="8" fill="#d9b27a"/><ellipse cx="12" cy="25" rx="3" ry="4" fill="none" stroke="#a87c48" stroke-width="1.5"/><path fill="#77563a" d="M38 17c4 0 5 16 0 16z"/>'),
vine:P('<path stroke="#7aa04a" stroke-width="4" d="M24 10c12 0 14 12 8 18s-18 4-17-5 14-9 15-1-7 8-8 3M30 30c2 4 1 8-2 10"/>'),
coco:P('<circle cx="24" cy="25" r="14" fill="#6b4a2f"/><path stroke="#8d6845" stroke-width="2" d="M14 20c6-4 14-4 20 0M13 27c7-4 15-4 22 0"/><circle cx="20" cy="17" r="1.8" fill="#2b1c11"/><circle cx="27" cy="16" r="1.8" fill="#2b1c11"/>'),
fish:P('<path fill="#4b9fc4" d="M6 24c8-12 22-12 29 0-7 12-21 12-29 0z"/><path fill="#2f7ea5" d="m33 24 10-8v16z"/><circle cx="14" cy="22" r="2" fill="#0b2431"/>'),
axe:P('<path stroke="#8a6541" stroke-width="4" d="M14 41 31 12"/><path fill="#8d8f8b" d="m25 9 13 2 1 13-9-4z"/><path stroke="#c9b667" stroke-width="3" d="m26 15 7 5"/>'),
spear:P('<path stroke="#8a6541" stroke-width="3.5" d="M8 41 33 15"/><path fill="#8d8f8b" d="M42 6 38 19l-8-7z"/><path stroke="#c9b667" stroke-width="3" d="m29 14 6 6"/>'),
pick:P('<path stroke="#8a6541" stroke-width="4" d="M15 42 27 14"/><path fill="#8d8f8b" d="M8 17c10-9 24-7 33 7-10-6-21-9-33-7z"/><path stroke="#c9b667" stroke-width="3" d="m24 11 7 4"/>'),
knife:P('<path stroke="#8a6541" stroke-width="6" d="m11 38 9-9"/><path fill="#8d8f8b" d="M40 8c0 11-6 18-16 24l-6-6c8-8 13-14 22-18z"/><path stroke="#c9b667" stroke-width="3" d="m17 27 5 5"/>'),
pole:P('<path stroke="#8a6541" stroke-width="3.5" d="M9 43 34 10M31 14l10 5"/><path stroke="#c9b667" stroke-width="3" d="m29 13 5 5"/>')}

// 열매 그림: 색과 크기는 식물 자료를 따른다
for(const k in PLANTS){const e=PLANTS[k].eat;if(!e)continue;const h=n=>'#'+n.toString(16).padStart(6,'0'),c=h(e[2]);ICON['f_'+k]=P(k=='banana'?`<path fill="${c}" d="M10 10c2 18 14 28 30 27 1-3 0-5-2-6-11-1-19-9-22-22z"/><path fill="#6c5a20" d="m10 10 6-1-1-4-5 1z"/>`:PLANTS[k].dig?`<path fill="${c}" d="M14 13c8-6 20-2 22 9s-5 20-14 20S6 21 14 13z"/><path stroke="#00000040" stroke-width="2" fill="none" d="M15 20c6 3 12 3 18 1M14 28c7 3 13 3 20 0"/>`:e[3]>3?`<circle cx="17" cy="30" r="9" fill="${c}"/><circle cx="32" cy="31" r="9" fill="${c}"/><circle cx="25" cy="20" r="9" fill="${c}"/><path fill="#5c9440" d="M24 12c4-7 10-7 14-5-3 5-8 7-14 5z"/>`:`<ellipse cx="24" cy="28" rx="14" ry="15" fill="${c}"/><path stroke="#6c5a30" stroke-width="2.5" d="M24 14V7"/><path fill="#5c9440" d="M25 11c5-6 11-5 14-3-3 5-9 6-14 3z"/><ellipse cx="18" cy="23" rx="3.5" ry="5" fill="#ffffff40"/>`)}
