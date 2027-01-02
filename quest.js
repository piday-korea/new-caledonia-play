// 탐험 수첩: 목표, 진행, 보상
import {ITEMS,ICON} from './gather.js'
import {DISH} from './cook.js'
import {RED} from './catch.js'
// [id, 이름, 설명, 지금 값, 목표 값, 보상 {재료} 또는 '요리법']
const G=(id,n,d,f,m,r)=>({id,n,d,f,m,r})
export const BOOK=[['첫걸음',[
 G('a1','맨손으로 시작하기','땅에서 돌과 나뭇가지를 주워 보세요.',s=>s.n('stone')+s.n('stick'),6,{vine:2}),
 G('a2','첫 도구','Q 가방을 열어 돌도끼를 만드세요.',s=>s.tool('axe'),1,{stick:4}),
 G('a3','나무꾼','돌도끼로 나무를 베어 통나무를 모으세요.',s=>s.n('log'),6,{vine:3}),
 G('a4','불 피우기','가방에서 모닥불을 골라 지으세요.',s=>s.n('b_fire'),1,{fish:2}),
 G('a5','첫 요리','모닥불 앞에서 R을 눌러 재료를 구워 보세요.',s=>s.dish(),1,{salt:2}),
 G('a6','깨끗한 물','은신처 앞 빗물통에서 물통을 채우세요. 비를 맞아도 찹니다.',s=>s.n('water'),1,{f_lime:2}),
 G('a7','바깥에서 보내는 밤','움막이나 통나무집을 짓고 그 안에서 주무세요.',s=>s.n('sleep'),1,{coco:3})]],
['사냥과 채집',[
 G('b1','벌레 박사','곤충을 다섯 마리 잡으세요. 나비는 잠자리채가 필요합니다.',s=>s.n('insect'),5,'gbug'),
 G('b2','기다리는 사냥','올무나 통발로 동물을 잡으세요.',s=>s.n('trapped'),3,{arrow:6}),
 G('b3','명사수','활이나 창으로 동물을 다섯 마리 잡으세요.',s=>s.n('hunted'),5,'smeat'),
 G('b4','도마뱀 친구','도마뱀을 잡아 사육장에 넣으세요.',s=>s.caged(),1,{insect:4}),
 G('b5','새 생명','사육장에서 새끼가 태어나게 하세요.',s=>s.born(),1,{insect:6,f_papaya:2}),
 G('b6','큰손','큰 가방을 만드세요.',s=>s.tool('pack'),1,'bmeat'),
 G('b8','빈집 탐색','마을 건물 안에서 생활용품을 다섯 개 찾으세요.',s=>s.n('home'),5,'frice'),
 G('b9','작은 바다','어항을 짓고 산 물고기를 세 마리 넣으세요. 낚은 물고기가 올라올 때 R을 한 번 더 누르면 산 채로 담습니다.',s=>s.tanked(),3,{insect:5,shell:3}),
 G('b7','월척','낚싯대로 1m가 넘는 물고기를 낚으세요. 배를 타고 깊은 바다로 나가면 잘 걸립니다.',s=>s.n('bigfish'),1,'bcoco')]],
['섬의 요리사',[
 G('c1','요리 입문','요리법을 다섯 가지 알아내세요.',s=>s.dish(),5,{salt:4,f_lime:3}),
 G('c2','섬의 맛','요리법을 열다섯 가지 알아내세요.',s=>s.dish(),15,'bsea'),
 G('c3','부냐','카낙 전통 요리인 부냐를 만드세요. 마을 주민이 실마리를 알려 줍니다.',s=>s.know('bougna'),1,{f_yam:3,coco:3}),
 G('c4','요리책 완성','모든 요리법을 알아내세요.',s=>s.dish(),Object.keys(DISH).length,{hide:6,feather:6})]],
['섬의 기록',[
 G('d1','사진가','도감에 열 종을 기록하세요.',s=>s.photo(),10,{f_mango:3}),
 G('d2','자연학자','도감에 쉰 종을 기록하세요.',s=>s.photo(),50,{hide:3,vine:6}),
 G('d3','카구를 만나다','리비에르 블루 공원에서 카구를 찍으세요.',s=>s.pic('kagu'),1,{torch:3}),
 G('d4','지켜야 할 생명','멸종위기종을 다섯 종 찍으세요.',s=>s.redpic(),5,'papsalad'),
 G('d5','바다의 거인','프로니 만 남쪽 바다에서 혹등고래를 찍으세요.',s=>s.pic('whale'),1,'feast'),
 G('d6','밤의 주인공','밤에 나오는 동물을 다섯 종 찍으세요.',s=>s.nightpic(),5,{torch:4})]],
['끝까지 가 보기',[
 G('e1','섬 여행자','이름난 곳을 다섯 군데 찾아가세요.',s=>s.seen(),5,{coco:3,vine:4}),
 G('e2','바다를 건너서','비행기나 배로 건너가 본섬이 아닌 섬에 발을 디디세요.',s=>s.n('isle'),1,'bougnaf'),
 G('e11','하늘에서 한 걸음','비행기에서 뛰어내려 낙하산으로 내려오세요.',s=>s.n('chute'),1,{med:2}),
 G('e3','가장 높은 곳','몽파니에의 해발 1,500m 위를 걸어서 오르세요.',s=>s.n('peak'),1,'bcoffee'),
 G('e4','깊은 곳','수심 12m까지 잠수하세요.',s=>s.n('deep'),12,'gcrab'),
 G('e5','폭풍을 견디다','사이클론이 지나갈 때까지 지붕 아래에서 버티세요.',s=>s.n('storm'),1,'bbird'),
 G('e6','어둠 속으로','동굴 안쪽의 상자를 찾으세요. 이엥겐, 리푸, 마레, 일데팽 가까이에 있습니다.',s=>s.n('cave'),1,{torch:3,salt:3}),
 G('e7','가라앉은 배','바닷속 난파선의 상자를 여세요. 누메아, 아메데, 부라이, 일데팽, 푸앵디미에 앞바다를 찾아보세요.',s=>s.n('wreck'),1,'gsquid'),
 G('e8','붉은 산의 기억','버려진 니켈 광산의 상자를 찾으세요. 티오와 프로니 만 가까이에 있습니다.',s=>s.n('mine'),1,{stone:10,log:6}),
 G('e9','마을의 손님','카낙 마을을 찾아가 주민과 이야기하세요.',s=>s.n('talk'),1,{f_yam:2,f_taro:2}),
 G('e12','사라진 악어','일데팽의 동굴 앞에 깨진 달팽이 껍데기가 쌓여 있다고 합니다. 밤에 찾아가 무엇이 먹었는지 사진으로 남기세요.',s=>s.pic('meko'),1,{med:3,torch:3}),
 G('e10','온 섬을 돌다','지도의 열일곱 곳을 모두 찾아가세요.',s=>s.seen(),17,'bougnac')]]]
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
export class Quest{
 constructor(x){Object.assign(this,x);let d={};try{d=JSON.parse(localStorage.getItem('nc-quest'))||{}}catch{}this.st=d.st||{};this.done=d.done||{};this.t=0
  const g=this.gat,put=g.put.bind(g),add=g.add.bind(g);g.put=(k,n)=>{const m=put(k,n);if(m)this.hit(k,m);return m};g.add=(k,n)=>{const m=add(k,n);if(m)this.hit(k,m);return m}
  const s=this.st,all=()=>Object.keys(this.found());this.s={n:k=>s[k]||0,tool:k=>+this.gat.tools.includes(k),dish:()=>Object.keys(this.cook.known).filter(k=>this.cook.known[k]!=='hint').length,know:k=>+(this.cook.known[k]>0),caged:()=>this.pets.list.filter(p=>p.c!=null&&!String(p.c).startsWith('pk')).length,tanked:()=>this.tank.list.filter(p=>p.c!=null&&!String(p.c).startsWith('pk')).length,born:()=>this.pets.list.filter(p=>p.born).length,photo:()=>all().length,pic:k=>+!!this.found()[k],redpic:()=>all().filter(k=>k in RED).length,nightpic:()=>all().filter(k=>this.info(k)?.act=='N').length,seen:()=>this.seen().length}}
 save(){try{localStorage.setItem('nc-quest',JSON.stringify({st:this.st,done:this.done}))}catch{}}
 hit(k,n=1){this.st[k]=(this.st[k]||0)+n;this.dirty=1}
 top(k,v){if(v>(this.st[k]||0)){this.st[k]=v;this.dirty=1}}
 ready(q){return q.f(this.s)>=q.m}
 get list(){return BOOK.flatMap(c=>c[1])}
 // 끝낸 목표를 알아채고, 지금 할 일을 화면에 띄운다. 끝낸 표시: 1 보상 전, 2 보상 받음
 tick(dt){this.t-=dt;if(this.t>0)return;this.t=.6;for(const q of this.list)if(!this.done[q.id]&&this.ready(q)){this.done[q.id]=1;this.dirty=1;this.say(`목표 달성: ${q.n}. 수첩에서 보상을 받으세요`,3600);this.snd?.()}
  if(this.dirty){this.dirty=0;this.save()}const n=this.list.filter(q=>this.done[q.id]==1).length,q=this.list.find(q=>!this.done[q.id]),t=(q?`목표: ${q.n}${q.m>1?` ${Math.min(q.m,Math.floor(q.f(this.s)))}/${q.m}`:''}`:'모든 목표를 이루었습니다');if(t!=this.ht){this.ht=t;$('goal').textContent=t}if(n!=this.hn){this.hn=n;$('qn').textContent=n;$('qn').hidden=!n}}
 // 보상은 가방이 가득 차도 받는다
 claim(q){if(this.done[q.id]!=1)return;if(typeof q.r=='string'){this.cook.learn(q.r)}else{const g=this.gat;for(const k in q.r)g.items[k]=(g.items[k]||0)+q.r[k];g.save();g.got(Object.entries(q.r))}this.done[q.id]=2;this.save();this.snd?.();this.draw()}
 open(){this.draw();$('quest').hidden=false}
 draw(){const L=this.list;$('qt').textContent=`탐험 수첩 ${L.filter(q=>this.done[q.id]).length} / ${L.length}`;$('qlist').firstChild.replaceChildren(...BOOK.map(([t,Q])=>{const s=el('section');s.append(el('h3','',t));for(const q of Q){const dn=this.done[q.id],v=Math.min(q.m,Math.floor(q.f(this.s))),a=el('article',dn==2?'fin':dn?'rdy':''),d=el('div');d.append(el('b','',q.n),el('p','',q.d));if(!dn&&q.m>1){const r=el('div','bar'),u=el('u');u.style.width=v/q.m*100+'%';r.append(u);d.append(r,el('small','',`${v} / ${q.m}`))}const w=el('div','rew');if(typeof q.r=='string')w.append(el('span','','요리법: '+DISH[q.r].n));else for(const k in q.r){const i=el('span');i.innerHTML=ICON[k]||'';i.append(`${ITEMS[k].n} ${q.r[k]}`);w.append(i)}d.append(w);a.append(d);if(dn==1){const b=el('button','go','보상 받기');b.onclick=()=>this.claim(q);a.append(b)}else if(dn==2)a.append(el('em','','완료'));s.append(a)}return s}))}
}
