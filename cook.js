// 요리: 물 끓이기, 재료를 섞어 요리법 알아내기, 요리 효과
import {ITEMS,ICON,mixed} from './gather.js'
import {ING,TASTE,gen,idOf,isGen,parse,alias} from './recipe.js'
import {KIN,group} from './kinds.js'
import {PLANTS} from './species.js'
// 재료 무리. 요리법은 무리로 적는다
export const TAG={tuber:['참마, 타로, 카사바',['f_yam','f_taro','f_manioc']],banana:['바나나',['f_banana']],bread:['빵나무 열매',['f_breadfruit']],citrus:['라임이나 귤',['f_lime','f_mandarin']],coco:['코코넛',['coco']],cane:['사탕수수',['f_cane']],vanilla:['바닐라',['f_vanilla']],coffee:['커피 열매',['f_coffee']],papaya:['파파야',['f_papaya']],
 meat:['고기',['meat']],bird:['새고기',['bird']],fish:['물고기',['fish']],crab:['게와 새우',['crab']],shell:['조개와 고둥',['shell']],squid:['오징어와 문어',['squid']],urchin:['성게',['urchin']],cucumber:['해삼',['cucumber']],snail:['달팽이',['snail']],frog:['개구리',['frog']],snake:['바다뱀',['snake']],insect:['곤충',['insect']],salt:['소금',['salt']],rice:['쌀',['rice']],egg:['달걀',['egg']]}
for(const t in TAG)if(KIN[t])TAG[t][1]=group(t)
const used=new Set(Object.values(TAG).flatMap(t=>t[1]));TAG.fruit=['다른 열매',Object.keys(PLANTS).filter(k=>PLANTS[k].eat).map(k=>'f_'+k).filter(k=>!used.has(k))]
const OF={};for(const t in TAG)for(const i of TAG[t][1])OF[i]=t
export const WAY={grill:['굽기','모닥불에 바로 굽습니다'],boil:['끓이기','냄비와 물이 필요합니다'],steam:['잎에 싸서 찌기','묶을 덩굴 1개가 필요합니다'],mix:['버무리기','불에 익히지 않습니다']}
// 효과: run 덜 지침, fast 빨리 달림, swim 빨리 헤엄침, calm 동물이 덜 놀람, climb 나무타기가 쉬움, warm 비바람에 지치지 않음
export const BUFF={run:'지구력',fast:'빠른 발',swim:'물고기 헤엄',calm:'조용한 걸음',climb:'단단한 손',warm:'따뜻한 몸',sick:'배탈',venom:'독'}
// 이름, 방법, 재료, 체력, 효과, 지속 시간(초), 설명, 그림 색
const D=(n,w,c,eat,b,t,d,k)=>({n,w,c:c.split(' '),eat,b,t,d,k})
export const DISH={
 gfish:D('구운 물고기','grill','fish',1,null,0,'가장 간단한 한 끼입니다.','#b06a32'),gmeat:D('구운 고기','grill','meat',1,null,0,'겉은 바삭하고 속은 촉촉합니다.','#7d4222'),gbird:D('새 구이','grill','bird',1,null,0,'기름이 지글지글 흐릅니다.','#a5622e'),
 sfish:D('생선 소금구이','grill','fish salt',1,'swim',240,'소금 한 줌이 맛을 바꿉니다.','#c98d4a'),smeat:D('고기 소금구이','grill','meat salt',1,'fast',240,'사냥꾼이 가장 좋아하는 맛입니다.','#8c4a28'),cbird:D('코코넛 새 꼬치','grill','bird coco',1,'climb',300,'코코넛 과육을 발라 가며 굽습니다.','#d2a05a'),
 gcrab:D('라임 게 구이','grill','crab citrus',1,'swim',300,'새콤한 즙이 게살과 잘 어울립니다.','#d8632e'),gsquid:D('문어 소금구이','grill','squid salt',1,'climb',300,'쫄깃한 다리를 씹을수록 고소합니다.','#b0506a'),gtuber:D('구운 참마와 타로','grill','tuber tuber',1,'run',240,'섬의 밥상에 늘 오르는 뿌리 채소입니다.','#c8a878'),
 gbanana:D('코코넛 바나나 구이','grill','banana coco',1,'fast',240,'달콤한 냄새가 멀리까지 퍼집니다.','#e0b848'),gbread:D('빵나무 열매 구이','grill','bread',1,'run',180,'갓 구운 빵 같은 냄새가 납니다.','#b8a058'),gsnail:D('달팽이 구이','grill','snail salt',1,'calm',300,'느린 걸음을 닮아 발소리가 가벼워집니다.','#8a7048'),
 gbug:D('곤충 볶음','grill','insect insect salt',.8,'calm',360,'바삭바삭합니다. 생각보다 맛있습니다.','#6c5a28'),gfrog:D('개구리 다리 구이','grill','frog salt',1,'climb',240,'프랑스 사람들이 즐겨 먹는 재료입니다.','#90a050'),
 bfish:D('생선 타로국','boil','fish tuber',1,'warm',360,'뭉근히 끓인 국물이 몸을 데웁니다.','#c0a878'),bcoco:D('코코넛 생선 스튜','boil','fish coco citrus',1,'swim',480,'코코넛 밀크에 생선을 익히고 라임을 짜 넣습니다.','#e8dcb8'),bmeat:D('사냥꾼 스튜','boil','meat tuber salt',1,'fast',480,'푹 익은 고기가 저절로 풀어집니다.','#8a5230'),
 bbird:D('새고기 국','boil','bird tuber',1,'warm',360,'감기 기운이 달아나는 맑은 국입니다.','#d8c088'),bshell:D('조개탕','boil','shell salt',1,'swim',300,'바다를 그대로 담은 국물입니다.','#b8c0b0'),bsea:D('석호 해물탕','boil','crab shell fish',1,'swim',600,'석호에서 난 것을 한 냄비에 담았습니다.','#d87848'),
 bcrab:D('코코넛 게 스튜','boil','crab coco',1,'climb',420,'껍데기에서 우러난 국물이 진합니다.','#e09858'),bcoffee:D('숲 커피','boil','coffee coffee',.5,'run',480,'숲 그늘에서 자란 커피를 진하게 끓입니다.','#4a2c18'),bpudding:D('바닐라 코코넛 푸딩','boil','vanilla coco cane',1,'run',600,'바닐라 향이 은은한 달콤한 후식입니다.','#f0e0b0'),
 burchin:D('성게 죽','boil','urchin tuber',1,'swim',420,'노란 성게알을 아낌없이 넣습니다.','#e0a030'),bcuc:D('해삼 조림','boil','cucumber salt',1,'calm',420,'오독오독 씹히는 바다의 맛입니다.','#5c4838'),bjam:D('열매 잼','boil','fruit fruit cane',.7,'fast',360,'여러 열매를 사탕수수 즙에 졸입니다.','#b03048'),bsnake:D('바다뱀탕','boil','snake citrus',1,'warm',480,'용감한 사람만 끓이는 탕입니다.','#788868'),
 bougna:D('부냐','steam','bird tuber coco',1,'run',900,'뉴칼레도니아를 대표하는 카낙 전통 요리. 고기와 뿌리 채소에 코코넛 밀크를 부어 바나나잎에 싸고, 달군 돌로 땅속에서 익힙니다.','#6c8a3a'),bougnaf:D('생선 부냐','steam','fish tuber coco',1,'swim',900,'바닷가 마을에서는 생선으로 부냐를 만듭니다.','#5c8a5a'),bougnac:D('게 부냐','steam','crab tuber coco',1,'climb',900,'게와 바닷가재를 넣은 귀한 부냐입니다.','#a86a3a'),feast:D('잔치 부냐','steam','bird tuber banana coco',1,'fast',1200,'귀한 손님이 올 때 바나나까지 넣어 넉넉하게 준비합니다.','#8aa040'),bougnam:D('사슴 부냐','steam','meat tuber coco',1,'warm',900,'사슴고기를 오래 쪄서 부드럽게 만듭니다.','#7a5a34'),
 omelet:D('오믈렛','grill','egg salt',1,'fast',300,'프라이팬이 있으면 더 좋은 포슬포슬한 달걀 요리입니다.','#f0c840'),frice:D('달걀 볶음밥','grill','rice egg',1,'run',420,'고슬고슬한 밥에 달걀을 입혀 볶습니다.','#e8c870'),pancake:D('바나나 팬케이크','grill','egg banana',1,'fast',360,'으깬 바나나와 달걀만으로 부칩니다.','#d89a48'),crice:D('코코넛 밥','boil','rice coco',1,'warm',480,'물 대신 코코넛 밀크를 넣어 지은 밥입니다.','#f4f0e4'),porridge:D('생선 죽','boil','rice fish',1,'warm',540,'속이 편안해지는 부드러운 죽입니다.','#e0d8c0'),
 salad:D('코코넛 생선 샐러드','mix','fish citrus coco',1,'swim',420,'라임즙에 생선을 재우고 코코넛 밀크를 넣는, 태평양 섬에서 널리 먹는 요리입니다.','#f0ece0'),papsalad:D('파파야 샐러드','mix','papaya citrus',.8,'run',300,'아삭한 파파야에 라임을 뿌립니다.','#e8984a'),fsalad:D('섬 과일 모둠','mix','fruit fruit banana',.9,'fast',240,'제철 열매를 듬뿍 담았습니다.','#d85a6a')}
for(const k in DISH){const q=DISH[k];ITEMS['d_'+k]={n:q.n,eat:q.eat,b:q.b,t:q.t}}
ITEMS.mush={n:'정체불명의 죽',eat:.15}
// 저절로 만들어진 요리를 가방 물건으로 올린다. 이름표(id)에 방법과 재료가 다 들어 있어 저장에서도 되살아난다
export function reg(id){if(ITEMS[id])return true;const v=/^v_([a-z]+)_(.+)$/.exec(id);if(v){const q=DISH[v[1]],s=v[2].split('.');if(!q||!s.every(k=>ING[k]))return false;ITEMS[id]={n:alias(q.n,s),eat:q.eat,b:q.b,t:q.t};ICON[id]=ICON['d_'+v[1]];return true}const q=isGen(id)&&gen(id);if(!q)return false;ITEMS[id]={n:q.n,eat:q.eat,b:q.b,t:q.t,r:q.r};ICON[id]=mixed(q.base,q.top);return true}
// 고른 재료가 요리법과 정확히 맞는지
export function match(way,sel){const t=sel.map(i=>OF[i]||'?').sort().join(' ');return Object.keys(DISH).find(k=>DISH[k].w==way&&[...DISH[k].c].sort().join(' ')==t)}
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},ic=k=>{const d=el('div','ic');d.innerHTML=ICON[k]||'';return d}
const WATER={fresh:'깨끗한 물',raw:'강물',sea:'바닷물'}
export class Cook{
 constructor(gat,P,say){Object.assign(this,{gat,P,say});try{this.known=JSON.parse(localStorage.getItem('nc-dish'))||{}}catch{this.known={}}try{this.own=JSON.parse(localStorage.getItem('nc-dish2'))||{}}catch{this.own={}}for(const k in this.own)if(!reg(k))delete this.own[k];for(const k in gat.items)if(/^[gv][a-z]?_/.test(k)&&!reg(k))delete gat.items[k];this.way='grill';this.sel=[];P.bf=P.bf||{}}
 // 보상이나 이야기로 배운 요리법. 아직 만들어 본 것은 아니다
 learn(k){if(!this.known[k]){this.known[k]='hint';this.save()}this.say(`요리법을 배웠습니다: ${DISH[k].n}`,2600)}
 // 요리책: 아직 모르는 요리법 하나를 배운다
 study(){const L=Object.keys(DISH).filter(k=>!this.known[k]);if(!L.length)return false;this.learn(L[Math.random()*L.length|0]);return true}
 save(){try{localStorage.setItem('nc-dish',JSON.stringify(this.known));localStorage.setItem('nc-dish2',JSON.stringify(this.own))}catch{}}
 get water(){const b=this.gat.bottle;return b.q?`${WATER[b.t]} ${b.q}/3`:'비어 있음'}
 // 먹기: 체력과 효과
 eat(k){const a=ITEMS[k],P=this.P;if(!a.b&&P.st>.99&&P.hp>.99)return this.say('체력이 가득합니다',1600);this.gat.drop(k);P.st=Math.min(1,P.st+a.eat);P.hp=Math.min(1,P.hp+a.eat*.6);P.tired=false;if(a.b){P.bf[a.b]=a.t;delete P.bf.sick;this.say(`${a.n}: ${BUFF[a.b]} ${Math.round(a.t/60)}분`,2600)}if(Math.random()<(k=='mush'?.4:a.r||0))this.sick()}
 sick(){this.P.bf={sick:60};this.say('배탈이 났습니다. 잠시 체력이 천천히 찹니다',2600)}
 drink(){const b=this.gat.bottle,P=this.P;if(!b.q)return;if(b.t=='sea')return this.say('바닷물은 마실 수 없습니다. 모닥불에서 끓이면 소금을 얻습니다',2600);b.q--;if(b.t=='raw'){P.st=Math.min(1,P.st+.3);if(Math.random()<.5)this.sick();else this.say('강물을 마셨습니다. 끓여 마시는 편이 안전합니다',2200)}else{P.st=Math.min(1,P.st+.6);P.tired=false;this.say('시원합니다',1200)}if(!b.q)b.t=null;this.gat.save()}
 boil(){const b=this.gat.bottle;if(b.t=='sea'){const n=this.gat.put('salt',b.q);if(!n)return this.say('가방이 가득 찼습니다',1600);this.gat.bottle={q:0,t:null};this.say(`소금 ${n} 획득`,2000)}else if(b.t=='raw'){b.t='fresh';this.say('물을 끓였습니다. 이제 안심하고 마실 수 있습니다',2200)}this.gat.save();this.draw()}
 tick(dt){const P=this.P,s=[];for(const k in P.bf){P.bf[k]-=dt;if(P.bf[k]<=0){delete P.bf[k];continue}s.push(`${BUFF[k]} ${P.bf[k]>=60?Math.ceil(P.bf[k]/60)+'분':Math.ceil(P.bf[k])+'초'}`)}const t=s.join('  ');if(t!=this.ht){this.ht=t;$('buf').textContent=t}}
 open(){this.sel=this.sel.filter(i=>this.gat.items[i]);this.res=null;this.draw();$('cook').hidden=false}
 can(){const g=this.gat;if(!this.sel.length)return '재료를 골라 주세요';if(this.way=='boil'&&!g.tools.includes('pot'))return '냄비가 필요합니다';if(this.way=='boil'&&(!g.bottle.q||g.bottle.t=='sea'))return '물통에 물이 필요합니다';if(this.way=='steam'&&!g.items.vine)return '묶을 덩굴이 필요합니다';return ''}
 go(){if(this.can())return;const g=this.gat,k=match(this.way,this.sel),id=k?alias(DISH[k].n,this.sel)==DISH[k].n?'d_'+k:`v_${k}_${[...this.sel].sort().join('.')}`:idOf(this.way,this.sel),nw=k?!(this.known[k]>0):!this.own[id];reg(id);for(const i of this.sel)g.drop(i);if(this.way=='steam')g.drop('vine');if(this.way=='boil'&&!--g.bottle.q)g.bottle.t=null;const two=this.way=='grill'&&g.tools.includes('fry')?2:1;g.items[id]=(g.items[id]||0)+two;g.save();if(k)this.known[k]=(+this.known[k]||0)+1;else this.own[id]=(this.own[id]||0)+1;this.save();this.res={id,nw};this.sel=[];this.onmade?.(k||id,nw);this.draw()}
 // 직접 만든 요리에 드는 재료가 가방에 다 있는지
 refill(id){const{sel}=parse(id),g=this.gat.items,n={};for(const k of sel){n[k]=(n[k]||0)+1;if((g[k]||0)<n[k])return null}return sel}
 fill(k){const g=this.gat.items,use={},s=[];for(const t of DISH[k].c){const i=TAG[t][1].find(i=>(g[i]||0)>(use[i]||0));if(!i)return null;use[i]=(use[i]||0)+1;s.push(i)}return s}
 draw(){const g=this.gat,btn=(t,f,c,dis)=>{const b=el('button',c||'',t);b.onclick=f;b.disabled=!!dis;return b},left=$('pan');const n=Object.keys(this.known).filter(k=>this.known[k]!=='hint').length
  $('ckt').textContent='요리'
  const ways=el('div','ways');for(const w in WAY)ways.append(btn(WAY[w][0],()=>{this.way=w;this.res=null;this.draw()},w==this.way?'on':''))
  const slots=el('div','slots');for(let i=0;i<4;i++){const k=this.sel[i],b=btn('',()=>{if(k){this.sel.splice(i,1);this.draw()}},k?'':'no');if(k){b.append(ic(k));b.setAttribute('aria-label',ITEMS[k].n+' 빼기')}slots.append(b)}
  const why=this.can(),go=btn(why||'요리하기',()=>this.go(),'go',why),out=el('div','res');if(this.res){const r=this.res,a=ITEMS[r.id],d=DISH[r.id.split('_')[1]],q=isGen(r.id)&&gen(r.id);out.append(ic(r.id),el('div'));out.lastChild.append(el('b','',(r.nw?(d?'새 요리법! ':'새 요리! '):'')+a.n),el('p','',q?`${TASTE[q.q]}. ${q.d}${q.b?` (${BUFF[q.b]} ${Math.round(q.t/6)/10}분)`:''}`:d?d.d+(d.b?` (${BUFF[d.b]} ${Math.round(d.t/60)}분)`:''):''))}
  const pan=el('div','grid');const use={};for(const i of this.sel)use[i]=(use[i]||0)+1;const L=Object.keys(ITEMS).filter(k=>g.items[k]&&ING[k]);for(const k of L){const m=g.items[k]-(use[k]||0),b=btn('',()=>{if(this.sel.length<4&&m>0){this.sel.push(k);this.res=null;this.draw()}},'cell',m<1||this.sel.length>3);b.append(ic(k),el('b','',`${ITEMS[k].n} ${m}`));pan.append(b)}if(!L.length)pan.append(el('p','','요리할 재료가 없습니다. 열매를 따거나 물고기를 잡아 오세요.'))
  const wt=el('div','wt'),b=g.bottle;wt.append(ic('bottle'),el('span','',`물통: ${this.water}`));if(b.q&&b.t!='fresh')wt.append(btn(b.t=='sea'?'끓여서 소금 만들기':'끓이기',()=>this.boil(),'sm',!g.tools.includes('pot')))
  left.replaceChildren(ways,el('p','tip',WAY[this.way][1]),slots,go,...(this.res?[out]:[]),wt,el('h3','','가진 재료'),pan)
  const ks=Object.keys(DISH).sort((a,b)=>!!this.known[b]-!!this.known[a]);const own=Object.keys(this.own).reverse();$('recipes').replaceChildren(el('h3','',`직접 만든 요리 ${own.length}`),...(own.length?own.slice(0,this.all?own.length:8).map(id=>{const q=gen(id),f=this.refill(id),a=el('article'),d=el('div');d.append(el('b','',q.n),el('p','',`${WAY[q.w][0]}: ${q.sel.map(k=>ING[k].s).join(' + ')} / ${TASTE[q.q]}${q.b?`, ${BUFF[q.b]} ${Math.round(q.t/6)/10}분`:''}`));a.append(ic(id),d,btn(f?'재료 담기':'재료 부족',()=>{this.way=q.w;this.sel=f;this.res=null;this.draw();$('cook').querySelector('.two').scrollTop=0},'go',!f));return a}):[el('p','tip','어떤 재료를 섞어도 요리가 됩니다. 마음껏 섞어 보세요.')]),...(own.length>8?[btn(this.all?'접기':`모두 보기 (${own.length})`,()=>{this.all=!this.all;this.draw()},'sm')]:[]),el('h3','',`이름난 요리 ${n} / ${ks.length}`),...ks.map(k=>{const r=DISH[k],kn=this.known[k],a=el('article'),d=el('div');if(kn){const f=this.fill(k);d.append(el('b','',r.n),el('p','',`${WAY[r.w][0]}: ${r.c.map(t=>TAG[t][0]).join(' + ')}${r.b?` / ${BUFF[r.b]} ${Math.round(r.t/60)}분`:''}`));a.append(ic('d_'+k),d,btn(f?'재료 담기':'재료 부족',()=>{this.way=r.w;this.sel=f;this.res=null;this.draw();$('cook').querySelector('.two').scrollTop=0},'go',!f))}else{a.className='unk';const q=el('div','ic','?');d.append(el('b','','알아내지 못한 요리'),el('p','',`${WAY[r.w][0]}. ${r.c.length}가지 재료 가운데 하나는 ${TAG[r.c[r.c.length>1?k.length%r.c.length:0]][0]}`));a.append(q,d)}return a}))}
}
