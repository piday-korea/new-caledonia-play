// 낚싯대 낚시: 던지기, 찌 보기, 챔질, 줄 당기기
import {FAMK,group} from './kinds.js'
import * as T from './three.min.js'
import {origin} from './world.js'
import {WILD} from './species.js'
import {loot,guard} from './catch.js'
import {make,zones,isle} from './fauna.js'
const {sin,cos,max,min,hypot,PI}=Math,$=i=>document.getElementById(i),cl=(x,a,b)=>x<a?a:x>b?b:x
export const BITE=1.15          // 찌가 잠긴 뒤 챌 수 있는 시간(초)
const origin3=()=>new T.Vector3(origin.x,0,origin.z)
export class Angle{
 constructor(w,scene,gat,P,C,I,say){Object.assign(this,{w,scene,gat,P,C,I,say});this.s=null;try{this.best=JSON.parse(localStorage.getItem('nc-angle'))||{}}catch{this.best={}}
  // 찌: 붉은 안테나, 둥근 몸통, 물속에 잠기는 가는 다리
  const f=this.f=new T.Group,m=(c,e=0)=>new T.MeshStandardMaterial({color:c,roughness:.3,emissive:c,emissiveIntensity:e}),lt=(L,c,e)=>{const q=new T.Mesh(new T.LatheGeometry(L.map(a=>new T.Vector2(...a)),18),m(c,e));f.add(q)};lt([[0,-.2],[.004,-.2],[.005,-.1],[.012,-.085],[.03,-.05],[.041,-.01],[.042,.01]],0xf1ecdc);lt([[.042,.01],[.0425,.018],[.042,.026]],0x1c1c1c);lt([[.042,.026],[.036,.05],[.02,.075],[.008,.09]],0xd8331f);lt([[.0075,.088],[.0055,.2],[.0055,.24]],0xf0641c,.25);lt([[.0085,.24],[.0085,.262],[0,.27]],0xffe03a,.3);f.scale.setScalar(1.35);f.visible=false;scene.add(f)
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(18*3),3));this.l=new T.Line(g,new T.LineBasicMaterial({color:0xe8ecec,transparent:true,opacity:.75}));this.l.frustumCulled=false;this.l.visible=false;scene.add(this.l);const r=this.r=new T.Mesh(new T.RingGeometry(.86,1,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));r.rotation.x=-PI/2;scene.add(r);this.v=new T.Vector3;this.tip=new T.Vector3}
 get on(){return !!this.s}
 ok(){const P=this.P;return this.gat.held=='rod'&&P.mode=='walk'&&!P.s}
 // 보는 쪽에서 찌가 떨어질 물 자리
 spot(){const P=this.P,a=this.C.yaw;let b=null;for(const d of [12,10,8,6,4.5,3]){const x=P.x+sin(a)*d,z=P.z+cos(a)*d;if(this.w.height(x,z)<-.45&&(!b||P.y-0<7)){b={x,z,d};break}}return b}
 target(){const s=this.s;if(s){const g=(k,n)=>({k:'rod',n,g:k});return s.p=='bite'?g(1,'지금 당기기!'):s.p=='reel'?g(1,'누르고 있으면 줄을 감습니다'):s.p=='wait'?g(0,'낚싯줄 거두기'):this.live?g(0,'산 채로 담기'):{no:1,n:s.p=='fly'?'던지는 중':'끌어올리는 중'}}
  if(!this.ok())return null;return this.spot()?{k:'rod',n:'낚싯줄 던지기'}:null}
 // 끌어올린 물고기를 어항에서 키우려고 산 채로 담을 수 있는 때
 get live(){const s=this.s;return s?.p=='land'&&!s.keep&&!!this.gat.tank?.fits(s.k)}
 press(){const s=this.s,P=this.P;if(this.live){if(this.gat.tank.keep(s.k,min(1,s.L/WILD[s.k].p.L))){s.keep=1;s.t=max(s.t,1.4)}return}if(!s){const q=this.spot();if(!q||!this.ok())return;P.yaw=this.C.yaw;this.s={p:'fly',t:-.65,...q,yaw:this.C.yaw,px:P.x,pz:P.z};return}
  if(s.p=='wait')return this.end('낚싯줄을 거두었습니다');if(s.p=='bite'){this.hook();return}}
 end(m){this.s=null;this.f.visible=this.l.visible=false;this.r.material.opacity=0;$('reel').hidden=true;if(this.fm){this.scene.remove(this.fm);this.fm=null}if(m)this.say(m,2000)}
 // 그 바다에 사는 물고기 가운데 하나. 낚싯바늘에는 물고기만 걸린다
 pick(s){const bt=this.gat.ship?.on(this.P),sh=this.w.height(s.x,s.z)>-1.3,z=sh?'L':zones(this.w,s.x,s.z),il=isle(s.x,s.z),L=[];let t=0;for(const k in WILD){const a=WILD[k];if(a.form!='fish'||!z||!a.Z.includes(z)||a.isl&&!a.isl.includes(il)||a.p.L>(sh?.5:bt?3.7:2.2))continue;const w=(bt&&a.p.L>.7?3:1)*a.w*(a.p.L<.12?.35:1)*(a.p.L>.8?.8:1)*(z=='O'&&a.p.L>.8?1.6:1);t+=w;L.push([k,w])}let r=Math.random()*t;for(const[k,w]of L)if((r-=w)<=0)return k;return L[0]?.[0]}
 bait(){const I=this.gat.items;const k=group('insect').find(k=>I[k]);if(k){this.gat.drop(k);return 1}return 0}
 hook(){const s=this.s,L=WILD[s.k].p.L,q=.62+Math.random()*.55;s.L=L*q;s.str=cl(.22+.62*Math.sqrt(s.L),.25,1.05);s.p='reel';s.t=0;s.T=.35;s.D=s.D0=s.d+2;s.sl=0;s.su=0;this.snd?.('fish');$('reel').hidden=false;const g=this.fm=make(s.k);g.visible=true;g.scale.setScalar(g.userData.scale*s.L/WILD[s.k].p.L);this.scene.add(g);this.drops(s.x,s.z,14,1.6);this.say(s.L>.8?'큰 놈입니다! 줄이 빨개지면 잠깐 놓으세요':'걸렸습니다! R을 누르고 있으면 감깁니다',2200)}
 update(dt,time){const s=this.s,P=this.P;if(!s){return}if(!this.ok()||hypot(P.x-s.px,P.z-s.pz)>2.5&&P.mode=='walk'||P.rl)return this.end('낚싯줄을 거두었습니다');s.t+=dt;if(P.mode=='walk'){s.px+=(P.x-s.px)*0;P.yaw+=Math.atan2(sin(s.yaw-P.yaw),cos(s.yaw-P.yaw))*min(1,dt*8)}
  let y=0,x=s.x,z=s.z,dip=0;const m=this.gat.mesh.rod,tip=this.tip;if(m){m.updateMatrixWorld(true);m.userData.tip.getWorldPosition(tip)}
  if(s.p=='fly'&&s.t<0){const k=.42+.1*sin(s.t*9);x=tip.x+origin.x-sin(s.yaw)*.1*sin(s.t*12);z=tip.z+origin.z-cos(s.yaw)*.1*sin(s.t*12);y=tip.y-k}
  else if(s.p=='fly'){if(!s.go){s.go=[tip.x+origin.x,tip.y-.2,tip.z+origin.z];this.snd?.('roll')}const u=min(1,s.t/.85),e=1-(1-u)*(1-u)*.55-.45*(1-u);x=s.go[0]+(s.x-s.go[0])*e;z=s.go[2]+(s.z-s.go[2])*e;y=s.go[1]*(1-u)+sin(u*PI)*2;if(u>=1){s.p='wait';s.t=0;s.k=this.pick(s);s.b=this.bait();s.w=(4+Math.random()*9)*(s.b?.5:1);s.n=1+Math.random()*2;this.ring(.3);this.drops(s.x,s.z,8,1.1);this.snd?.('fish');if(!s.k)s.w=1e9;if(s.b)this.say('곤충을 미끼로 썼습니다',1300)}}
  else if(s.p=='wait'){dip=.02*sin(time*2.4);s.n-=dt;if(s.n<0){s.n=1.2+Math.random()*2.4;s.ni=.22;this.ring(.16)}if(s.ni>0){s.ni-=dt;dip-=.045}if(s.t>s.w){s.p='bite';s.t=0;this.ring(.5);this.snd?.('s')}}
  else if(s.p=='bite'){dip=-.2-.05*sin(time*30);if(s.t>BITE){this.say('놓쳤습니다. 찌가 쑥 잠길 때 바로 당기세요',1900);s.p='wait';s.t=0;s.k=this.pick(s);s.b=this.bait();s.w=(4+Math.random()*9)*(s.b?.5:1);this.ring(.4)}}
  else if(s.p=='reel'){const su=s.su=max(0,sin(time*1.7+s.w)*sin(time*.63+s.L*9))*(s.D>2?1:.5),h=this.I.act;s.T+=dt*(h?.2+.55*s.str*(.35+su*1.5):-(.62-.25*su*s.str));s.D+=dt*(h?-(2.1-1.1*s.str*(.4+su)):s.str*(.35+su*1.1));s.T=max(0,s.T);s.D=min(s.D,s.D0+9);if(s.T<=.02){s.sl+=dt;if(s.sl>2.6)return this.end('줄이 느슨해져 물고기가 빠져나갔습니다')}else s.sl=0
   if(s.T>=1)return this.end('줄이 끊어졌습니다. 빨개지기 전에 잠깐 놓아 주세요')
   const k=cl(s.D/s.D0,0,1.6),sw=sin(time*1.1+s.w)*1.4*k*s.str,c=cos(s.yaw),n=sin(s.yaw);x=P.x+n*(1.2+(s.d-1.2)*k)+c*sw;z=P.z+cos(s.yaw)*(1.2+(s.d-1.2)*k)-n*sw;dip=-.12-.1*su;s.cx=x;s.cz=z;s.lx=cl(sw/max(1.5,s.d*k),-1,1);this.swim(s,x,z,time,su);if((s.rt=(s.rt||0)-dt)<0){s.rt=.45-.2*su;this.ring(.35+.6*su*s.str);if(su>.35||s.D<1.6)this.drops(x,z,4+12*su*s.str|0,1.2+1.6*su)}
   const b=$('reel');b.firstElementChild.firstElementChild.style.transform=`scaleX(${s.T.toFixed(3)})`;b.classList.toggle('hot',s.T>.74);b.lastElementChild.textContent=`남은 줄 ${max(0,s.D).toFixed(1)}m`;if(s.D<=.6){s.p='land';s.t=0;b.hidden=true;this.ring(.9);this.drops(x,z,22,2.4);this.snd?.('fish');s.from=this.fm.position.clone().add(origin3());this.lift(s,tip,time)}}
  else if(s.p=='land'){this.lift(s,tip,time);x=s.cx;z=s.cz;if(s.t>this.stay)return this.take()}
  const f=this.f;f.visible=s.p!='land';const gy=max(0,y);f.position.set(x-origin.x,gy+dip+.02,z-origin.z);f.rotation.set(s.p=='reel'?.5*cos(s.yaw):.05*sin(time*1.7),0,s.p=='reel'?.5*sin(s.yaw):s.p=='fly'?sin(s.t*9)*.7:.1*sin(time*2));
  // 줄: 팽팽할수록 덜 처진다
  const A=this.l.geometry.attributes.position,e=s.p=='land'?s.mo:f.position,sag=s.p=='reel'?.25*(1-s.T):s.p=='land'?0:s.p=='fly'?(s.t<0?0:.25):.7;for(let i=0;i<18;i++){const u=i/17;A.setXYZ(i,tip.x+(e.x-tip.x)*u,max(s.p=='land'||s.p=='fly'?-9:.01,tip.y+(e.y+(s.p=='land'?0:.3)-tip.y)*u-sag*4*u*(1-u)*.6),tip.z+(e.z-tip.z)*u)}A.needsUpdate=true;this.l.visible=!!m
  const r=this.r;if(r.material.opacity>0){s.rr+=dt*1.1;r.scale.setScalar(.1+s.rr);r.material.opacity=max(0,s.ro*(1-s.rr/1.3));r.position.set((s.p=='land'?s.cx:x)-origin.x,.03,(s.p=='land'?s.cz:z)-origin.z)}}
 // 땅에 올린 뒤 들고 보는 시간
 get stay(){return this.live||this.s?.keep?3.6:2.6}
 drops(x,z,n,v){this.gat.mv?.bits.add({x:x-origin.x,y:.03,z:z-origin.z},n,[0xf4fbff,0xd4e8f0,0xa8cede],{v:v*.55,up:v*1.5,r:.014+.006*v,t:.7})}
 // 물린 물고기가 물 밑에서 버티며 헤엄치는 모습
 swim(s,x,z,time,su){const g=this.fm;if(!g)return;const a=s.yaw+.9*sin(time*1.1+s.w+.6)+(this.I.act&&su<.3?PI*.0:0),dp=max(this.w.height(x,z)+.15,-.16-.18*s.L-.35*(1-su)*min(1,s.D/4));s.fy=(s.fy??dp)+(dp-(s.fy??dp))*.15;g.position.set(x-origin.x+sin(a)*s.L*.45,s.fy,z-origin.z+cos(a)*s.L*.45);g.rotation.set(-.15*su,a+(.25+.35*su)*sin(time*(9+8*su)),.35*su*sin(time*5),'YXZ')}
 // 물 위로 들어 올려 줄에 매달고, 왼손으로 잡아 보여 준 뒤 가방에 넣는다
 lift(s,tip,time){const P=this.P,g=this.fm,L=s.L,u=cl(s.t/.95,0,1),e=u*u*(3-2*u),c=sin(s.yaw),d=cos(s.yaw),lf=(a,y,f)=>this.v.set(P.x-origin.x+d*a+c*f,P.y+y,P.z-origin.z-c*a+d*f),pack=L<.65?cl((s.t-this.stay+.5)/.45,0,1):0,pk=pack*pack*(3-2*pack),hd=max(1.5,L+.08),fl=s.t<1.1?1:max(.12,1-(s.t-1.1)*1.6);
  lf(.1+.2*pk,hd-L*.5-.4*pk,.5-.62*pk);const mid=this.v,F=s.from,o=g.position;o.set(F.x-origin.x+(mid.x-F.x+origin.x)*e,F.y+(mid.y-F.y)*e+sin(u*PI)*.35,F.z-origin.z+(mid.z-F.z+origin.z)*e);o.x+=.05*fl*sin(time*9)*u;
  const up=cl(s.t/.4,0,1);g.rotation.set(-PI/2*up*.97,s.yaw+PI*.5*up+.35*fl*sin(time*19),.3*fl*sin(time*23)*(1-.4*up),'YXZ');g.visible=pk<.97;s.mo=(s.mo||new T.Vector3).set(0,0,L*.48/g.scale.x).applyEuler(g.rotation).multiplyScalar(g.scale.x).add(o);
  s.hp=(s.hp||new T.Vector3).copy(o);s.hp.y=cl(P.y+1.28-.25*pk,o.y-L*.32,o.y+L*.2);if(s.t<1.2&&(s.dr=(s.dr||0)-1/60)<0){s.dr=.05;this.gat.mv?.bits.add({x:o.x,y:o.y-L*.4,z:o.z},2,[0xe4f4fc,0xb8d8e8],{v:.25,up:.2,r:.012,t:.8})}}
 ring(o){const s=this.s;s.ro=min(.8,o+.1);s.rr=0;this.r.material.opacity=s.ro}
 take(){const s=this.s,a=WILD[s.k],g=this.gat,cm=Math.max(3,Math.round(s.L*100)),old=this.best[s.k]||0,rec=cm>old,w=guard(s.k),t=w?null:loot({k:s.k,a});this.end();if(rec){this.best[s.k]=cm;try{localStorage.setItem('nc-angle',JSON.stringify(this.best))}catch{}}
  if(cm>=100)g.quest?.hit('bigfish');g.quest?.hit('angled');let m=`${a.n} ${cm}cm`;if(s.keep)m+=', 산 채로 물통에 담았습니다';else if(w)m+=`. ${w.startsWith('멸종')?'멸종위기종':'보호종'}이라 바로 놓아주었습니다`;else if(t){const L=[];for(const[k,n]of Object.entries(t.get)){const q=FAMK[k]=='fish'?(cm>=100?4:cm>=55?2:1):n,p=g.put(k,q);if(p)L.push(p)}m+=L.length?(Object.keys(t.get).some(k=>FAMK[k]=='odd')?'. 독이 있으니 조심하세요':''):'. 가방이 가득 차 놓아주었습니다'}if(rec&&old)m+=` (내 기록 ${old}cm를 넘었습니다)`;this.last=m;this.say(m,3600)}
}
