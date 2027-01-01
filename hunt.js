// 육지 사냥: 창을 던져 맞히고 손질한다. 사냥할 수 있는 것은 사람이 들여온 외래 동물 네 종뿐이다
import * as T from './three.min.js'
import {origin} from './world.js'
import {toolMesh} from './gather.js'
const {sin,cos,min,max,hypot,PI}=Math
// hp: 맞혀야 하는 횟수, get: 손질하면 얻는 것
export const GAME={rusa:{hp:2,get:{meat:4,hide:2}},pig:{hp:2,get:{meat:4,hide:1}},rabbit:{hp:1,get:{meat:1,hide:1}},turkey:{hp:1,get:{meat:2}}}
const V0=27,G=9.8,UP=new T.Vector3(0,1,0)
export class Hunt{
 constructor(w,scene,gat,veg,spaces){Object.assign(this,{w,scene,gat,veg,spaces});this.sp=null;this.q=new T.Quaternion;this.v=new T.Vector3}
 get ready(){return this.gat.held=='spear'&&!this.sp&&!this.gat.act}
 // 화면 가운데가 가리키는 곳
 point(cam,P){const d=new T.Vector3;cam.getWorldDirection(d);const c=cam.position,ox=c.x+origin.x,oz=c.z+origin.z;let end=55;for(let s=1;s<55;s+=.5)if(c.y+d.y*s<max(-.1,this.w.height(ox+d.x*s,oz+d.z*s))){end=s;break}
  let hit=null;for(const o of this.gat.wild.animals){if(!GAME[o.k]||o.down||o.dead)continue;const x=o.x-ox,y=o.y+this.mid(o)-c.y,z=o.z-oz,s=x*d.x+y*d.y+z*d.z;if(s<1||s>end+1.5)continue;if(hypot(x-d.x*s,y-d.y*s,z-d.z*s)<o.a.R*.7+.12+s*.008){end=s;hit=o}}return {x:ox+d.x*end,y:c.y+d.y*end,z:oz+d.z*end,o:hit}}
 mid(o){return o.a.form=='quad'?o.a.p.H*.72:o.a.R*.8}
 // 던질 만한 사냥감이 앞에 있는지
 prey(P,C){let b=null,bd=32;for(const o of this.gat.wild?.animals||[]){if(!GAME[o.k]||o.down||o.dead||!(o.d<bd))continue;const a=Math.atan2(o.x-P.x,o.z-P.z)-C.yaw;if(cos(a)>.9){bd=o.d;b=o}}return b}
 throw(P,C){if(!this.ready||P.mode!='walk'||P.s==2||P.rl)return false;P.yaw=C.yaw;this.gat.act={t:0,d:.6,g:{k:'throw'},hit:false};return true}
 release(P,C,cam){const t=this.point(cam,P);if(t.o?.v){const q=hypot(t.x-P.x,t.z-P.z)/V0*t.o.v;t.x+=sin(t.o.yaw)*q;t.z+=cos(t.o.yaw)*q}const r=.34,x=P.x-cos(C.yaw)*r+sin(C.yaw)*.3,z=P.z+sin(C.yaw)*r+cos(C.yaw)*.3,y=P.y+(P.s?1.15:1.65),d=max(1,hypot(t.x-x,t.y-y,t.z-z)),k=d/V0;const m=this.m||=toolMesh('spear');this.scene.add(m);this.sp={x,y,z,vx:(t.x-x)/k,vy:(t.y-y)/k+.5*G*k,vz:(t.z-z)/k,t:0}}
 tree(x,y,z){for(const c of this.veg.colliders){if(!(c[2]>0))continue;if(hypot(c[0]-x,c[1]-z)<c[2]*.9&&(!c[3]||y<c[3].y+(c[3].t==3?1.2:5)))return true}return this.spaces?.solid(x,y,z)}
 update(dt,P){const s=this.sp;if(!s)return;s.t+=dt
  if(!s.on){const n=4;for(let i=0;i<n&&!s.on;i++){const h=dt/n;s.vy-=G*h;s.x+=s.vx*h;s.y+=s.vy*h;s.z+=s.vz*h;const g=this.w.height(s.x,s.z)
    for(const o of this.gat.wild.animals){if(!GAME[o.k]||o.down||o.dead)continue;if(hypot(o.x-s.x,o.y+this.mid(o)-s.y,o.z-s.z)<o.a.R*.62+.14){this.hit(o,s,P);break}}
    if(s.on)break;if(s.y<max(g,-.15)){s.on=1;s.y=max(g,-.15)+.02;this.fear(s.x,s.z,9)}else if(s.t>.05&&this.tree(s.x,s.y,s.z))s.on=1;else if(s.t>6)s.on=1}
   this.q.setFromUnitVectors(UP,this.v.set(s.vx,s.vy,s.vz).normalize())}
  const l=s.on?1.2:0;this.v.set(s.vx,s.vy,s.vz).normalize();this.m.visible=true;this.m.quaternion.copy(this.q);this.m.position.set(s.x-origin.x-this.v.x*l,s.y-this.v.y*l,s.z-origin.z-this.v.z*l)
  // 너무 멀어지거나 오래 두면 가방으로 돌아온다. 창을 영영 잃지 않게
  if(s.on&&(s.t>120||hypot(s.x-P.x,s.z-P.z)>90||P.mode=='fly'||P.mode=='boat'))this.back('창을 챙겼습니다')}
 back(msg){this.sp=null;if(this.m)this.scene.remove(this.m);if(msg)this.gat.say(msg,1500)}
 fear(x,z,r){for(const o of this.gat.wild.animals)if(hypot(o.x-x,o.z-z)<r)o.scare=max(o.scare||0,5)}
 hit(o,s,P){const a=GAME[o.k],n=o.a.n;o.hp=(o.hp??a.hp)-1;s.on=1;const g=this.w.height(s.x,s.z);s.x-=s.vx*.02;s.z-=s.vz*.02;s.y=max(g,-.15)+.02;s.vx*=.2;s.vz*=.2;s.vy=-6;this.q.setFromUnitVectors(UP,this.v.set(s.vx,s.vy,s.vz).normalize());this.fear(o.x,o.z,26);this.snd?.('fall')
  if(o.hp>0){o.scare=14;o.hurt=1;this.gat.say(`맞혔습니다. 다친 ${n}${jo(n,'이','가')} 달아납니다`,2200)}else{o.down=1;o.scare=0;if(o.up){o.up=0;this.gat.wild.pose(o,false)}this.gat.say(`${n}${jo(n,'을','를')} 잡았습니다. 가까이 가서 손질하세요`,2800)}}
 // 쓰러진 사냥감
 body(P){let b=null,bd=2.1;for(const o of this.gat.wild?.animals||[])if(o.down){const d=hypot(o.x-P.x,o.z-P.z)-o.a.R*.4;if(d<bd){bd=d;b=o}}return b}
 skin(o){const got=[];for(const[k,n]of Object.entries(GAME[o.k].get)){const m=this.gat.put(k,n);if(m)got.push([k,m])}if(!got.length){this.gat.say('가방이 가득 찼습니다. Q로 열어 비워 주세요');return}this.gat.wild.kill(o);this.gat.got(got)}
}
export const jo=(s,a,b)=>(s.charCodeAt(s.length-1)-0xac00)%28?a:b
