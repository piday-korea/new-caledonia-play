// 무엇으로 잡는지, 잡으면 무엇을 얻는지, 무엇을 잡을 수 없는지
import {WILD} from './species.js'
import {ANIMALS} from './places.js'
import {named,FAMK} from './kinds.js'
import {radius} from './life.js'
// 국제 멸종위기 등급(IUCN 적색목록)이 취약(VU) 이상인 종. 등급을 직접 확인하지 못한 종은 빈칸
export const GRADE={VU:'취약',EN:'위기',CR:'위급'}
export const RED={kagu:'EN',hornpara:'VU',ouveapara:'',redpara:'',crowhoney:'CR',ornate:'VU',notopteris:'EN',wattled:'EN',crested2:'VU',chahoua:'VU',sarasin:'VU',bavayia:'EN',dierogekko:'EN',loyalskink:'VU',terror:'CR',
 dugong:'VU',manta:'VU',coconutcrab:'VU',bulime:'VU',blacktip:'VU',whitetip:'VU',greyreef:'EN',zebra:'EN',bullshark:'VU',eagleray:'',bumphead:'VU',napoleon:'EN',pineapple:'EN'}
// 멸종위기 등급은 아니지만 이곳에서 보호하는 동물과, 주인이 있는 동물
const LAW=['turtle','whale','spinner','bottlenose','kogia','tigershark','nautilus','triton'],OWNED=['dog','cat']
export const red=k=>k in RED
export function guard(k){return k=='meko'?'세상에 남은 마지막 한 마리입니다':red(k)?'멸종위기종이라 사냥할 수 없습니다':LAW.includes(k)?'보호종이라 사냥할 수 없습니다':OWNED.includes(k)?'마을에서 기르는 동물입니다':null}
const FORM={kagu:'ground',notou:'ground',crow:'ground',bat:'batfly',krait:'snake'}
const info={};export const inf=o=>o.a||(info[o.k]||={...ANIMALS[o.k],R:radius[o.k],form:FORM[o.k]||'big',p:{L:radius[o.k]*1.4}})
const TOXIC=['puffer','boxfish','stonefish','cone','crown','jelly','uproot','nudi','anemone','star','cushion','bluestar','centipede']
const QUAD={rusa:[2,{meat:4,hide:2}],pig:[2,{meat:4,hide:1}],cow:[3,{meat:6,hide:3}],horse:[3,{meat:5,hide:3}],goat:[2,{meat:3,hide:1}],rabbit:[1,{meat:1,hide:1}],rat:[1,{meat:1}]}
const SEA={clam:['hand',{shell:2}],shell:['hand',{shell:1}],cowrie:['hand',{shell:1}],cucumber:['hand',{cucumber:1}],urchin:['hand',{urchin:1}],lobster:['hand',{crab:2}],octopus:['spear',{squid:2}],squid:['spear',{squid:1}]}
// by: hand 맨손, net 잠자리채, spear 창(물속), shot 창이나 화살, arrow 화살만, pet 사육장
// 무엇으로 잡고 무엇이 나오는지. 나오는 것은 kinds.js가 그 종의 이름(사슴고기, 나비)으로 바꾼다
export function loot(o){const t=raw(o);return t?.get?{...t,get:named(o.k,t.get)}:t}
function raw(o){const k=o.k,a=inf(o),f=a.form,p=a.p||{},L=p.L||p.S||.1;if(guard(k)&&f!='gecko'&&f!='skink')return null
 if(f=='gecko'||f=='skink')return {by:'pet'}
 if(f=='quad'){const q=QUAD[k];return q&&{by:'shot',hp:q[0],get:q[1]}}
 if(f=='perch'||f=='ground'||f=='wade'||f=='soar')return {by:f=='perch'||f=='soar'?'arrow':'shot',hp:1,get:{bird:L>.8?4:L>.4?2:1,feather:L>.3?2:1}}
 if(f=='batfly')return {by:'arrow',hp:1,get:{meat:1}}
 if(f=='butterfly'||f=='dragonfly'||f=='bee')return {by:'net',get:{insect:1}}
 if(f=='bug')return p.web?{by:'net',get:{insect:1}}:{by:'hand',get:TOXIC.includes(k)?{odd:1}:{insect:1}}
 if(f=='snail')return {by:'hand',get:{snail:1}};if(f=='frog')return {by:'hand',get:{frog:1}};if(f=='crab')return {by:'hand',get:{crab:k=='mudcrab'?2:1}}
 if(f=='snake')return {by:'spear',get:{snake:1}}
 if(f=='fish'||f=='ray')return {by:'spear',get:TOXIC.includes(k)?{odd:1}:{fish:L>1?4:L>.55?2:1}}
 if(f=='sea')return TOXIC.includes(k)||TOXIC.includes(p.kind)?{by:'hand',get:{odd:1}}:SEA[p.kind]&&{by:SEA[p.kind][0],get:SEA[p.kind][1]}
 return null}
// 덫에 걸릴 만한 동물: 올무는 작은 들짐승과 땅을 걷는 새, 통발은 물고기와 갑각류
export function trapped(kind,zs,isl,r){const L=[];let s=0;for(const k in WILD){const a=WILD[k],q={k,a},t=loot(q);if(!t||!t.get||Object.keys(t.get).some(i=>FAMK[i]=='odd')||!a.Z.includes(zs)||(a.isl&&!a.isl.includes(isl)))continue;const f=a.form,ok=kind=='snare'?(f=='ground'||(f=='quad'&&a.p.L<.6)):(f=='fish'&&a.p.L<.6||['lobster','slipper'].includes(k)||f=='crab');if(!ok)continue;const w=a.w*(f=='crab'||f=='sea'?4:1);s+=w;L.push([k,w])}r*=s;for(const[k,w]of L)if((r-=w)<=0)return k;return null}
