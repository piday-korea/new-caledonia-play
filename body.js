// 체력: 추락, 들짐승과 상어, 독, 숨, 사이클론으로 줄고 음식과 약, 잠, 모닥불로 찬다. 0이 되면 체크포인트 집에서 깨어난다
const {min,max,abs,hypot}=Math,$=i=>document.getElementById(i)
// 건드리면 다치는 바다 생물: 깎이는 양, 안내
const STING={stonefish:[.35,'스톤피시의 독가시에 찔렸습니다'],lionfish:[.18,'쏠배감펭의 독가시에 찔렸습니다'],cone:[.28,'청자고둥의 독침에 쏘였습니다'],crown:[.14,'악마불가사리의 가시에 찔렸습니다'],bluespot:[.16,'푸른점가오리의 꼬리 침에 쏘였습니다'],jelly:[.04,'해파리에 쏘였습니다']}
// 사람에게 덤빌 수 있는 상어: 깎이는 양, 가까이 머문 시간(초)
const BITE={tigershark:[.4,2.5,24],greyreef:[.2,14,9],bullshark:[.42,5,22]}
// 떨어진 속도(m/s)를 체력으로: 4m까지는 괜찮고 22m면 0이 된다
export const crash=v=>max(0,(v-9.4)/12.6)
export class Body{
 constructor(P,gat,o){Object.assign(this,{P,gat,...o});P.hp??=1;P.air=1;this.q=99;this.out=0;this.fl=0}
 hurt(d,why,quiet){const P=this.P;if(!(d>0)||this.out||this.busy())return false;P.hp=max(0,P.hp-d);this.q=0;this.why=why;if(!quiet){this.fl=min(1,.45+d*1.3);this.C.dip=max(this.C.dip,.12+d*.25);this.snd('fall');if(why&&P.hp>0)this.say(why,2600)}if(P.hp<=0){this.out=1;this.faint(why)}return true}
 heal(d){this.P.hp=min(1,this.P.hp+d)}
 fell(v,wet){const P=this.P,d=wet?max(0,(v-19)/26):crash(v)*(P.rl?.5:1);if(d>.02)this.hurt(d,wet?'수면에 세게 부딪혔습니다':'높은 곳에서 떨어졌습니다')}
 tick(dt,storm){const P=this.P;this.q+=dt;if(this.fl>0){this.fl=max(0,this.fl-dt*1.3)}const e=max(this.fl,P.hp<.25?.28+.1*Math.sin(performance.now()/260):0);if(abs(e-(this.fe||0))>.01||!e&&this.fe){this.fe=e;$('hit').style.opacity=e.toFixed(2)}
  if(this.out)return;const fire=P.mode=='walk'&&this.gat.fireNear(P.x,P.z);if(fire&&this.q>3)this.heal(dt/40);else if(this.q>12&&!P.bf?.sick&&!P.bf?.venom)this.heal(dt/260)
  // 숨
  const u=P.mode=='swim'&&P.y<-1.95;if(u){P.air=max(0,P.air-dt/(P.bf?.swim?140:85));if(P.air<.25&&!this.aw){this.aw=1;this.say('숨이 얼마 남지 않았습니다. 수면으로 올라가세요',2600)}if(!P.air){this.hurt(dt/9,'숨이 막혀 정신을 잃었습니다',1);this.fl=max(this.fl,.35)}}else{P.air=min(1,P.air+dt/3);if(P.air>.5)this.aw=0}
  if(P.bf?.venom>0)this.hurt(dt/190,'독이 퍼져 정신을 잃었습니다',1)
  if(storm)this.hurt(dt/170,'거센 비바람에 지쳐 쓰러졌습니다',1)
  const A=this.gat.wild?.animals||[];for(const o of A){if(o.dead||o.down||o.y==null||!(o.d<26))continue;const s=STING[o.k];if(s){if(o.cs>0){o.cs-=dt;continue}if(P.mode!='swim'&&P.mode!='walk')continue;const h=hypot(o.x-P.x,o.z-P.z),v=o.y-P.y;if(h<.34+min(.4,o.a.R*.6)&&v>-.35&&v<1.5){o.cs=25;this.hurt(s[0],s[1])}continue}
   const b=BITE[o.k];if(!b||o.ctl)continue;if(o.calm>0){o.calm-=dt;continue}if(P.mode!='swim'){o.hunt=0;o.ir=0;continue}if(o.hunt>0){o.hunt-=dt;if(hypot(o.x-P.x,o.y-P.y-.7,o.z-P.z)<1+o.a.p.L*.28){o.hunt=0;o.calm=120;o.ir=0;this.hurt(b[0],`${o.a.n}에게 물렸습니다`)}else if(o.hunt<=0)o.calm=30}else if(o.d<b[2]){o.ir=(o.ir||0)+dt;if(o.ir>b[1]){o.hunt=11;this.say(`${o.a.n}가 다가옵니다. 물 밖으로 나가세요`,3000)}}}}
}
