// 사냥: 창을 던지거나 화살을 쏘아 맞히고 손질한다. 멸종위기종과 보호종은 맞지 않는다 (catch.js)
import * as T from './three.min.js'
import {origin} from './world.js'
import {toolMesh} from './gather.js'
import {loot,guard,inf} from './catch.js'
const {sin,cos,min,max,hypot,PI}=Math
const lot=o=>o.lt===undefined?o.lt=loot(o):o.lt,can=(o,bow)=>{const t=lot(o);return t&&(t.by=='shot'||(bow&&t.by=='arrow'))}
const V0=27,VA=46,G=9.8,UP=new T.Vector3(0,1,0)
export class Hunt{
 constructor(w,scene,gat,veg,spaces){Object.assign(this,{w,scene,gat,veg,spaces});this.sp=null;this.ar=[];this.q=new T.Quaternion;this.v=new T.Vector3}
 get bow(){return this.gat.held=='bow'}
 get ready(){return !this.gat.act&&(this.bow?!!this.gat.items.arrow:this.gat.held=='spear'&&!this.sp)}
 get all(){return [...this.gat.wild?.animals||[],...this.gat.life?.animals||[]].filter(o=>!o.dead&&!o.down&&o.y!=null)}
 // 화면 가운데가 가리키는 곳
 point(cam,P){const d=new T.Vector3;cam.getWorldDirection(d);const c=cam.position,ox=c.x+origin.x,oz=c.z+origin.z;const M=this.bow?85:55;let end=M;for(let s=1;s<M;s+=.5)if(c.y+d.y*s<max(-.1,this.w.height(ox+d.x*s,oz+d.z*s))){end=s;break}
  let hit=null;for(const o of this.all){if(!can(o,this.bow))continue;const x=o.x-ox,y=o.y+this.mid(o)-c.y,z=o.z-oz,s=x*d.x+y*d.y+z*d.z;if(s<1||s>end+1.5)continue;if(hypot(x-d.x*s,y-d.y*s,z-d.z*s)<inf(o).R*.7+.14+s*.01){end=s;hit=o}}return {x:ox+d.x*end,y:c.y+d.y*end,z:oz+d.z*end,o:hit}}
 mid(o){const a=inf(o);return a.form=='quad'?a.p.H*.72:a.form=='soar'||a.form=='batfly'?0:a.R*.8}
 // 던질 만한 사냥감이 앞에 있는지
 prey(P,C){let b=null,bd=this.bow?48:32;for(const o of this.all){const d=hypot(o.x-P.x,o.z-P.z,o.y-P.y),f=inf(o).form;if(!(d<bd)||this.gat.hid(o)||!(can(o,this.bow)||(guard(o.k)&&f!='gecko'&&f!='skink'&&o.y>-.2)))continue;const a=Math.atan2(o.x-P.x,o.z-P.z)-C.yaw;if(cos(a)>.9){bd=d;b=o}}return b}
 throw(P,C){if(!this.ready||P.mode!='walk'||P.s==2||P.rl)return false;P.yaw=C.yaw;this.gat.act={t:0,d:this.bow?.5:.6,g:{k:'throw',bow:this.bow},hit:false};return true}
 release(P,C,cam){const bow=this.bow,v0=bow?VA:V0,t=this.point(cam,P);if(t.o?.v){const q=hypot(t.x-P.x,t.z-P.z)/v0*t.o.v;t.x+=sin(t.o.yaw)*q;t.z+=cos(t.o.yaw)*q}const r=.34,x=P.x-cos(C.yaw)*r+sin(C.yaw)*.3,z=P.z+sin(C.yaw)*r+cos(C.yaw)*.3,y=P.y+(P.s?1.15:1.65),d=max(1,hypot(t.x-x,t.y-y,t.z-z)),k=d/v0,s={x,y,z,vx:(t.x-x)/k,vy:(t.y-y)/k+.5*G*k,vz:(t.z-z)/k,t:0,bow,q:new T.Quaternion};if(bow){this.gat.drop('arrow');s.m=toolMesh('arrow');this.ar.push(s)}else{s.m=this.m||=toolMesh('spear');this.sp=s}this.scene.add(s.m)}
 tree(x,y,z){for(const c of this.veg.colliders){if(!(c[2]>0))continue;if(hypot(c[0]-x,c[1]-z)<c[2]*.9&&(!c[3]||y<c[3].y+(c[3].t==3?1.2:5)))return true}return this.spaces?.solid(x,y,z)||this.gat.homes?.solid(x,y,z)}
 update(dt,P){for(const o of this.gat.life?.animals||[])if(o.down)this.gat.life.fall(o,dt);if(this.sp)this.step(this.sp,dt,P);for(const s of this.ar){this.step(s,dt,P);if(s.on&&!s.out&&hypot(s.x-P.x,s.z-P.z)<1.7&&P.mode=='walk'){s.out=1;if(this.gat.put('arrow',1))this.gat.say('화살을 주웠습니다',1000)}if(s.on&&(s.t>150||hypot(s.x-P.x,s.z-P.z)>110))s.out=1;if(s.out)this.scene.remove(s.m)}this.ar=this.ar.filter(s=>!s.out)}
 step(s,dt,P){s.t+=dt
  if(!s.on){const n=4;for(let i=0;i<n&&!s.on;i++){const h=dt/n;s.vy-=G*h;s.x+=s.vx*h;s.y+=s.vy*h;s.z+=s.vz*h;const g=this.w.height(s.x,s.z)
    for(const o of this.all){if(!can(o,s.bow))continue;if(hypot(o.x-s.x,o.y+this.mid(o)-s.y,o.z-s.z)<inf(o).R*.62+(s.bow?.2:.14)){this.hit(o,s,P);break}}
    if(s.on)break;if(s.y<max(g,-.15)){s.on=1;s.y=max(g,-.15)+.02;this.fear(s.x,s.z,9)}else if(s.t>.05&&this.tree(s.x,s.y,s.z))s.on=1;else if(s.t>6)s.on=1}
   s.q.setFromUnitVectors(UP,this.v.set(s.vx,s.vy,s.vz).normalize())}
  const l=s.on?s.bow?.55:1.2:0;this.v.set(s.vx,s.vy,s.vz).normalize();s.m.visible=true;s.m.quaternion.copy(s.q);s.m.position.set(s.x-origin.x-this.v.x*l,s.y-this.v.y*l,s.z-origin.z-this.v.z*l)
  // 너무 멀어지거나 오래 두면 가방으로 돌아온다. 창을 영영 잃지 않게
  if(!s.bow&&s.on&&(s.t>120||hypot(s.x-P.x,s.z-P.z)>90||P.mode=='fly'||P.mode=='boat'))this.back('창을 챙겼습니다')}
 back(msg){this.sp=null;if(this.m)this.scene.remove(this.m);if(msg)this.gat.say(msg,1500)}
 fear(x,z,r){for(const o of this.gat.wild.animals)if(hypot(o.x-x,o.z-z)<r)o.scare=max(o.scare||0,5)}
 hit(o,s,P){const a=lot(o),n=inf(o).n;o.hp=(o.hp??a.hp)-1;s.on=1;const g=this.w.height(s.x,s.z);s.x-=s.vx*.02;s.z-=s.vz*.02;s.y=max(g,-.15)+.02;s.vx*=.2;s.vz*=.2;s.vy=-6;s.q.setFromUnitVectors(UP,this.v.set(s.vx,s.vy,s.vz).normalize());this.fear(o.x,o.z,26);this.snd?.('fall')
  if(o.hp>0&&o.k=='pig'){o.hurt=1;o.rage=10;this.gat.say('다친 멧돼지가 달려듭니다. 구르거나 나무 위로 피하세요',3000)}else if(o.hp>0){o.scare=14;o.hurt=1;this.gat.say(`맞혔습니다. 다친 ${n}${jo(n,'이','가')} 달아납니다`,2200)}else{o.down=1;o.scare=0;if(o.a&&(o.up||o.fly)){o.up=0;this.gat.wild.pose(o,false)}this.gat.say(`${n}${jo(n,'을','를')} 잡았습니다. 가까이 가서 손질하세요`,2800)}}
 // 쓰러진 사냥감
 body(P){let b=null,bd=2.1;for(const o of[...this.gat.wild?.animals||[],...this.gat.life?.animals||[]])if(o.down&&!o.dead){const d=hypot(o.x-P.x,o.z-P.z)-min(1,inf(o).R*.4);if(d<bd&&this.gat.clear(P,o.x,o.y??P.y,o.z,.6)){bd=d;b=o}}return b}
 skin(o){const got=[];for(const[k,n]of Object.entries(lot(o).get)){const m=this.gat.put(k,n);if(m)got.push([k,m])}if(!got.length){this.gat.say('가방이 가득 찼습니다. Q로 열어 비워 주세요');return}(o.a?this.gat.wild:this.gat.life).kill(o);this.gat.quest?.hit('hunted');this.gat.got(got)}
}
export const jo=(s,a,b)=>(s.charCodeAt(s.length-1)-0xac00)%28?a:b
