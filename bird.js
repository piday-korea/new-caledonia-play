// 새: 깃털 결을 그린 몸, 겹겹이 접힌 날개, 펼친 날개, 부리와 발
import * as T from './three.min.js'
import {cl,ss,hx,mx,fb,vn,rn,bar,dot,scale,fract,paintTex,Geo,skinMat,mir,put,TAU} from './skin.js'
const {sin,cos,max,min,abs,hypot,PI,sqrt}=Math
// 무늬: q(c,s,y,h) s 꼬리 0 ~ 부리 1, y 등 1 ~ 배 -1, h 머리 안 자리 0~1(머리 밖은 음수)
// i 눈 색, ring 눈 둘레, w(c,u,v) 접은 날개 무늬(u 어깨 0~끝 1, v 위 0~아래 1), t(c,u) 꼬리(u 뿌리 0~끝 1), hk 머리색 경계를 옮김
const st=(c,s,y,col,k=1,n=46)=>mx(c,col,k*ss(.55,.8,vn(s*12,y*n/3+40))*.8),brs=(c,s,col,n,k=1)=>mx(c,col,bar(fract(s*n),.5,.22,.14)*k)
const cap=(c,y,h,col,y0=.25,e=.12)=>{if(h>0)mx(c,col,ss(y0-e,y0+e,y)*ss(0,.12,h))},bib=(c,y,h,col,y0=-.35)=>{if(h>-.1)mx(c,col,ss(y0+.12,y0-.12,y)*ss(-.1,.06,h))},line=(c,y,h,col,w=.14,c0=.28)=>{if(h>.05)mx(c,col,bar(y,c0,w,.08)*ss(.05,.2,h))},brow=(c,y,h,col,w=.08)=>line(c,y,h,col,w,.56),front=(c,h,col,h0=.6)=>mx(c,col,ss(h0-.06,h0+.06,h)),breast=(c,s,y,col,a=.5,b=.68)=>mx(c,col,ss(a-.05,a+.03,s)*(1-ss(b-.03,b+.04,s))*ss(.2,-.1,y))
const MK={
 cloven:{i:0x504020,q(c,s,y,h){cap(c,y,h,0xa8c048);breast(c,s,y,0x8cac40,.5,.75);mx(c,0xf0d838,ss(-.2,-.6,y)*(1-ss(.35,.5,s)))},w(c,u,v){mx(c,0xb8c4b0,bar(u,.36,.03)*.8)}},
 fruitdove:{i:0xd88020,q(c,s,y,h){if(h>0){mx(c,0x9ab088,1);cap(c,y,h,0xb01c6c,.45)}breast(c,s,y,0x8ca478,.55,.8);mx(c,0xc83878,ss(-.3,-.6,y)*bar(s,.44,.1,.05));mx(c,0xf09030,ss(-.3,-.6,y)*(1-ss(.18,.34,s)))},t(c,u){mx(c,0xe8d848,ss(.82,.9,u))}},
 pacpigeon:{i:0xa02018,knob:0x17181a,sheen:.3,q(c,s,y,h){if(h>0)mx(c,0xd0c8c8,ss(.5,.8,h)*.5)}},
 metalpigeon:{i:0xe07020,ring:0xd03828,sheen:.45,q(c,s,y,h){bib(c,y,h,0xf4f2ee,-.05);mx(c,0x7048a0,ss(.55,.7,s)*ss(.8,.6,s)*fb(s*30,y*20)*.9);mx(c,0x2c7058,fb(s*22+5,y*9)*.35)}},
 hornpara:{i:0xe06018,q(c,s,y,h){if(h>0){mx(c,0xd8c830,1);mx(c,0x1c1a1a,bar(h,.66,.16,.06)*ss(.6,.3,y));cap(c,y,h,0xd02818,.5)}},w:(c,u,v)=>mx(c,0x2c58c0,ss(.45,.55,u)*ss(.35,.6,v)*.9)},
 ouveapara:{i:0xe06018,q(c,s,y,h){if(h>0){mx(c,0x4c9a34,1);mx(c,0xc82820,bar(h,.78,.08,.05)*ss(.5,.75,y));mx(c,0x24401c,bar(h,.72,.12,.06)*ss(.3,0,y)*.6)}},w:(c,u,v)=>mx(c,0x2c58c0,ss(.45,.55,u)*ss(.35,.6,v)*.9)},
 redpara:{i:0xd03020,q(c,s,y,h){if(h>0){mx(c,0x5aa63c,1);cap(c,y,h,0xc02018,.5);line(c,y,h,0xc02018,.1,.22)}},w:(c,u,v)=>mx(c,0x2c58b8,ss(.5,.6,u)*ss(.4,.65,v)*.9)},
 lorikeet:{i:0xd84018,q(c,s,y,h){if(h>0){mx(c,0x2c48a8,1);mx(c,0x5c80d8,ss(.5,.7,vn(s*60,y*22))*.7)}mx(c,0xb8cc48,bar(s,.7,.022,.015)*ss(-.3,.1,y));breast(c,s,y,0xe04820,.5,.71);if(s>.5&&s<.72)mx(c,0x28305c,bar(fract(s*34),.5,.14,.12)*ss(.1,-.2,y)*.8);mx(c,0x2c6a50,bar(s,.42,.07,.04)*ss(-.2,-.5,y))}},
 friarbird:{i:0xa03820,q(c,s,y,h){if(h>.2){mx(c,0x1c1a1e,ss(.5,.2,y)*ss(.2,.4,h));mx(c,0x8a8278,ss(.5,.8,y)*.7)}st(c,s,y,0xd0c8b8,ss(.45,.65,s)*ss(0,-.3,y))}},
 crowhoney:{i:0x8a4020,r:.45,q(c,s,y,h){if(h>0)mx(c,0xe89028,bar(h,.62,.2,.05)*bar(y,.18,.22,.08))}},
 barhoney:{i:0x604028,q(c,s,y,h){mx(c,0xe8dcc8,bar(scale(1-s,(1-y)/2,42,16),.85,.14,.05)*.75);brs(c,s,0x4a3a2c,30,ss(.1,-.3,y)*.55)}},
 darkhoney:{i:0x704828,q(c,s,y,h){if(h>0)mx(c,0xc8c8c0,bar(hypot((h-.3)*2.2,(y-.1)*1.3),0,.28,.1))}},
 myzomela:{i:0x2a1810,q(c,s,y,h){mx(c,0xc02418,ss(.46,.56,s)*(y<-.2?ss(.62,.7,s):1));mx(c,0xc02418,ss(.5,.8,y)*.9);if(h>.5)mx(c,0x181414,bar(y,.28,.1,.06)*ss(.6,.75,h))}},
 cardinal:{i:0x2a1810,q(c,s,y,h){if(h>.5)mx(c,0x181414,bar(y,.28,.1,.06)*ss(.6,.75,h));mx(c,0x18181c,bar(s,.5,.12,.05)*ss(.3,.55,y)*.8)}},
 gerygone:{i:0xc03020,q(c,s,y,h){bib(c,y,h,0xf0ede4,-.1);breast(c,s,y,0xe8e4d8,.56,.75)},t:(c,u)=>mx(c,0xf0f0e8,bar(u,.88,.05))},
 cuckooshrike:{i:0x2a1810,q(c,s,y,h){mx(c,0x8a3c20,ss(-.1,-.4,y)*(1-ss(.1,.24,s)));front(c,h,0x24282c,.7)}},
 mountshrike:{i:0xf0d830,q(c,s,y,h){front(c,h,0x16181a,.66);line(c,y,h,0x16181a,.16)}},
 triller:{i:0x2a1810,q(c,s,y,h){brow(c,y,h,0xf4f4f0,.1);bib(c,y,h,0xf4f4f0,.0)},w:(c,u,v)=>mx(c,0xf4f4f0,max(bar(v,.42,.1,.05)*ss(.15,.25,u)*(1-ss(.5,.6,u)),bar(fract(v*9),.5,.1,.08)*ss(.45,.55,u)*.7)),t:(c,u)=>mx(c,0xf4f4f0,ss(.86,.92,u))},
 whistler:{i:0x602818,q(c,s,y,h){bib(c,y,h,0xf4f2ec,-.02);mx(c,0x17171a,bar(s,.69,.025,.012)*ss(.3,.05,y))}},
 rufous:{i:0x602818,q(c,s,y,h){bib(c,y,h,0xf4f2ec,-.02);mx(c,0x17171a,bar(s,.69,.025,.012)*ss(.3,.05,y))}},
 woodswallow:{i:0x2a1810,q(c,s,y,h){if(h>0)mx(c,0x343a42,1);mx(c,0xf4f2ee,ss(.05,.2,s)*ss(.3,.18,s)*ss(.4,.7,y))}},
 streakfan:{i:0x2a1810,q(c,s,y,h){brow(c,y,h,0xf4f2ec,.06);bib(c,y,h,0xf4f2ec,-.15);mx(c,0x1c1816,bar(s,.66,.05,.02)*ss(.2,-.05,y));mx(c,0xf4f2ec,dot(s,(1-y)/2,60,18,.26,.2)*bar(s,.6,.05,.02)*ss(.1,-.1,y))},t:(c,u)=>mx(c,0xf0ece4,ss(.88,.94,u))},
 greyfan:{i:0x2a1810,q(c,s,y,h){brow(c,y,h,0xf4f2ec,.07);bib(c,y,h,0xf4f2ec,-.15);mx(c,0x25282c,bar(s,.69,.022,.012)*ss(.2,-.05,y))},w:(c,u,v)=>mx(c,0xe8e8e4,max(bar(u,.34,.015),bar(u,.48,.015))*ss(.2,.4,v)),t:(c,u)=>mx(c,0xf0f0ec,ss(.86,.94,u))},
 shrikebill:{i:0x502818},flycatcher:{i:0x2a1810,r:.45,q(c,s,y,h){mx(c,0x22384e,ss(.64,.7,s))}},
 robin:{i:0x2a1810,q(c,s,y,h){bib(c,y,h,0xf0f0ec,-.15)}},
 whiteeye:{i:0x602c18,ring:0xfafaf6,q(c,s,y,h){bib(c,y,h,0xe8d848,.0);front(c,h,0x2c3420,.8)}},
 silvereye:{i:0x602c18,ring:0xfafaf6,q(c,s,y,h){bib(c,y,h,0xe0d050,.0);mx(c,0x9a9c98,bar(s,.52,.13,.06)*ss(.2,.45,y));mx(c,0xc8a890,bar(y,-.15,.2,.1)*(1-ss(.5,.6,s)))}},
 lifoubig:{i:0x704020,q(c,s,y,h){bib(c,y,h,0xd8d078,.0)}},lifousmall:{i:0x602c18,ring:0xfafaf6},
 starling:{i:0xe85818,r:.35,sheen:.45,q(c,s,y,h){mx(c,0x28405a,fb(s*14,y*6)*.5)}},
 parrotfinch:{i:0x2a1810,q(c,s,y,h){if(h>0){mx(c,0x3c9a3a,ss(.55,.35,h));}mx(c,0xc8261c,ss(.14,.05,s))}},
 bulbul:{i:0x2a1810,q(c,s,y,h){mx(c,0xd8ccc0,bar(scale(1-s,(1-y)/2,40,15),.9,.09,.04)*(1-ss(.68,.74,s))*.7);mx(c,0xd02018,ss(-.2,-.5,y)*(1-ss(.08,.18,s)));mx(c,0xf0ece4,ss(.3,.6,y)*bar(s,.1,.06,.03))},t:(c,u)=>mx(c,0xf0ece4,ss(.9,.94,u))},
 swiftcuckoo:{i:0xa03020,sheen:.35,q(c,s,y,h){brs(c,s,0x2c7050,26,ss(.15,-.1,y)*.9);if(h>0)mx(c,0xf0f0e8,bar(y,.62,.08,.05)*.8)}},
 fancuckoo:{i:0x3a2010,ring:0xf0d030,t:(c,u)=>mx(c,0xf0ece4,bar(fract(u*9),.5,.1,.06)*.7)},
 kingfisher:{i:0x2a1810,q(c,s,y,h){if(h>0){mx(c,0x2c8c90,1);mx(c,0x101418,bar(y,.2,.17,.05));mx(c,0xf0c890,bar(y,.45,.06,.04)*ss(.6,.75,h));bib(c,y,h,0xf6f2e8,-.02)}mx(c,0xf4e8cc,bar(s,.72,.026,.012))}},
 grassbird:{i:0x502818,q(c,s,y,h){st(c,s,y,0x2c2018,ss(0,.2,y),60);brow(c,y,h,0xf0e6d0,.08);line(c,y,h,0x3c2c1e,.06,.34)}},
 goshawk:{i:0xd04018,q(c,s,y,h){if(h<0)brs(c,s,0x9a9a98,40,ss(0,-.2,y)*.35)}},
 browngos:{i:0xf0c020,q(c,s,y,h){mx(c,0xc06c40,bar(s,.71,.022,.015));brs(c,s,0xf4ece0,44,ss(.1,-.15,y)*.75);if(h>0)mx(c,0x6c6c72,1)}},
 barnowl:{i:0x0a0806,owl:1,q(c,s,y,h){mx(c,0x9a9690,fb(s*26,y*12)*.5*ss(0,.3,y));mx(c,0x3a3430,dot(s,(1-y)/2,54,20,.13,.55)*.9)},w:(c,u,v)=>{mx(c,0x8a8884,fb(u*16,v*12)*.6);mx(c,0xf4f0e8,dot(u,v,16,9,.1,.5))}},
 nightheron:{i:0xf0b020,plume:1,q(c,s,y,h){if(h>-.1){mx(c,0xa8663c,1);cap(c,y,h,0x1c2028,.3);brow(c,y,h,0xf4f0e6,.06)}}},
 rail:{i:0xb02c20,q(c,s,y,h){mx(c,0xf0ece0,bar(fract(s*30),.5,.2,.1)*ss(.05,-.2,y)*(1-ss(.56,.64,s)));mx(c,0x1c1814,bar(fract(s*30+.5),.5,.2,.1)*ss(.05,-.2,y)*(1-ss(.56,.64,s)));mx(c,0xc08850,bar(s,.58,.03,.02)*ss(0,-.2,y));brow(c,y,h,0xd8d8d0,.09);dots(c,s,y,0xf0ece0)}},
 swamphen:{i:0xc02018,shield:0xd02c1c,sheen:.25,q(c,s,y,h){mx(c,0xf4f4f0,ss(-.3,-.55,y)*(1-ss(.05,.14,s)))}},
 emerald:{i:0x2a1810,sheen:.35,q(c,s,y,h){cap(c,y,h,0xa8b0b8,.55)},w:(c,u,v)=>{mx(c,0xf4f4f2,bar(u,.06,.05,.03)*ss(.5,.3,v));mx(c,0x40302c,ss(.55,.65,u))}},
 spotdove:{i:0xd07030,q(c,s,y,h){const k=bar(s,.7,.04,.02)*ss(-.3,0,y);mx(c,0x1c1a1c,k);mx(c,0xf4f4f0,dot(s,(1-y)/2,90,24,.24,.1)*k)},w:(c,u,v)=>{mx(c,0x4c3c30,bar(scale(u,v,10,9),.5,.2,.15)*.45)}},
 peafowl:{i:0x2a1810,sheen:.45,r:.5,q(c,s,y,h){if(h>0){mx(c,0xf4f4f0,bar(y,.42,.05,.03)+bar(y,.06,.07,.04));}mx(c,0x2c8858,bar(scale(1-s,(1-y)/2,26,12),.6,.25,.15)*(1-ss(.45,.6,s)))},w:(c,u,v)=>mx(c,0x2c2820,bar(fract(u*14+2*vn(u*9,v*9)),.5,.2,.12)*.7)},
 turkey:{i:0x3a2010,bald:1,sheen:.3,q(c,s,y,h){if(s>.66){mx(c,0xb85850,1);mx(c,0x7898b8,fb(s*18,y*6)*.9);mx(c,0xc82c20,dot(s,(1-y)/2,70,16,.3,.3)*ss(.3,-.2,y))}else{mx(c,0x14100e,bar(scale(1-s,(1-y)/2,24,11),.85,.12,.05)*.9);mx(c,0x8a6030,bar(scale(1-s,(1-y)/2,24,11),.65,.1,.08)*.5)}}},
 junglefowl:{i:0xd06020,bald:1,sheen:.25,q(c,s,y,h){if(h>0)mx(c,0xc83020,ss(.45,.6,h)*ss(.75,.4,y));if(s>.55&&h<.5){mx(c,0xd88828,ss(.55,.62,s));mx(c,0x6c2c10,bar(fract((1-y)*13),.5,.18,.12)*ss(.55,.6,s)*.8)}mx(c,0xb04c18,ss(.4,.7,y)*(1-ss(.5,.56,s)));mx(c,0x18201c,ss(.1,-.15,y)*(1-ss(.6,.7,s)))},w:(c,u,v)=>{mx(c,0x1c4038,bar(u,.42,.07,.04));mx(c,0x7a2c10,(1-ss(.3,.36,u))*.8)}},
 myna:{i:0x8a3020,q(c,s,y,h){if(h>.3)mx(c,0xf0c020,bar(y,.16,.13,.05)*bar(h,.5,.2,.06));mx(c,0xf4f2ee,ss(-.3,-.6,y)*(1-ss(.1,.2,s)))},w:(c,u,v)=>mx(c,0xf4f4f0,bar(u,.55,.05,.02)*ss(.55,.7,v)),t:(c,u)=>mx(c,0xf4f4f0,ss(.9,.94,u))},
 sparrow:{i:0x2a1810,q(c,s,y,h){if(h>0){mx(c,0xd0ccc4,1);mx(c,0x7c3c20,bar(y,.45,.17,.07));cap(c,y,h,0x7c7c80,.66);bib(c,y,h,0x1c1a1a,-.5);mx(c,0x1c1a1a,bar(y,.25,.07,.04)*ss(.6,.7,h))}st(c,s,y,0x241a14,ss(.2,.45,y)*(1-ss(.66,.72,s)),60)},w:(c,u,v)=>{mx(c,0x241a14,bar(fract(v*7+.2),.5,.14,.1)*.7);mx(c,0xf0ece4,bar(u,.26,.02))}},
 waxbill:{i:0x2a1810,q(c,s,y,h){brs(c,s,0x5c4c40,52,.4);if(h>.3)mx(c,0xd02018,bar(y,.24,.12,.05)*ss(.35,.5,h));mx(c,0xd06050,ss(-.5,-.8,y)*bar(s,.45,.18,.08)*.7)}},
 munia:{i:0x2a1810,q(c,s,y,h){if(h>0){mx(c,0x8a8478,1);mx(c,0x16140f,ss(.45,.25,y)*ss(.15,.3,h))}breast(c,s,y,0xb86c30,.56,.72);mx(c,0x16140f,bar(s,.54,.02,.012)*ss(.1,-.1,y));mx(c,0x1c1814,bar(fract(s*26),.5,.2,.1)*bar(y,-.2,.22,.1)*(1-ss(.48,.53,s)))}},
 lapwing:{i:0xf0c020,wattle:0xf0cc20,q(c,s,y,h){if(h>0){mx(c,0xf4f2ec,1);cap(c,y,h,0x17171a,.45)}mx(c,0x17171a,bar(s,.66,.04,.02)*ss(-.1,.2,y))},w:(c,u,v)=>mx(c,0x1a1a1c,ss(.55,.68,u)),t:(c,u)=>mx(c,0x17171a,bar(u,.8,.12,.03))},
 reefheron:{i:0xf0d040,plume:1},whiteheron:{i:0xf0d858,plume:1,q(c,s,y,h){if(h<0&&s>.6)mx(c,0x8c9aa6,1)}},
 cattle:{i:0xf0d040,q(c,s,y,h){mx(c,0xe8b070,ss(.5,.68,s)*ss(.6,.1,-y)*.5*(h>0?ss(-.2,.5,y)*2:.6))}},
 whimbrel:{i:0x2a1810,q(c,s,y,h){st(c,s,y,0x3c2c1e,ss(-.6,0,y),66);if(h>0){cap(c,y,h,0x4c3826,.6);mx(c,0xe0d4bc,bar(y,.88,.1,.05)+bar(y,.48,.08,.05));line(c,y,h,0x4c3826,.06,.28)}},w:(c,u,v)=>mk(c,u,v,0x3a2c20,0xd8c8a8)},
 godwit:{i:0x2a1810,q(c,s,y,h){st(c,s,y,0x4c3c2c,ss(-.5,.1,y),60);brow(c,y,h,0xece2cc,.08)},w:(c,u,v)=>mk(c,u,v,0x54442f,0xd8ccb0)},
 turnstone:{i:0x2a1810,q(c,s,y,h){if(h>0){mx(c,0xf4f0e8,1);mx(c,0x1c1a18,bar(y-.5*(h-.5),.2,.12,.05)+bar(h,.9,.05,.03))}breast(c,s,y,0x1c1a18,.58,.72);mx(c,0xf4f0e8,ss(-.5,-.75,y)*ss(.58,.66,s))},w:(c,u,v)=>{mx(c,0x1c1a18,bar(scale(u,v,9,7),.35,.25,.12)*.8);mx(c,0xf4f0e8,bar(v,.3,.05,.03)*(1-ss(.35,.45,u)))}},
 goldplover:{i:0x2a1810,q(c,s,y,h){mx(c,0xf0d070,dot(s,(1-y)/2,58,24,.26,.2)*ss(-.3,.1,y));mx(c,0x4c3c20,dot(s+.4,(1-y)/2+.3,58,24,.24,.3)*ss(-.3,.1,y)*.7);brow(c,y,h,0xf0e4c0,.1)},w:(c,u,v)=>{mx(c,0x4a3c22,bar(scale(u,v,12,10),.4,.25,.15)*.7);mx(c,0xf0d070,dot(u,v,22,14,.25,.15))}},
 tattler:{i:0x2a1810,q(c,s,y,h){brow(c,y,h,0xf0f0ec,.07);line(c,y,h,0x4c5256,.06,.34)}},
 duck:{i:0x6a3018,q(c,s,y,h){if(h>0){mx(c,0xe0cca0,1);cap(c,y,h,0x2c2018,.66);line(c,y,h,0x2c2018,.07,.3);line(c,y,h,0x4a3a2a,.04,.0)}else mx(c,0xa08a68,bar(scale(1-s,(1-y)/2,26,12),.88,.1,.05)*.8)},w:(c,u,v)=>{mx(c,0xa08a68,bar(scale(u,v,11,8),.9,.08,.04)*.7);mx(c,0x2c8858,bar(u,.52,.07,.02)*ss(.6,.75,v))}},
 pied:{i:0x50a0a0,r:.5,q(c,s,y,h){if(h>-.4&&y<.3)mx(c,0xf4f2ec,1);mx(c,0xf0c840,h>.6?bar(y,.25,.12,.05):0)}},
 harrier:{i:0xf0d040,owlish:1,q(c,s,y,h){st(c,s,y,0x3a281c,ss(.2,-.1,y),60);mx(c,0xe8dcc8,ss(.35,.55,y)*bar(s,.1,.07,.03)*.8)}},
 whistkite:{i:0x5a3018,q(c,s,y,h){st(c,s,y,0xe0d0b0,ss(.45,.6,s)*.9,54)}},
 osprey:{i:0xf0d030,q(c,s,y,h){line(c,y,h,0x2c2018,.12,.24);mx(c,0x2c2018,bar(y,.2,.14,.05)*bar(s,.72,.05,.02));mx(c,0x7a5c40,dot(s,(1-y)/2,50,20,.25,.3)*bar(s,.66,.04,.02)*ss(0,-.2,y))}},
 falcon:{i:0x1a100a,ring:0xf0cc30,q(c,s,y,h){if(h>0){bib(c,y,h,0xf4ece0,.02);mx(c,0x1c2228,bar(h,.55,.1,.04)*ss(-.55,-.35,y)*ss(.3,.1,y))}if(h<0)brs(c,s,0x2c2a2a,40,ss(0,-.2,y)*(1-ss(.56,.64,s))*.7)}},
 swiftlet:{i:0x1a100a,q:(c,s,y)=>mx(c,0xd8d4cc,ss(.4,.6,y)*bar(s,.14,.06,.03))},satin:{i:0x1a100a,sheen:.35,q:(c,s,y,h)=>mx(c,0x50545a,bib0(y,h))},
 swallow:{i:0x1a100a,sheen:.3,r:.4,q(c,s,y,h){if(h>0){mx(c,0xa85028,1);cap(c,y,h,0x1f2f50,.5)}}},
 gull:{i:0xf4f0e0,ring:0xd03020,w:(c,u,v)=>{mx(c,0x17171a,ss(.72,.78,u));mx(c,0xf8f8f6,dot(u,v,12,6,.2,.2)*ss(.78,.82,u))}},
 crested:{i:0x1a100a,cap:.3,plume:.5,q(c,s,y,h){if(h>0)mx(c,0xf8f8f6,1);cap(c,y,h,0x17181c,.38);mx(c,0xf8f8f6,ss(.84,.92,h))}},
 roseate:{i:0x1a100a,q(c,s,y,h){if(h>0)mx(c,0xf8f4f4,1);cap(c,y,h,0x17181c,.3)}},
 blacknape:{i:0x1a100a,q(c,s,y,h){if(h>0)mx(c,0x17181c,bar(y-.5*(h-.5),.42,.1,.05)*(1-ss(.72,.82,h)))}},
 whitetern:{i:0x0a0808,ring:0x1a2028,big:1.35},noddy:{i:0x1a100a,q(c,s,y,h){if(h>0){mx(c,0x2c2624,1);cap(c,y,h,0xe4e2de,.55,.2);mx(c,0xf4f4f0,bar(h,.56,.06,.03)*(bar(y,.44,.03,.02)))}}},
 booby:{i:0xf0e8d0,q(c,s,y,h){mx(c,0x3a2a22,ss(.62,.66,s));mx(c,0xd8c870,ss(.78,.86,h))}},
 redboob:{i:0x2a1810,q(c,s,y,h){mx(c,0xe8a8a0,ss(.8,.88,h))},w:(c,u,v)=>mx(c,0x1c1a1a,ss(.6,.7,u))},
 frigate:{i:0x2a1810,sheen:.3,q(c,s,y,h){mx(c,0xc82820,ss(-.35,-.6,y)*bar(s,.78,.07,.03));mx(c,0xf0f0ea,bar(s,.42,.06,.03)*bar(y,-.3,.2,.1))}},
 tropic:{i:0x1a100a,q(c,s,y,h){line(c,y,h,0x17171a,.09,.26)},w:(c,u,v)=>mx(c,0x17171a,max(bar(v-.25*u,.25,.06,.03)*ss(.1,.2,u),ss(.7,.75,u)*ss(.5,.3,v)))},
 shearwater:{i:0x1a100a},
 kagu:{i:0xc02818,crest:1,w:(c,u,v)=>{mx(c,0x3c3c40,bar(fract(u*7),.5,.18,.06)*ss(.55,.75,v)*ss(.3,.4,u)*.85);mx(c,0xa85030,bar(fract(u*7+.5),.5,.12,.06)*ss(.7,.85,v)*ss(.4,.5,u)*.6)}},
 notou:{i:0xd05020,sheen:.25,q(c,s,y,h){mx(c,0x6a7a80,bar(scale(1-s,(1-y)/2,34,14),.85,.13,.06)*ss(.5,.6,s)*.6)},w:(c,u,v)=>mx(c,0x7c3424,bar(v,.55,.2,.1)*bar(u,.4,.25,.1)*.5)},
 crow:{i:0x2a1810,r:.36,sheen:.35,q(c,s,y,h){mx(c,0x28306a,fb(s*16,y*7)*.45)},w:(c,u,v)=>mx(c,0x2c3878,fb(u*12,v*7)*.5)}}
const bib0=(y,h)=>ss(.1,-.2,y)*ss(-.3,0,h),dots=(c,s,y,col)=>mx(c,col,dot(s,(1-y)/2,50,20,.18,.5)*ss(0,.3,y)*(1-ss(.6,.7,s))),mk=(c,u,v,d,e)=>{const k=scale(u,v,11,8);mx(c,d,bar(k,.45,.25,.15)*.75);mx(c,e,bar(k,.92,.07,.03)*.9);mx(c,e,bar(fract(u*16),.5,.15,.08)*ss(.85,1,v)*.7)}
function tex(a,M){const c=a.p.c.map(hx),bald=M.bald,V={};const body=(s,v,o)=>{const y=cos(v*PI),q=o.c,h=(s-.72)/.28,e=.05*(fb(s*40,v*30)-.5)*4;q[0]=c[0][0];q[1]=c[0][1];q[2]=c[0][2];mx(q,c[1],ss(.16,-.16,y+e-.12*ss(.5,.72,s)));mx(q,c[2],ss(.695,.735,s+e*.25));M.q?.(q,s,y+e*.4,h)
   const n=h>0?[84,38]:[54,23],k=scale(1-s,v,n[0],n[1]),bb=vn(s*260,v*34);let l=.93+.09*k*(h>0?.4:1)+.16*(bb-.5);l*=.82+.18*ss(-1.1,.1,y);if(bald&&h>0){l=.9+.2*fb(s*80,v*40);o.h=fb(s*80,v*40)}else o.h=k*.75+bb*.25;if(k>.9)l*=.9;q[0]*=l;q[1]*=l;q[2]*=l}
 // 접은 날개: 앞은 비늘 같은 덮깃, 뒤는 길게 겹친 날개깃
 const wing=(u,v,o)=>{const q=o.c;q[0]=c[3][0];q[1]=c[3][1];q[2]=c[3][2];const cv=u+.10*sin(v*3)<.42;let l,k;if(cv){k=scale(u,v,15,11);l=.84+.22*k;mx(q,c[0],.45*(1-ss(.1,.4,u)));o.h=k}else{const f=v*9+1.6*(u-.42);k=fract(f);l=.72+.4*k;l*=1-.35*bar(k,.45,.035,.03);l*=.94+.12*vn(u*40+f*9,v*200);mx(q,0xffffff,bar(k,.96,.05,.03)*.18);o.h=k;l*=1-.22*ss(.6,1,u)}M.w?.(q,u,v);for(let i=0;i<3;i++)q[i]*=l;}
 // 펼친 날개: u 몸쪽 0 ~ 날개 끝 1, v 앞 0 ~ 뒤 1
 const open=(u,v,o)=>{const q=o.c;q[0]=c[3][0];q[1]=c[3][1];q[2]=c[3][2];let l;if(v<.42){const k=scale(v,u,7,26);l=.84+.2*k;mx(q,c[0],.4*(1-u));o.h=k}else{const f=u*20,k=fract(f);l=.72+.36*k;l*=1-.3*bar(k,.5,.05,.04);o.h=k;const w=ss(.72,1,v);if(w>0&&(k<.12*w*1.2||v>.955-.05*abs(k-.5)*2+(u>.1?0:1)))o.a=0;if(u>.55)l*=1-.3*ss(.55,1,u);M.w?.(q,.35+.6*u,.6+.4*v)}for(let i=0;i<3;i++)q[i]*=l}
 // 꼬리깃 하나: u 뿌리 0 ~ 끝 1
 const tail=(u,v,o)=>{const q=o.c;q[0]=c[4][0];q[1]=c[4][1];q[2]=c[4][2];M.t?.(q,u);let l=.86+.18*(v<.5?v*2:2-v*2);l*=1-.35*bar(v,.5,.045,.03);l*=.93+.14*vn(u*30+abs(v-.5)*26,v*40);const e=abs(v-.5)*2;if(u>1-.12*e*e-.004||e>.97)o.a=0;o.h=.5+.5*fract(u*50+e*12)*.5;for(let i=0;i<3;i++)q[i]*=l}
 // 다리와 부리: 흰 바탕에 가로 비늘
 const horn=(u,v,o)=>{const k=fract(v*16);o.h=k;const l=.84+.18*k;o.c[0]*=l;o.c[1]*=l;o.c[2]*=l}
 return paintTex(384,[[176,body],[112,wing],[80,open],[40,tail],[32,horn]])}
const MC={}
export function birdMesh(a){const p=a.p,M=MK[a.k]||{},t=MC[a.k]||=(()=>{const t=tex(a,M);t.m=skinMat(t,{r:M.r??.78,m:(M.sheen||0)*.5,bump:.8});return t})(),[rb,rw,ro,rt,rh]=t.reg,c=p.c,G=new Geo,g=new T.Group
 const lg=p.lg??.1,nk=p.nk||0,L=p.L,long=nk>.15,[bk,bl]=p.b,raptor=bk==2&&L>.33,small=L<.2,hd=(p.hd?1.28:1)*(small?1.14:raptor?1.05:long?.72+.1*(.5-nk):1)*(M.big?1.05:1),soar=a.form=='soar',fat=c&&bk==0&&L>.2&&!soar?1.08:1,y0=lg+.105
 // 자세: 나뭇가지의 새는 몸을 세우고, 나는 새는 눕힌다
 const up=soar?0:a.form=='perch'?.42:long?.2:.16,hy=soar?y0+.045:y0+.125+up*.12+nk,hz=soar?.235:.2-up*.05+nk*(long?.12:.35),r=.056*hd,R=x=>x*fat
 const tilt=(z,y)=>[z*cos(up)-y*sin(up)*.3,y0+y+z*sin(up)*.75]
 const S=[[-.215,0,.014,.012],[-.17,-.002,.045,.036],[-.09,0,.082,.074],[.0,.004,.1,.098],[.085,.014,.092,.094],[.14,.032,.07,.072]].map(q=>[...tilt(q[0],q[1]),R(q[2]),R(q[3])]),[bz,by]=S[5]
 if(long){const k=.03+.012*(L<.6);S.push([bz+.035,by+nk*.22+.03,k*1.25,k*1.3],[bz+.03-.03*(bk==3),by+nk*.55+.03,k,k],[hz-.06,hy-.035,k*.95,k])}else S.push([bz+(hz-bz)*.38,by+(hy-by)*.48,.068*(nk>.05?.72:1),.07*(nk>.05?.72:1)],[hz-.045*hd,hy-.018*hd,max(r*.95,nk>.05?0:.06),max(r*.95,nk>.05?0:.06)])
 S.push([hz-.014*hd,hy+.002,r,r*(M.owl?1.05:.96)],[hz+.028*hd,hy,r*(M.owl?.97:.8),r*(M.owl?.97:.78)],[hz+(M.owl?.045:.055)*hd,hy-.008*hd,r*(M.owl?.68:.42),r*(M.owl?.72:.44)])
 // 그림의 머리 경계(0.72)가 머리 시작과 맞도록 마디 수를 맞춘다
 const nh0=S.length-4,N=S.length-1,uH=nh0/N;G.tube(S,13,4,rb);{const k=G.seam[0];for(let i=0;i<k[1]*k[2];i++){const u=G.UV[i*2];G.UV[i*2]=u<uH?u/uH*.72:.72+(u-uH)/(1-uH)*.28}}
 // 부리
 const bx=hz+(M.owl?.062:.045)*hd,b0=hy-.008*hd,bc=c[5],B=(pts,sq)=>G.tube(pts,6,4,rh,{col:bc,u0:0,u1:1}),mouth=LNd(bc)
 const bw={0:.013,1:.011,2:.015,3:.013,4:.026,5:.011,6:.026}[bk]*(raptor?1.25:1),fin=bk==0&&L<.16;const end=bx+bl
 if(bk==4){B([[bx-.01,b0+.012,.022,.026],[bx+bl*.3,b0+.01,.021,.026],[bx+bl*.62,b0-.008,.014,.018],[bx+bl*.78,b0-.034,.006,.008],[bx+bl*.74,b0-.05,.001,.001]]);G.tube([[bx-.005,b0-.018,.016,.013],[bx+bl*.35,b0-.026,.014,.012],[bx+bl*.55,b0-.028,.006,.005]],6,2,rh,{col:mouth})}
 else if(bk==2){B([[bx-.01,b0+.003,bw,bw*.95],[bx+bl*.45,b0+.003,bw*.8,bw*.85],[bx+bl*.85,b0-.006,bw*.45,bw*.55],[bx+bl,b0-(raptor?.03:.014),bw*.12,bw*.15]]);G.tube([[bx-.01,b0-.011,bw*.85,bw*.5],[bx+bl*.75,b0-.011,bw*.35,bw*.25]],6,2,rh,{col:mouth});if(raptor)G.ball([0,b0+.004,bx+.004],bw*1.12,0xe8c040,rh,8,6,[1,1,.8])}
 else if(bk==1||bk==5){const d=bk==5?.3:.2;B([[bx-.012,b0+.002,bw,bw*1.05],[bx+bl*.35,b0,bw*.75,bw*.8],[bx+bl*.7,b0-bl*d*.4,bw*.5,bw*.5],[bx+bl,b0-bl*d,bw*.12,bw*.12]]);G.tube([[bx-.012,b0-.008,bw*.8,bw*.5],[bx+bl*.35,b0-.0075,bw*.6,bw*.4],[bx+bl*.7,b0-.006-bl*d*.4,bw*.35,bw*.3]],6,2,rh,{col:mouth})}
 else if(bk==6){B([[bx-.01,b0+.004,.022,.02],[bx+bl*.4,b0-.006,.022,.011],[bx+bl*.8,b0-.012,.026,.007],[bx+bl,b0-.014,.016,.003]]);G.tube([[bx-.01,b0-.012,.018,.008],[bx+bl*.92,b0-.019,.02,.003]],6,2,rh,{col:mouth})}
 else if(fin)for(const[q,e,k]of[[.005,.95,bc],[-.009,.85,mouth]])G.tube([[bx-.014,b0+q,.021,q>0?.019:.014],[bx+bl*.4,b0+q*.9,.015,.012],[bx+bl*.95*e,b0-.003,.001,.001]],6,3,rh,{col:k})
 else{const q=bk==0?1:1.15;B([[bx-.012,b0+.004,bw*q,bw*q],[bx+bl*.4,b0+.003,bw*.62,bw*.62],[bx+bl*.85,b0-.002,bw*.42,bw*.42],[bx+bl,b0-(bk==0?.01:.004),bw*.1,bw*.1]]);G.tube([[bx-.012,b0-.007,bw*.85,bw*.55],[bx+bl*.5,b0-.005,bw*.5,bw*.35],[bx+bl*.95,b0-.005,bw*.12,bw*.1]],6,3,rh,{col:mouth});if(bk==0&&L>.2&&a.form!='soar')G.ball([0,b0+.01,bx+bl*.22],.01,0xd8d0c8,rh,8,5,[1,.6,1.2])}
 if(M.knob)G.ball([0,b0+.022,bx+.012],.016,M.knob,rh,8,6);if(M.shield)G.ball([0,hy+.022,hz+.045*hd],.03,M.shield,rh,10,7,[.75,1.15,.5])
 // 눈
 if(M.owl){for(const s of[1,-1]){G.sheet(14,4,(u,v)=>{const A=u*TAU,R0=.014+.05*v;return [s*(.027+cos(A)*R0*.72),hy+.004+sin(A)*R0*1.12-(cos(A)*-1>.6?.01*v:0),hz+.102-.05*v*v]},rh,0xf4ece0,{cf:(u,v)=>v<.3?0xd8b890:v>.9?0xb08850:0xf8f4ea});G.eye([s*.027,hy+.012,hz+.1],.0125,s*.25,0x0a0806,0x1a120c,rh,{fw:1,pu:.8})}}
 else mir(s=>{const er=(small?.0125:raptor?.0125:long?.0085:.0105)*(M.big||1),e=[s*r*.84,hy+r*.2,hz+.016*hd];if(M.ring)G.ball([e[0]*.985,e[1],e[2]],er*1.42,M.ring,rh,12,8,[.28,1,1]);G.eye(e,er,s,M.i??0x3a2010,M.ring??0x14100c,rh,{fw:.3,pu:(M.i??0)<0x400000?.7:.55})})
 // 볏, 도가머리, 살주머니
 if(p.cr)for(let i=0;i<(a.k=='peafowl'?13:a.k=='bulbul'?9:a.k=='ouveapara'?6:2);i++){const pe=a.k=='peafowl',bu=a.k=='bulbul',k=pe?(i-6)/6:bu?(i%3-1)*.5:(i%2?.35:-.35),h=pe?.1:bu?.035:.1-.01*i,o=[k*(pe?.03:.02),hy+r*.9,hz-.01-(bu?i*.006:0)],e=[k*(pe?.07:.03),hy+r*.9+h,hz-(pe?.02:.05)-(bu?.02:0)];G.rod(o,e,pe?.0015:.006,pe?.0015:.0015,bu?c[2]:pe?0x1a2a50:i%2||a.k=='ouveapara'?0x1c2c18:0x201414,rh,5);if(pe||p.cr==1&&!bu)G.ball(e,pe?.009:.006,pe?0x2058c0:a.k=='hornpara'?0xb02018:0x2c6a30,rh,6,5)}
 if(p.cb){G.sheet(12,2,(u,v)=>[.004*(v-.5),hy+r*.75+v*(.03+.022*abs(sin(u*PI*4.5)))*sin(.25+u*2.7),hz+.05-u*.1],rh,0xc81c18);mir(s=>G.ball([s*.014,hy-.055,hz+.045],.014,0xc81c18,rh,8,6,[.35,1.7,.9]))}
 if(M.wattle)mir(s=>{G.ball([s*.03,hy+.014,hz+.05],.022,M.wattle,rh,8,6,[.3,1.2,1]);G.ball([s*.026,hy-.03,hz+.04],.02,M.wattle,rh,8,6,[.25,1.5,.8])})
 if(M.plume)for(const s of[.3,-.3])G.sheet(5,1,(u,v)=>[s*.02+(v-.5)*.008*(1-u),hy+.03-u*u*.07-u*.01,hz-.03-u*(M.plume<1?.07:.17)],rh,a.k=='nightheron'?0xf4f0e6:c[2]);
 if(a.k=='turkey')G.ball([0,hy-.06,hz+.035],.022,0xc02c24,rh,8,6,[.5,1.8,.7])
 // 꼬리
 const [tz,ty]=[S[0][0]+.03,S[0][1]],tl=p.t*.92+.03,nF=a.k=='peafowl'?27:p.nr&&p.t>.9?6:9,ta=-up*.55-(soar?0:.06),pea=a.k=='peafowl';for(let i=0;i<nF;i++){const k=(i/(nF-1)-.5)*2,ak=abs(k),sp=(p.fk?.15:p.t>.4&&bk==1?.24:raptor?.16:pea?.2:.11)*(soar?1.5:1),l=tl*(p.fk?.5+.5*ak**1.3:p.t>.9&&!pea?(ak<.25?1:.28):pea?.5+.5*rn(i*3,5):a.k=='cuckoo'?1:1-.16*ak*ak*(p.t>.38?2:1)),w=(pea?.03:.024)*(1+.3*(p.t<.2))*(p.t>.9&&!pea&&ak<.25?.45:1),x0=k*.016;G.sheet(6,2,(u,v)=>{const A=k*sp,z=u*l,q=(v-.5)*2*w*min(1,.45+u*1.4)*(p.fk?1-.45*u*ak:1);return [x0+sin(A)*z*1.05+q*cos(A),ty+.004*(nF/2-abs(i-nF/2))*.5+sin(ta)*z+(pea?-.06*u*u:-.02*u*u*(1-ak))-.006*abs(v-.5),tz-cos(A)*z*cos(ta)+q*sin(A)]},rt,0xffffff);if(pea&&l>tl*.6)G.ball([x0+sin(k*sp)*l*.9,ty+sin(ta)*l*.9-.045+.014,tz-l*.88],.022,0x1c3c8c,rh,8,5,[.8,.12,1.2])}
 if(a.k=='junglefowl')for(let i=0;i<7;i++){const k=(i-3)*.006,q=.8+.2*rn(i,4);G.sheet(7,1,(u,v)=>[k+(v-.5)*.03*(1-.5*u),ty+sin(u*2.1)*.24*q-.02,tz-.02-(u*.26+.06*u*u)*q],rt,i%2?0xa0d0c0:0xffffff)}
 const bodyM=put(g,G,t.m)
 // 접은 날개
 {const W=new Geo,tp=tl*.35;mir(s=>W.sheet(16,7,(u,v)=>{const z=.145-u*(.335+min(.14,tp)),k=sin(PI*cl(u*.86+.1)**.8),h=.088*fat*k**.75*(1-.25*u),yy=.032-.018*u+(v-.5)*-2*h*.9,[Z,Y]=tilt(z,yy),f=sin(PI*cl(v*.9+.06));const bod=u<.72?.1*fat*sqrt(max(.05,1-(yy/.115)**2))*cos(min(1.45,abs(z)*6.2)):.03;return [s*(max(.012,bod)*(u>.5?1-.55*ss(.5,1,u):1)+.012+.013*f*(1-u)),Y,Z]},rw,0xffffff,{flip:s<0}));put(g,W,t.m,'fold')}
 // 펼친 날개
 const sp=(p.sp||.85)*.62,nar=p.nr?.62:bk==3&&soar?.72:raptor?1.12:1,pt=p.nr||p.fk||a.k=='falcon';for(const s of[-1,1]){const W=new Geo;W.sheet(22,6,(u,v)=>{const le=.085+.075*nar*sin(min(1,u*1.9)*PI*.5)*(1-ss(.5,1,u))-(pt?.2:.06)*ss(.45,1,u)*(.6+u*.4),ch=(.21*nar*(1-.12*sin(u*3))*(1-ss(pt?.55:.8,1.02,u)*(pt?.93:.62))+.012);return [s*u*sp,.05*sin(u*2.6)*sp*1.0+.022*sin(v*2.6)*nar*(1-u*.6),le-v*ch]},ro,0xffffff,{flip:s>0});put(g,W,t.m,'wing',[s*.055,tilt(.05,.045)[1],tilt(.05,0)[0]-.04],{s})}
 // 다리
 if(lg>.05||!soar){const hip=lg+.02,rr=.0085*(L<.16?.85:1)*(raptor?1.5:long?.8:1)*(a.k=='duck'?1.3:1),foot=long||a.k=='swamphen'?.085:raptor?.06:.05;for(const s of[-1,1]){const W=new Geo,kn=[0,-lg*.42,-.028-lg*.06];W.tube([[.0,.01,.03,.034],[-.012,-lg*.16-.004,.02,.02],[kn[2]*.8,-lg*.34-.006,rr*1.1,rr*1.1]].map(q=>q),6,3,rb,{u0:.4,u1:.45});W.chain([[0,-lg*.28,-.02,rr*1.1],[...kn,rr],[0,-lg-.012,0,rr*.85]],c[6],rh,7);for(const q of[-.5,0,.5,PI]){const l=foot*(q==PI?.6:q?.9:1),m=[sin(q)*l*.55,-lg-.012,cos(q)*l*.55],e=[sin(q)*l,-lg-.017,cos(q)*l];W.chain([[0,-lg-.01,0,rr*.75],[...m,rr*.62],[...e,rr*.42]],c[6],rh,5);W.rod(e,[e[0]*1.16,e[1]-.005,e[2]*1.16],rr*.4,.0004,0x1a1614,rh,4)}if(a.k=='duck'||a.k=='pied'||soar)W.sheet(6,1,(u,v)=>[sin(-.5+u)*foot*.85*v,-lg-.014,cos(-.5+u)*foot*.85*v],rh,c[6]);put(g,W,t.m,'leg',[s*.036,hip,.005],{s})}}
 g.scale.setScalar(L*1.05);return g}
const LNd=h=>{const c=new T.Color(h).multiplyScalar(.72);return [c.r,c.g,c.b]}
