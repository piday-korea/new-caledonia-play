// 잡은 동물이 가방에서 무엇이 되는지. 포유류는 종마다 고기 이름이 다르고, 나머지는 무리 이름으로 묶는다 (사용자가 정함)
// 무리: {물건: [이름, 해당하는 종…]}. 첫 번째는 옛 저장과 물물교환에 쓰는 두루뭉술한 이름
const S=s=>s.split(' ').filter(Boolean)
export const KIN={
 meat:{meat:['고기',''],deer:['사슴고기','rusa'],boar:['멧돼지고기','pig'],beef:['소고기','cow'],horsem:['말고기','horse'],goatm:['염소고기','goat'],rabbitm:['토끼고기','rabbit'],ratm:['쥐고기','rat'],batm:['박쥐고기','bat vetulus longfinger']},
 bird:{bird:['새고기',''],chicken:['닭고기','junglefowl'],turkeym:['칠면조고기','turkey'],peam:['공작고기','peafowl'],duckm:['오리고기','duck'],pigeon:['비둘기고기','cloven fruitdove pacpigeon metalpigeon emerald spotdove notou'],seabird:['바닷새고기','gull roseate blacknape noddy whitetern crested booby redboob frigate tropic shearwater pied'],shorebird:['물새고기','reefheron whiteheron cattle nightheron whimbrel godwit turnstone goldplover tattler swamphen rail lapwing'],raptor:['맹금고기','goshawk browngos barnowl harrier whistkite osprey falcon']},
 lizard:{lizard:['도마뱀','leach crested2 gargoyle chahoua sarasin cham bavayia dierogekko housegecko litter marmo whiptail loyalskink terror']},
 insect:{insect:['곤충',''],butterfly:['나비','montrouzier gelon clitarchus gammab helcita petersi lyrnessa tiger monarch bolina villida leda'],moth:['나방','agrius hippotion eudocima'],dragonfly:['잠자리','orthetrum pantala damsel'],beeb:['벌','bee wasp'],cicada:['매미','gigas'],stickbug:['대벌레','phasma'],katydid:['여치','imperialis agnotecous'],beetle:['딱정벌레','rhino ladybird weevil longhorn'],roach:['바퀴벌레','cockroach'],spider:['거미','huntsman orb']},
 fish:{fish:['물고기',''],tuna:['참치','tuna'],mahi:['만새기','mahi'],barracuda:['꼬치고기','barracuda'],grouper:['바리','grouper peacock potato'],snapper:['도미','snapper blueline'],sweetlip:['어름돔','sweetlips'],trevally:['전갱이','trevally'],parrotf:['비늘돔','parrot'],damselfish:['자리돔','damsel1 chromis sergeant humbug'],clownfish:['흰동가리','clown clownorange'],butterflyf:['나비고기','threadfin raccoon banner moorish'],angelf:['천사고기','emperor angelsix'],tang:['쥐돔','bluetang convict unicorn'],wrasse:['놀래기','cleaner moonwrasse'],triggerf:['쥐치','trigger'],goatf:['촉수','goatfish'],rabbitf:['독가시치','rabbit2'],lionf:['쏠배감펭','lionfish'],mullet:['숭어','mullet'],milkf:['갯농어','milk'],trumpetf:['주벅대치','trumpet'],moray:['곰치','moray'],garden:['정원장어','garden'],rayf:['가오리','bluespot']},
 crab:{crab:['게','landcrab fiddler ghost mudcrab'],hermit:['집게','hermit'],lobster:['바닷가재','lobster'],slipper:['부채새우','slipper']},
 shell:{shell:['조개','clam'],topshell:['고둥','trochus'],cowrie:['개오지','cowrie']},
 squid:{squid:['오징어','squid'],octopus:['문어','octopus'],cuttle:['갑오징어','cuttle']},
 odd:{odd:['독 있는 생물',''],puffer:['복어','puffer boxfish'],stonef:['스톤피시','stonefish'],jelly:['해파리','jelly uproot'],starf:['불가사리','bluestar cushion crown'],cone:['청자고둥','cone'],nudi:['갯민숭달팽이','nudi'],anemone:['말미잘','anemone'],centi:['왕지네','centipede']}}
export const FAMK={},NAME={},OFK={}                    // 물건 → 무리, 물건 → 이름, 종 → 물건
for(const g in KIN)for(const k in KIN[g]){const[n,l]=KIN[g][k];FAMK[k]=g;NAME[k]=n;for(const s of S(l))OFK[s]=k}
export const group=g=>Object.keys(KIN[g]||{})
// 무리 이름으로 적힌 값({fish:2})을 그 종의 물건({tuna:2})으로
export const named=(k,get)=>{const o={};for(const i in get)o[KIN[i]&&OFK[k]&&FAMK[OFK[k]]==i?OFK[k]:i]=get[i];return o}
