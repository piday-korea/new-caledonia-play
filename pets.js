// 도마뱀 키우기: 잡기, 사육장, 먹이, 성장, 번식. 시간은 게임 속 시간으로 흐르고, 굶겨도 죽지 않고 자라기만 멈춘다
import {group} from './kinds.js'
import {origin,hash} from './world.js'
import {live} from './rig.js'
import {WILD} from './species.js'
import {make} from './fauna.js'
const {sin,cos,min,max,hypot,PI}=Math
export const CAGE=4,CARRY=8,HUNGER=48,GROW=36,BROOD=24      // 사육장 자리, 데리고 다닐 수 있는 수, 배고파지는/다 자라는/새끼를 보는 시간(게임 속 시간)
export const petty=k=>{const a=WILD[k];return a&&a.cat=='파충류와 양서류'&&(a.form=='gecko'||a.form=='skink')}
const REP={box:'cage',slot:'nc-pets',cap:CAGE,carry:CARRY,hunger:HUNGER,grow:GROW,brood1:BROOD,ok:petty,T:{t:'도마뱀 돌보기',b:'사육장',o:'도마뱀',w:'데리고 있는 도마뱀',p:'사육장에 넣기',e:'비어 있습니다. 잡은 도마뱀을 넣어 주세요.',n:'도마뱀 가까이에서 R을 누르면 잡습니다. 도마뱀붙이는 밤에 나무줄기에서, 다른 도마뱀은 낮에 숲 바닥에서 찾을 수 있습니다.'}}
// o: 어항(tank.js)처럼 같은 규칙으로 다른 동물을 키울 때 바꾸는 값
export class Pets{
 constructor(w,scene,gat,say,o){Object.assign(this,REP,o,{w,scene,gat,say});let d={};try{d=JSON.parse(localStorage.getItem(this.slot))||{}}catch{}this.list=(d.list||[]).filter(p=>this.ok(p.k));this.brood=d.brood||{};this.id=d.id||1;this.ms=new Map;this.st=0}
 save(){try{localStorage.setItem(this.slot,JSON.stringify({list:this.list,brood:this.brood,id:this.id}))}catch{}}
 key(b){return Math.round(b.x*2)+'_'+Math.round(b.z*2)}
 at(c){return this.list.filter(p=>p.c==c)}
 get carried(){return this.at(null)}
 // 손이 닿는 도마뱀
 near(P){let b=null,bd=1.7;for(const o of this.gat.wild?.animals||[]){if(o.dead||!petty(o.k)||o.y>P.y+2.7||o.y<P.y-1)continue;const d=hypot(o.x-P.x,o.z-P.z);if(d<bd&&this.gat.clear(P,o.x,o.y,o.z,.45)){bd=d;b=o}}return b}
 catch(o){if(this.carried.length>=CARRY){this.say(`도마뱀은 ${CARRY}마리까지 데리고 다닐 수 있습니다. 사육장을 지어 넣어 주세요`,2800);return}this.gat.wild.kill(o);const p={id:this.id++,k:o.k,x:Math.random()<.5?'f':'m',n:'',g:Math.random()<.7?1:.4+.5*Math.random(),f:.6,c:null};this.list.push(p);this.save();this.say(`${o.a.n} ${p.x=='f'?'암컷':'수컷'}을 잡았습니다${this.list.length==1?'. 사육장을 지으면 키울 수 있습니다':''}`,2800);return p}
 put(p,c){if(c!=null&&this.at(c).length>=this.cap){this.say(`${this.T.b} 하나에 ${this.cap}마리까지 살 수 있습니다`,1800);return}if(c==null&&this.carried.length>=this.carry){this.say('더 데리고 다닐 수 없습니다',1800);return}p.c=c;this.save()}
 // 데리고 있는 도마뱀을 요리 재료로
 dish(p){if(!this.gat.put('lizard',1)){this.say('가방이 가득 찼습니다',1600);return}this.list.splice(this.list.indexOf(p),1);this.save();this.gat.got([['lizard',1]])}
 free(p,P){this.list.splice(this.list.indexOf(p),1);this.save();this.gat.wild.spawn(p.k,P.x+sin(P.yaw)*1.2,P.z+cos(P.yaw)*1.2,{a:[]},p.id)}
 move(a,b){for(const p of this.at(a))p.c=b;for(const k in this.brood)if(k.startsWith(a+'/')){this.brood[b+k.slice(a.length)]=this.brood[k];delete this.brood[k]}this.save()}
 raze(b){const c=this.key(b);for(const p of this.at(c))p.c=null;this.save()}
 // 먹일 수 있는 것: 곤충은 모두, 열매는 도마뱀붙이만
 food(p){const I=this.gat.items;const b=group('insect').find(k=>I[k]);if(b)return b;if(WILD[p.k].form=='gecko')return Object.keys(I).find(k=>k.startsWith('f_'));return null}
 feed(p){const k=this.food(p);if(!k||p.f>.95)return false;this.gat.drop(k);p.f=min(1,p.f+.5);this.save();return true}
 care(h){for(const p of this.list){p.f=max(0,p.f-h/this.hunger);if(p.f>0&&p.g<1)p.g=min(1,p.g+h/this.grow)}
  for(const c of new Set(this.list.map(p=>p.c))){if(c==null)continue;const L=this.at(c);if(L.length>=this.cap)continue;for(const k of new Set(L.map(p=>p.k))){const q=c+'/'+k;if(!this.pair(L,k))continue;this.brood[q]=(this.brood[q]||0)+h;if(this.brood[q]>=this.brood1){this.brood[q]=0;const p={id:this.id++,k,x:Math.random()<.5?'f':'m',n:'',g:.1,f:.8,c,born:1};this.list.push(p);this.save();this.say(this.born(k),3600);break}}}
  this.st+=h;if(this.st>.2){this.st=0;this.save()}}
 pair(L,k){const ok=x=>L.some(p=>p.k==k&&p.x==x&&p.g>=1&&p.f>.3);return ok('f')&&ok('m')}
 born(k){return `${WILD[k].n} 새끼가 태어났습니다`}
 // 사육장 안에 보이는 모습
 draw(dt,t,P){const on=new Set;for(const b of this.gat.builds){if(b.k!=this.box||hypot(b.x-P.x,b.z-P.z)>45)continue;this.at(this.key(b)).forEach((p,i)=>{on.add(p.id);let m=this.ms.get(p.id);if(!m){m=make(p.k);m.userData.ph=0;this.scene.add(m);this.ms.set(p.id,m)}this.pose(m,p,i,b,t,dt)})}
  for(const[id,m]of this.ms)if(!on.has(id)){this.scene.remove(m);this.ms.delete(id)}}
 pose(m,p,i,b,t,dt=.016){const a=WILD[p.k],L=a.p.L,s=m.userData.scale*(.45+.55*p.g)*min(1.8,.3/L),u=(t*.11+hash(p.id,3)*9)%4,go=u<1?u:u<2?1:u<3?3-u:0,mv=(u<1||(u>=2&&u<3))?1:0,e=go*go*(3-2*go);let x,y,z,pit=0,yaw;if(i%2&&a.form=='gecko'){x=(i>1?.42:-.42)+.12*sin(p.id);y=.72+.42*e;z=-.3;pit=-PI/2;yaw=PI}else{x=-.55+1.1*e;y=.56;z=.02+.22*(i>1?1:-.4);yaw=(u<1.5||u>3.5?1:-1)*PI/2}
   const c=cos(b.a),q=sin(b.a);m.scale.setScalar(s);m.position.set(b.x+x*c+z*q-origin.x,b.y+y,b.z-x*q+z*c-origin.z);m.rotation.set(pit,b.a+(pit?PI:yaw),0,'YXZ');m.lo||={i:p.id%97,t:0,yaw:0};m.lo.t+=dt;live(m.rg,m.lo,dt,{sp:mv*4*go*(1-go)*(pit?.42:1.1)*.11*2,sc:s,d:5,lk:sin(t*.4+p.id),bob:1})}
}
