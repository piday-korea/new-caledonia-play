// 뉴칼레도니아 생물 자료. 사는 곳 Z: F숲 M높은 산 숲 S덤불 G풀밭 T마을 B바닷가 W습지 L얕은 바다 O깊은 바다
// isl: gt 본섬, pin 일데팽, ouv 우베아, lif 리푸, mar 마레, bel 벨레프. act: D낮 N밤 B언제나
const A={}
const add=(cat,form,rows)=>{for(const[k,n,s,p,Z,o,d]of rows)A[k]={cat,form,n,s,p,Z,w:1,g:1,act:'D',...o,d}}
// 새 p: L 길이, c [등,배,머리,날개,꼬리,부리,다리], b 부리 [모양,길이], t 꼬리, nk 목, lg 다리, sp 날개
add('새','perch',[
['cloven','갈라진깃비둘기','Drepanoptila holosericea',{L:.28,c:[0x3f8f3a,0xe3d34a,0x58a04a,0x2f7a33,0x3c8a3c,0x3a4a3a,0xe8e8e0],b:[0,.05],t:.22},'FM',{isl:['gt','pin']},'초록빛 몸에 다리깃이 흰 고유종 비둘기. 날개깃 끝이 갈라져 날 때 휘파람 같은 소리가 납니다.'],
['fruitdove','붉은배과일비둘기','Ptilinopus greyi',{L:.22,c:[0x3c8b3a,0x8fae3e,0xb03a78,0x2f7a33,0x3f8a3f,0x8a9a50,0xa04a50],b:[0,.05],t:.22},'FST',{},'이마가 자주색인 작은 비둘기. 과일을 통째로 삼켜 씨앗을 퍼뜨립니다.'],
['pacpigeon','태평양황제비둘기','Ducula pacifica',{L:.38,c:[0x2f5a50,0xb59a98,0xa9b0b4,0x2a5548,0x1f4038,0x2a2a2a,0xa83a38],b:[0,.06],t:.26},'F',{isl:['lif','ouv','mar']},'로열티 제도에서 볼 수 있는 큰 비둘기. 섬과 섬 사이를 날아다니며 열매를 먹습니다.'],
['metalpigeon','흰목비둘기','Columba vitiensis',{L:.4,c:[0x3a4550,0x6a5560,0x5a5a66,0x303a46,0x252c34,0xc0a040,0xa83a38],b:[0,.06],t:.28},'FM',{w:.6},'목이 희고 몸에 금속 광택이 도는 숲비둘기입니다.'],
['hornpara','뿔앵무','Eunymphicus cornutus',{L:.32,c:[0x3c8f35,0x8cb53c,0xc03020,0x2f6fb0,0x3a78a8,0x8090a0,0x606060],b:[4,.06],t:.42,cr:1},'FM',{isl:['gt'],w:.6},'머리에 검붉은 깃 두 가닥이 뿔처럼 솟은 고유종 앵무. 본섬의 습한 숲에 삽니다.'],
['ouveapara','우베아앵무','Eunymphicus uvaeensis',{L:.3,c:[0x3f9a3c,0x86bb45,0x2c6a30,0x2f6fb0,0x3a78a8,0x606870,0x606060],b:[4,.06],t:.42,cr:1},'FST',{isl:['ouv'],w:2},'세계에서 우베아 섬에만 사는 앵무. 섬의 상징으로 보호받습니다.'],
['redpara','뉴칼레도니아앵무','Cyanoramphus saissetti',{L:.27,c:[0x4a9a3c,0x9abf48,0xb02a20,0x2f66a0,0x4a8a48,0x8090a0,0x606060],b:[4,.05],t:.42},'FM',{isl:['gt'],w:.5},'이마와 정수리가 붉은 본섬 고유종. 깊은 숲에서 드물게 보입니다.'],
['lorikeet','코코넛로리','Trichoglossus haematodus',{L:.27,c:[0x3a9a3a,0xe0702a,0x2f4fa8,0x2f8a35,0x4a9a3a,0xe0502a,0x606060],b:[4,.05],t:.4},'FSTG',{g:3,w:1.3},'무지개처럼 화려한 앵무. 솔처럼 생긴 혀로 꽃꿀을 핥아 먹고 떼로 시끄럽게 날아다닙니다.'],
['friarbird','뉴칼레도니아프라이어버드','Philemon diemenensis',{L:.32,c:[0x5a5048,0x8a8078,0x2c2a30,0x4a4240,0x3e3836,0x181818,0x404048],b:[1,.11],t:.32},'FSTG',{isl:['gt','lif','mar']},'얼굴에 깃털이 없고 부리가 긴 고유종 꿀빨이새. 목소리가 크고 꽃을 차지하려 다툽니다.'],
['crowhoney','까마귀꿀빨이새','Gymnomyza aubryana',{L:.38,c:[0x15151a,0x17171c,0x15151a,0x111116,0x111116,0xd0b050,0x909030],b:[1,.1],t:.36},'FM',{isl:['gt'],w:.12},'눈 둘레가 노랗고 붉은 검은 새. 남은 수가 매우 적어 심각한 멸종위기에 놓여 있습니다.'],
['barhoney','줄무늬꿀빨이새','Gliciphila undulata',{L:.19,c:[0x6a5a48,0xd8d0c0,0x4a4038,0x5a4c3e,0x4a3e34,0x181818,0x606060],b:[1,.1],t:.3},'FS',{isl:['gt']},'몸에 가는 물결무늬가 있는 고유종 꿀빨이새입니다.'],
['darkhoney','진갈색꿀빨이새','Lichmera incana',{L:.15,c:[0x6a6a5a,0x9a9a88,0x5a5a50,0x66684e,0x5a5c46,0x181818,0x404040],b:[1,.1],t:.32},'STG',{w:1.4},'뺨에 은빛 반점이 있고, 마을의 꽃나무에서도 흔히 보입니다.'],
['myzomela','뉴칼레도니아미조멜라','Myzomela caledonica',{L:.11,c:[0xb02018,0xb8b0a8,0xc8221a,0x1a1a1e,0x1a1a1e,0x181818,0x303030],b:[1,.11],t:.3},'FS',{isl:['gt']},'수컷의 머리와 등이 새빨간 아주 작은 고유종. 꽃꿀을 먹습니다.'],
['cardinal','진홍미조멜라','Myzomela cardinalis',{L:.12,c:[0xc0201a,0xc0201a,0xc8221a,0x141418,0x141418,0x181818,0x303030],b:[1,.11],t:.3},'FST',{isl:['lif','mar','ouv']},'로열티 제도에 사는, 온몸이 붉은 꿀빨이새입니다.'],
['gerygone','부채꼬리게리곤','Gerygone flavolateralis',{L:.1,c:[0x7a7a5a,0xe0cf60,0x707268,0x66664c,0x505040,0x202020,0x303030],b:[1,.05],t:.34},'FST',{w:1.3},'배 옆이 노란 작은 새. 공중에서 멈추듯 날며 벌레를 잡습니다.'],
['cuckooshrike','뉴칼레도니아할미새사촌','Analisoma analis',{L:.27,c:[0x4a5058,0x5a6068,0x484e56,0x3c4249,0x2c3036,0x181818,0x202020],b:[2,.05],t:.36},'FM',{isl:['gt'],w:.6},'아랫배가 밤색인 회색 고유종. 산지 숲의 높은 가지에서 지냅니다.'],
['mountshrike','남멜라네시아할미새사촌','Coracina caledonica',{L:.35,c:[0x50555c,0x565b62,0x3c4046,0x464b52,0x33373c,0x101010,0x202020],b:[2,.06],t:.34},'FM',{},'눈이 노란 큰 회색 새. 숲 꼭대기에서 휘파람 같은 소리를 냅니다.'],
['triller','긴꼬리트릴러','Lalage leucopyga',{L:.17,c:[0x18181c,0xf0eee8,0x18181c,0x202024,0x18181c,0x181818,0x202020],b:[2,.05],t:.38},'FSTG',{},'검은색과 흰색이 또렷한 새. 숲가와 마을에서 벌레와 열매를 먹습니다.'],
['whistler','뉴칼레도니아휘파람새','Pachycephala caledonica',{L:.16,c:[0x6a7040,0xd89a30,0x5a6068,0x5c6238,0x4c5230,0x181818,0x404040],b:[2,.05],t:.3},'FM',{isl:['gt']},'배가 주황빛 도는 노란색인 고유종. 맑은 휘파람 소리로 노래합니다.'],
['rufous','붉은배휘파람새','Pachycephala rufiventris',{L:.17,c:[0x6a7078,0xc88a50,0x50565e,0x5a6068,0x40454c,0x181818,0x404040],b:[2,.05],t:.3},'FS',{},'마른 숲과 덤불에서 큰 소리로 지저귀는 새입니다.'],
['woodswallow','흰가슴숲제비','Artamus leucorynchus',{L:.18,c:[0x3a4048,0xf4f2ee,0x363c44,0x2e343b,0x262b31,0x8aa0b0,0x303030],b:[0,.07],t:.22},'GST',{g:3},'전깃줄과 마른 가지에 나란히 앉아 있다가 날아올라 벌레를 낚아챕니다.'],
['streakfan','줄무늬부채꼬리새','Rhipidura verreauxi',{L:.15,c:[0x4a4038,0xd8cdb8,0x3e352e,0x42382f,0x2c2520,0x181818,0x303030],b:[1,.04],t:.5},'FM',{},'긴 꼬리를 부채처럼 폈다 접으며 숲 그늘에서 벌레를 쫓습니다.'],
['greyfan','회색부채꼬리새','Rhipidura albiscapa',{L:.14,c:[0x50565c,0xe0cfa8,0x40454b,0x464b51,0x30343a,0x181818,0x303030],b:[1,.04],t:.5},'FST',{w:1.3},'사람 곁까지 다가와 날아오르는 벌레를 잡아먹는 겁 없는 새입니다.'],
['shrikebill','남방때까치딱새','Clytorhynchus pachycephaloides',{L:.19,c:[0x7a5c40,0xb09070,0x74573c,0x6c5038,0x5c4430,0x303030,0x505050],b:[2,.08],t:.32},'FM',{w:.7},'튼튼한 부리로 마른 잎을 뒤져 벌레를 찾는 숲새입니다.'],
['flycatcher','멜라네시아딱새','Myiagra caledonica',{L:.14,c:[0x26405a,0xf0eae2,0x22384e,0x24394f,0x1c2c3c,0x202830,0x202020],b:[2,.05],t:.34},'FS',{},'수컷은 푸른 광택이 도는 검은색이고 암컷은 목이 주황색입니다.'],
['robin','노란배울새','Eopsaltria flaviventris',{L:.14,c:[0x5a5c50,0xe0cc50,0x5c6058,0x505247,0x40423a,0x181818,0x707060],b:[2,.04],t:.28,lg:.2},'FM',{isl:['gt']},'숲 아래쪽 줄기에 옆으로 붙어 땅 위의 벌레를 노리는 고유종입니다.'],
['whiteeye','초록등동박새','Zosterops xanthochrous',{L:.12,c:[0x6a8a3a,0xe6e2c8,0x6c8c3a,0x5c7a34,0x50692e,0x202020,0x505860],b:[1,.05],t:.26},'FM',{isl:['gt','mar'],g:3},'눈 둘레가 흰 고유종. 작은 무리가 숲 가지 사이를 옮겨 다닙니다.'],
['silvereye','은눈동박새','Zosterops lateralis',{L:.12,c:[0x7a8a4a,0xd8d4c8,0x7a923e,0x6c7c42,0x5c6a3a,0x202020,0x505860],b:[1,.05],t:.26},'STG',{g:4,w:1.5},'정원과 덤불에서 가장 쉽게 만나는 작은 새. 과일과 꽃꿀, 벌레를 먹습니다.'],
['lifoubig','큰리푸동박새','Zosterops inornatus',{L:.14,c:[0x6c7a44,0xd6d2bc,0x6e7c46,0x5e6c3c,0x525e34,0x907060,0x505860],b:[1,.07],t:.26},'FS',{isl:['lif'],w:1.5},'리푸 섬에만 사는 큰 동박새. 눈 둘레에 흰 고리가 없습니다.'],
['lifousmall','작은리푸동박새','Zosterops minutus',{L:.1,c:[0x86a83a,0xe8d84a,0x8cae3c,0x749434,0x62802e,0x202020,0x505860],b:[1,.05],t:.26},'FST',{isl:['lif'],g:3,w:1.5},'리푸 섬에만 사는 노란빛 작은 동박새입니다.'],
['starling','줄무늬찌르레기','Aplonis striata',{L:.18,c:[0x1c2a30,0x22323a,0x1c2a30,0x18242a,0x18242a,0x141414,0x202020],b:[0,.07],t:.24},'FST',{g:2},'수컷은 윤기 나는 검은색, 암컷은 회색인 고유종. 눈이 붉은 주황색입니다.'],
['parrotfinch','붉은목앵무핀치','Erythrura psittacea',{L:.12,c:[0x3c9a3a,0x4ba648,0xc8261c,0x338a33,0xb82a20,0x181818,0x907060],b:[0,.06],t:.26},'SGF',{isl:['gt'],g:3},'초록 몸에 얼굴과 꼬리가 새빨간 고유종. 풀씨를 먹습니다.'],
['bulbul','붉은엉덩이직박구리','Pycnonotus cafer',{L:.2,c:[0x4a3e36,0x8a7c70,0x17161a,0x42382f,0x241f1c,0x181818,0x303030],b:[1,.06],t:.34,cr:1},'TSG',{isl:['gt'],g:2,w:1.3},'사람이 들여온 외래종. 과일밭에 해를 끼치고 토종 새의 자리를 빼앗습니다.'],
['swiftcuckoo','금빛뻐꾸기','Chrysococcyx lucidus',{L:.17,c:[0x3c7a5a,0xe6ece0,0x4a7a5c,0x35704f,0x35604a,0x202020,0x404040],b:[1,.05],t:.34},'FS',{w:.6},'등이 구릿빛 초록인 작은 뻐꾸기. 게리곤의 둥지에 알을 낳습니다.'],
['fancuckoo','부채꼬리뻐꾸기','Cacomantis flabelliformis',{L:.25,c:[0x4a5560,0xc08a58,0x5a6570,0x434d57,0x2c333a,0x202020,0xb0a040],b:[1,.05],t:.46},'FM',{w:.6},'내려가는 가락의 떨리는 소리로 우는 뻐꾸기입니다.'],
['kingfisher','신성물총새','Todirhamphus sanctus',{L:.22,c:[0x2f8a98,0xf0dcb8,0x2c7f8c,0x2a78a0,0x2a6a90,0x26282c,0x505050],b:[3,.15],t:.2},'BWGST',{w:1.5},'전깃줄이나 가지에 앉아 게, 도마뱀, 곤충을 노리는 청록색 새입니다.'],
['grassbird','뉴칼레도니아덤불새','Megalurulus mariei',{L:.18,c:[0x6a5238,0xe0d2b8,0x5c4630,0x5f4932,0x4c3a28,0x2a2420,0x907868],b:[1,.05],t:.5},'SG',{isl:['gt'],w:.6},'풀과 고사리 덤불 속에 숨어 지내 보기 어려운 고유종입니다.'],
['goshawk','흰배새매','Accipiter haplochrous',{L:.37,c:[0x2c3036,0xf2f0ea,0x26292f,0x282c32,0x22262b,0x303030,0xd0a030],b:[2,.05],t:.4,lg:.2},'FMS',{isl:['gt'],w:.35},'머리와 등이 검고 배가 흰 고유종 맹금. 숲에서 도마뱀과 새를 사냥합니다.'],
['browngos','갈색참매','Accipiter fasciatus',{L:.45,c:[0x5a5550,0xb8805c,0x666670,0x504b46,0x4a4540,0x303030,0xd0b030],b:[2,.05],t:.4,lg:.2},'GSF',{w:.35},'배에 가는 적갈색 줄무늬가 있는 매입니다.'],
['barnowl','가면올빼미','Tyto javanica',{L:.34,c:[0xc49a5c,0xf4eee0,0xf2e8d8,0xb89058,0xc8a872,0xd8cfc0,0xc0b0a0],b:[2,.03],t:.16,hd:1.5},'GST',{act:'N',w:.8},'하트 모양의 흰 얼굴로 소리를 모아 어둠 속에서 쥐를 잡습니다.'],
['nightheron','난킨해오라기','Nycticorax caledonicus',{L:.56,c:[0xb06a3c,0xf0e2cc,0x20242c,0xa86438,0xa06038,0x26282c,0xc8b040],b:[3,.12],t:.12,nk:.1,lg:.2},'WB',{act:'N'},'해 질 무렵부터 물가에서 물고기와 게를 잡는 적갈색 해오라기입니다.']])
add('새','ground',[
['rail','띠무늬뜸부기','Gallirallus philippensis',{L:.3,c:[0x6a5638,0xb8b4a8,0x8a5030,0x5c4a30,0x54442e,0x907060,0x907868],b:[1,.1],t:.12,lg:.22,nk:.06},'GTSW',{w:1.3},'길가 풀숲에서 불쑥 나타나 달려가는 뜸부기입니다.'],
['swamphen','호주자색쇠물닭','Porphyrio melanotus',{L:.46,c:[0x1c2030,0x2c3c9a,0x1c2030,0x1a1e2c,0x1a1e2c,0xc8281c,0xb85040],b:[0,.1],t:.1,lg:.36,nk:.12},'WG',{w:1.2,g:2},'붉은 부리와 이마판이 눈에 띄는 보랏빛 물새입니다.'],
['emerald','태평양에메랄드비둘기','Chalcophaps longirostris',{L:.25,c:[0x2f8a50,0x9a6058,0x8a5a5a,0x2c8048,0x40302c,0xd06030,0xb05048],b:[0,.07],t:.24},'FS',{},'날개가 에메랄드빛인 비둘기. 숲 바닥을 걸으며 씨앗을 찾습니다.'],
['spotdove','목점박이비둘기','Spilopelia chinensis',{L:.31,c:[0x8a7668,0xb89a94,0xa89a9a,0x7c6a5c,0x5c5048,0x303030,0xa84840],b:[0,.06],t:.4},'TG',{isl:['gt'],g:2,w:1.4},'목에 바둑판 무늬가 있는 외래종 비둘기. 마을에서 흔합니다.'],
['peafowl','공작','Pavo cristatus',{L:1,c:[0x2a6a60,0x1c4a9a,0x1c50a8,0x8a7a60,0x2f7a48,0x909080,0x807060],b:[0,.03],t:.9,nk:.22,lg:.24,cr:1},'GST',{isl:['gt','lif'],w:.2},'들여온 뒤 목장 둘레에서 야생으로 사는 외래종입니다.'],
['turkey','칠면조','Meleagris gallopavo',{L:1,c:[0x3a2c24,0x3f3028,0xa0605c,0x3a2e28,0x4a3a2e,0xc0a080,0xa06050],b:[0,.03],t:.3,nk:.16,lg:.26},'G',{isl:['gt'],g:3,w:.3},'서해안 목장 풀밭에서 야생으로 살아가는 외래종입니다.'],
['junglefowl','닭','Gallus gallus',{L:.5,c:[0xa04a1c,0x3a2418,0xc07028,0x8a3c18,0x16302c,0xb09060,0x909078],b:[0,.05],t:.36,nk:.12,lg:.24,cb:1},'TG',{g:3},'마을을 자유롭게 돌아다니는 닭. 일부는 야생으로 삽니다.'],
['myna','인도구관조','Acridotheres tristis',{L:.24,c:[0x5a4030,0x7a5a44,0x17161a,0x503828,0x26201c,0xe0b020,0xe0b020],b:[0,.08],t:.22,lg:.2},'TG',{isl:['gt','lif','mar'],g:3,w:1.6},'눈가와 부리가 노란 외래종. 도시와 마을 어디에나 있습니다.'],
['sparrow','집참새','Passer domesticus',{L:.15,c:[0x7a5436,0xb0aaa0,0x6c6058,0x6a482e,0x4c3c30,0x303030,0x907060],b:[0,.05],t:.28},'T',{isl:['gt','lif'],g:4,w:1.4},'사람 곁에 사는 외래종 참새입니다.'],
['waxbill','단풍새','Estrilda astrild',{L:.11,c:[0x8a7560,0xc09a88,0x9a8878,0x7c6854,0x50443a,0xc8281c,0x303030],b:[0,.05],t:.36},'G',{isl:['gt'],g:6},'눈가와 부리가 붉은 작은 외래종. 떼 지어 풀씨를 먹습니다.'],
['munia','밤색가슴문조','Lonchura castaneothorax',{L:.11,c:[0x8a5c3a,0xf0ece2,0x3c3430,0x7c5232,0xb08a40,0x8a98a8,0x606060],b:[0,.07],t:.26},'G',{isl:['gt'],g:6},'논과 풀밭에 떼로 내려앉는 외래종입니다.'],
['lapwing','가면물떼새','Vanellus miles',{L:.35,c:[0x8a7c68,0xf4f2ec,0x1a1a1e,0x7a6e5c,0xe8e4da,0xe0c030,0xa04a48],b:[3,.09],t:.14,lg:.34},'GW',{isl:['gt'],g:2},'얼굴에 노란 살가죽이 늘어진 물떼새. 풀밭에서 큰 소리로 경계합니다.']])
add('새','wade',[
['reefheron','태평양흑로','Egretta sacra',{L:.62,c:[0x4a545e,0x525c66,0x4a545e,0x434c55,0x434c55,0xa09058,0x9a9a50],b:[3,.14],t:.1,nk:.3,lg:.4},'BW',{w:1.5},'바위 해안과 산호초에서 물고기를 노리는 백로. 회색형과 흰색형이 있습니다.'],
['whiteheron','흰얼굴왜가리','Egretta novaehollandiae',{L:.68,c:[0x7a8a98,0xa8b0b4,0xf2f2ee,0x6c7b88,0x6c7b88,0x26282c,0xc0b050],b:[3,.14],t:.1,nk:.34,lg:.42},'WBG',{w:1.3},'얼굴만 흰 회청색 왜가리. 논과 갯벌, 풀밭을 걷습니다.'],
['cattle','황로','Ardea coromanda',{L:.5,c:[0xf4f2ec,0xf4f2ec,0xe0b070,0xf4f2ec,0xf4f2ec,0xe0b040,0x40403a],b:[3,.1],t:.1,nk:.2,lg:.34},'G',{isl:['gt'],g:3,w:.5},'소 곁을 따라다니며 튀어 오르는 벌레를 먹습니다.'],
['whimbrel','중부리도요','Numenius phaeopus',{L:.42,c:[0x7a6850,0xd8ccb4,0x7c6a52,0x6c5c46,0x8a7860,0x4a3a30,0x78848c],b:[5,.24],t:.14,nk:.12,lg:.34},'BW',{g:2},'아래로 휜 긴 부리로 갯벌의 게를 잡는 철새입니다.'],
['godwit','큰뒷부리도요','Limosa lapponica',{L:.38,c:[0x86745c,0xe0d4bc,0x86745c,0x76664f,0xa89880,0xc08070,0x404040],b:[3,.26],t:.14,nk:.12,lg:.32},'BW',{g:3,w:.8},'알래스카에서 태평양을 쉬지 않고 건너오는 철새입니다.'],
['turnstone','꼬까도요','Arenaria interpres',{L:.23,c:[0x8a5a34,0xf4f0e8,0x40352c,0x6a4a30,0x2c2826,0x202020,0xd87030],b:[3,.09],t:.16,lg:.16},'B',{g:3},'부리로 돌을 뒤집어 먹이를 찾는 작은 물새입니다.'],
['goldplover','검은가슴물떼새','Pluvialis fulva',{L:.25,c:[0x9a8248,0xc8b890,0x8c7844,0x86723f,0x746238,0x202020,0x606468],b:[0,.08],t:.16,lg:.26},'BG',{g:4,w:1.2},'알래스카와 시베리아에서 번식하고 이곳에서 겨울을 나는 철새입니다.'],
['tattler','노랑발도요','Tringa brevipes',{L:.25,c:[0x7a8084,0xe6e6e2,0x7a8084,0x6c7276,0x6c7276,0x303030,0xd0b040],b:[3,.13],t:.18,lg:.22},'BW',{},'바닷가 바위와 갯벌을 혼자 걷는 회색 도요입니다.'],
['duck','태평양검둥오리','Anas superciliosa',{L:.55,c:[0x4a3c30,0x6c5a48,0xc0a880,0x42352a,0x42352a,0x6a7480,0xa08050],b:[6,.1],t:.12,nk:.14,lg:.1},'W',{g:3,w:1.2},'눈을 가로지르는 검은 줄이 있는 오리. 강과 늪에 삽니다.'],
['pied','작은얼룩가마우지','Microcarbo melanoleucos',{L:.58,c:[0x16181c,0xf4f2ec,0x16181c,0x16181c,0x16181c,0xd8b848,0x202020],b:[3,.08],t:.28,nk:.24,lg:.08},'WB',{w:1.2},'잠수해서 먹이를 잡은 뒤 날개를 펴고 말리는 가마우지입니다.']])
add('새','soar',[
['harrier','태평양개구리매','Circus approximans',{L:.56,c:[0x5a4232,0xa07c58,0x54402f,0x4c392c,0x9a948a,0x303030,0xd0b030],b:[2,.05],t:.36,sp:1.15},'GSW',{h:14,w:.6},'풀밭 위를 낮게 미끄러지며 쥐와 새를 찾는 맹금입니다.'],
['whistkite','휘파람솔개','Haliastur sphenurus',{L:.55,c:[0x8a6c4c,0xb89a74,0xc0a888,0x5c4836,0xb8a890,0x404040,0xb0a890],b:[2,.05],t:.38,sp:1.2},'GWBT',{h:28,w:.7},'휘파람처럼 떨어지는 소리로 우는 솔개입니다.'],
['osprey','물수리','Pandion haliaetus',{L:.56,c:[0x40342c,0xf4f2ec,0xf0ece2,0x3a2f28,0x6c5c4c,0x303030,0xa0a8a8],b:[2,.05],t:.28,sp:1.45},'BL',{h:26,w:.6},'물고기만 먹고 사는 맹금. 석호의 등대와 섬 바위에 큰 둥지를 짓습니다.'],
['falcon','매','Falco peregrinus',{L:.42,c:[0x2c3640,0xe0cdb0,0x20262c,0x28313a,0x3a444e,0x404850,0xd0b030],b:[2,.04],t:.28,sp:1.15},'FMG',{h:50,w:.25},'하늘에서 내리꽂히며 사냥하는, 세상에서 가장 빠른 새입니다.'],
['swiftlet','흰허리칼새','Aerodramus spodiopygius',{L:.11,c:[0x2c2c30,0x6c6864,0x2c2c30,0x242428,0x28282c,0x181818,0x303030],b:[0,.02],t:.3,sp:1.3,nr:1},'FGST',{h:12,g:5,w:1.3,v:2.6},'동굴에 둥지를 짓고, 어둠 속에서 혀 차는 소리로 길을 찾습니다.'],
['satin','윤기칼새','Collocalia uropygialis',{L:.1,c:[0x1c2c48,0xe8e6e2,0x1c2c48,0x182438,0x182438,0x181818,0x303030],b:[0,.02],t:.24,sp:1.2,nr:1},'FST',{h:8,g:3,v:2.4},'등이 푸르게 빛나는 아주 작은 칼새. 나무 사이를 재빠르게 납니다.'],
['swallow','태평양제비','Hirundo tahitica',{L:.13,c:[0x1f2f50,0xb0a8a0,0xa05028,0x1c2944,0x1c2944,0x181818,0x303030],b:[0,.03],t:.34,sp:1.15,fk:1,nr:1},'TBGW',{h:5,g:3,v:2.2},'처마와 다리 밑에 진흙 둥지를 짓는 제비입니다.'],
['gull','은갈매기','Chroicocephalus novaehollandiae',{L:.4,c:[0xb0b8be,0xf8f8f6,0xf8f8f6,0xa8b0b6,0xf4f4f2,0xd03020,0xd03020],b:[3,.07],t:.24,sp:1.15},'BLT',{h:9,g:3,w:1.6},'부리와 다리가 붉은 갈매기. 항구와 해변에서 가장 흔합니다.'],
['crested','큰제비갈매기','Thalasseus bergii',{L:.46,c:[0x9aa0a6,0xf8f8f6,0x202226,0x8e949a,0xb0b4b8,0xe0cc40,0x202020],b:[3,.11],t:.3,sp:1.15,fk:1},'BL',{h:11,g:2,w:1.3},'뒷머리에 검은 깃이 선 제비갈매기. 물로 뛰어들어 고기를 잡습니다.'],
['roseate','긴꼬리제비갈매기','Sterna dougallii',{L:.36,c:[0xc8ced2,0xfaf4f4,0x1a1c20,0xbcc2c8,0xf4f4f4,0x3a2020,0xd06040],b:[3,.1],t:.5,sp:1,fk:1},'LB',{h:10,g:3},'석호의 작은 섬에서 번식하는, 꼬리가 긴 제비갈매기입니다.'],
['blacknape','검은목제비갈매기','Sterna sumatrana',{L:.33,c:[0xe4e8ea,0xfcfcfa,0xf4f4f4,0xdce0e4,0xf8f8f8,0x181818,0x181818],b:[3,.1],t:.44,sp:1,fk:1},'LB',{h:8,g:3},'흰 몸에 눈 뒤로 검은 띠를 두른 제비갈매기입니다.'],
['whitetern','흰제비갈매기','Gygis alba',{L:.3,c:[0xfafafa,0xfcfcfc,0xfafafa,0xf6f6f6,0xf6f6f6,0x202838,0x405060],b:[3,.09],t:.3,sp:1.15,fk:1},'LO',{h:12,g:2,w:.5},'온몸이 눈처럼 흰 바닷새. 둥지 없이 가지 위에 알을 하나 낳습니다.'],
['noddy','검은제비갈매기','Anous minutus',{L:.37,c:[0x1e1a1a,0x221d1d,0xd8d4d0,0x1a1616,0x1a1616,0x141414,0x201a18],b:[3,.1],t:.34,sp:1,fk:1},'LOB',{h:6,g:5,w:1.3},'이마가 흰 검은 바닷새. 작은 섬의 나무에 무리 지어 둥지를 틉니다.'],
['booby','갈색얼가니새','Sula leucogaster',{L:.72,c:[0x3c2c24,0xf4f2ec,0x3a2a22,0x35261f,0x35261f,0xc8c090,0xc8c070],b:[3,.1],t:.28,sp:1,nk:.05},'OL',{h:14,w:.9},'바다로 곤두박질해 물고기를 잡는 큰 바닷새입니다.'],
['redboob','붉은발얼가니새','Sula sula',{L:.7,c:[0xf2efe8,0xf6f4ee,0xf0e4c8,0xe8e4dc,0xf2efe8,0x7098b8,0xd03828],b:[3,.1],t:.3,sp:1,nk:.05},'O',{h:16,w:.7},'발이 선명한 붉은색인 얼가니새입니다.'],
['frigate','작은군함조','Fregata ariel',{L:.76,c:[0x141418,0x17171b,0x141418,0x101014,0x101014,0x505860,0x302020],b:[3,.11],t:.5,sp:1.3,fk:1},'OLB',{h:55,g:2,w:.7},'물에 내려앉지 못해 다른 새의 먹이를 공중에서 빼앗습니다.'],
['tropic','흰꼬리열대새','Phaethon lepturus',{L:.45,c:[0xfafaf8,0xfcfcfa,0xf8f8f6,0xf4f4f2,0xfcfcfa,0xe0a030,0x303030],b:[3,.09],t:1,sp:1.05,nr:1},'OLB',{h:30,w:.5},'몸보다 긴 흰 꼬리깃을 휘날리며 나는 바닷새입니다.'],
['shearwater','쐐기꼬리슴새','Ardenna pacifica',{L:.43,c:[0x42362e,0x52443a,0x40342c,0x3a2f28,0x3a2f28,0x505058,0xc09a88],b:[3,.07],t:.34,sp:1.15,nr:1},'OB',{h:3,g:3,w:1.2,act:'B'},'밤이면 섬의 굴 둥지로 돌아와 아기 울음 같은 소리를 냅니다.']])
// 포유류와 들짐승 p: L 몸길이 H 어깨높이 c [등,배,머리]
add('포유류','quad',[
['rusa','루사사슴','Rusa timorensis',{L:1.45,H:.95,c:[0x7a5a3c,0xa88a68,0x7a5c40],ant:1,tl:.18,nk:.4},'GSF',{isl:['gt'],g:3,act:'B',flee:16},'19세기에 들여온 사슴. 수가 크게 늘어 숲을 망가뜨리고 있으며, 고기는 이곳의 대표 음식입니다.'],
['pig','멧돼지','Sus scrofa',{bd:0.62,L:1.2,H:.62,c:[0x2c2622,0x3a322c,0x2c2622],tl:.15,nk:.05,sn:1},'FMS',{isl:['gt'],g:2,act:'B',w:.8,flee:10},'야생으로 돌아간 돼지. 숲 바닥을 파헤쳐 식물과 달팽이를 해칩니다.'],
['cow','소','Bos taurus',{bd:0.56,L:2.1,H:1.3,c:[0x8a5230,0x9a6a48,0x7c4828],tl:.7,nk:.25,hn:1},'G',{isl:['gt'],g:4,w:.9},'서해안은 소를 키우는 목장 지대. 말을 타고 소를 모는 카우보이 문화가 있습니다.'],
['horse','말','Equus caballus',{bd:0.46,L:2.1,H:1.5,c:[0x5c3a24,0x6a4630,0x54341f],tl:.75,nk:.75,mn:1},'G',{isl:['gt'],g:2,w:.5},'서해안 목장에서 소몰이에 쓰는 말입니다.'],
['goat','염소','Capra hircus',{bd:0.52,L:1.1,H:.65,c:[0xd8d0c0,0xe8e2d6,0xa08060],tl:.12,nk:.3,hn:1},'GS',{g:3,w:.5},'일부 섬과 목장에서 사는 염소. 어린 나무를 먹어 치웁니다.'],
['dog','개','Canis familiaris',{bd:0.42,L:.8,H:.5,c:[0xb08a5c,0xd8c4a0,0x9a7448],tl:.3,nk:.2,sn:1},'T',{act:'B',flee:2},'마을마다 자유롭게 지내는 개. 풀려난 개는 카구에게 가장 큰 위협입니다.'],
['cat','고양이','Felis catus',{bd:0.48,L:.5,H:.26,c:[0x8a7c6c,0xb0a494,0x86786a],tl:.3,nk:.08},'TGF',{act:'B',w:.5,flee:7},'야생이 된 고양이는 토종 새와 도마뱀을 많이 잡아먹습니다.'],
['rabbit','굴토끼','Oryctolagus cuniculus',{bd:0.8,L:.4,H:.16,c:[0x8a7862,0xd0c4b0,0x8a7862],tl:.05,nk:.08,er:1},'G',{isl:['gt'],g:2,w:.4,act:'B',flee:9},'들여온 외래종. 어린 식물을 갉아 먹습니다.'],
['rat','곰쥐','Rattus rattus',{bd:0.8,L:.18,H:.05,c:[0x4c423a,0x8a8076,0x4c423a],tl:.2,nk:.02},'FTSG',{act:'N',flee:5},'배를 타고 들어온 외래종. 새의 알과 도마뱀, 씨앗을 먹어 생태계에 큰 피해를 줍니다.']])
add('포유류','batfly',[
['ornate','장식날여우박쥐','Pteropus ornatus',{L:.28,sp:.55,c:[0x4c3424,0xb87838]},'FS',{act:'N',g:3,w:1.4},'목덜미가 금빛인 고유종 과일박쥐. 꽃가루와 씨앗을 옮겨 숲을 되살립니다.'],
['vetulus','뉴칼레도니아날여우박쥐','Pteropus vetulus',{L:.18,sp:.38,c:[0x5c4a3c,0x8a7460]},'FM',{act:'N',g:2,isl:['gt']},'이곳 날여우박쥐 가운데 가장 작은 고유종입니다.'],
['notopteris','긴꼬리과일박쥐','Notopteris neocaledonica',{L:.12,sp:.32,c:[0x5c4c3e,0x7c6a58]},'FM',{act:'N',g:3,isl:['gt'],w:.8},'꼬리가 긴 드문 과일박쥐. 동굴에서 무리 지어 쉽니다.'],
['longfinger','긴가락박쥐','Miniopterus australis',{L:.06,sp:.16,c:[0x3a302a,0x54483e]},'FSGT',{act:'N',g:5,w:1.5},'초음파로 날벌레를 찾아 잡는 작은 박쥐입니다.'],
['wattled','뉴칼레도니아귓불박쥐','Chalinolobus neocaledonicus',{L:.06,sp:.15,c:[0x2c2420,0x3c322c]},'FT',{act:'N',g:2,isl:['gt'],w:.6},'본섬에만 사는 작은 식충박쥐로 멸종위기종입니다.']])
add('포유류','dolphin',[
['spinner','스피너돌고래','Stenella longirostris',{L:1.9,c:[0x4a5560,0xe0e0dc],bk:1},'LO',{g:6,w:.5,act:'B'},'물 위로 뛰어올라 몸을 팽이처럼 돌리는 돌고래입니다.'],
['bottlenose','남방큰돌고래','Tursiops aduncus',{L:2.5,c:[0x5c656e,0xc8cccc],bk:.7},'LO',{g:3,w:.5,act:'B'},'석호 안쪽까지 들어와 일 년 내내 볼 수 있는 돌고래입니다.'],
['kogia','난쟁이향고래','Kogia sima',{L:2.6,c:[0x3c444c,0xa8a8a8],bk:0},'O',{w:.15,act:'B'},'2.7m까지 자라는 작은 고래. 놀라면 붉은 액체를 뿜어 몸을 숨깁니다.']])
// 파충류와 양서류 p: L 전체길이 W 굵기 c [등,배,무늬]
add('파충류와 양서류','gecko',[
['leach','거대도마뱀붙이','Rhacodactylus leachianus',{L:.38,W:1.5,t:.3,c:[0x6c6a50,0xb0a890,0xb8b49c]},'FM',{act:'N',isl:['gt','pin'],w:1},'세계에서 가장 큰 도마뱀붙이. 으르렁거리는 듯한 소리를 냅니다.'],
['crested2','볏도마뱀붙이','Correlophus ciliatus',{L:.2,W:1.1,t:.45,c:[0xb07040,0xd8b890,0xe0b070],cr:1},'F',{act:'N',isl:['gt','pin'],w:.9},'눈 위에 속눈썹 같은 돌기가 난 고유종. 멸종한 줄 알았다가 1994년에 다시 발견됐습니다.'],
['gargoyle','가고일도마뱀붙이','Rhacodactylus auriculatus',{L:.21,W:1.2,t:.42,c:[0x7c6c5c,0xc0b0a0,0xa84c30]},'SF',{act:'N',isl:['gt'],w:1},'머리에 뿔처럼 튀어나온 혹이 있는 고유종. 남쪽의 마키 덤불에 삽니다.'],
['chahoua','이끼도마뱀붙이','Mniarogekko chahoua',{L:.25,W:1.2,t:.45,c:[0x6c7c50,0xb8b8a0,0xb08060]},'F',{act:'N',isl:['gt'],w:.7},'이끼 낀 나무껍질과 똑같은 무늬로 몸을 숨깁니다.'],
['sarasin','사라신도마뱀붙이','Correlophus sarasinorum',{L:.26,W:1.1,t:.48,c:[0x7a6c58,0xb8ac98,0xe0dccc]},'F',{act:'N',isl:['gt'],w:.6},'본섬 남부에만 사는 큰 도마뱀붙이입니다.'],
['cham','카멜레온도마뱀붙이','Eurydactylodes agricolae',{L:.1,W:1,t:.45,c:[0x9aa06a,0xd0d0b0,0xe0c060]},'FS',{act:'N',isl:['gt'],w:.8},'비늘이 큰 조각보처럼 보이는 작은 고유종. 위협을 받으면 꼬리에서 끈끈한 액체를 냅니다.'],
['bavayia','바바이아도마뱀붙이','Bavayia cyclura',{L:.14,W:1,t:.5,c:[0x6c5640,0xc0b090,0xd0b070]},'FMS',{act:'N',w:1.4},'뉴칼레도니아의 도마뱀붙이 가운데 종 수가 가장 많은 무리로, 40종이 넘게 알려져 있습니다.'],
['dierogekko','줄무늬도마뱀붙이','Dierogekko validiclavis',{L:.08,W:.9,t:.5,c:[0x8a6c4c,0xd0c0a0,0x4c3828]},'SM',{act:'N',isl:['gt'],w:.8},'본섬 북부 산지에 사는 아주 작은 고유종입니다.'],
['housegecko','집도마뱀붙이','Hemidactylus frenatus',{L:.11,W:.9,t:.5,c:[0xb8a890,0xe0d8c8,0x8a7a68]},'T',{act:'N',w:2},'밤에 불빛 둘레에서 벌레를 잡으며 혀 차는 소리를 내는 외래종입니다.']])
add('파충류와 양서류','skink',[
['litter','뉴칼레도니아낙엽도마뱀','Caledoniscincus austrocaledonicus',{L:.12,W:.8,t:.58,c:[0x6c5238,0xd8d0b8,0xe0d8c0]},'FSTG',{w:2},'낙엽 사이를 재빨리 오가는, 가장 흔히 보이는 도마뱀입니다.'],
['marmo','대리석목도마뱀','Marmorosphax tricolor',{L:.13,W:.9,t:.55,c:[0x54442f,0xe0c070,0x26201a]},'FM',{isl:['gt']},'목에 대리석 무늬가 있는 고유종. 알이 아니라 새끼를 낳습니다.'],
['whiptail','채찍꼬리도마뱀','Tropidoscincus variabilis',{L:.28,W:.8,t:.7,c:[0x3c342c,0xc87040,0xe0d8c0]},'FS',{isl:['gt']},'꼬리가 몸의 두 배를 넘는 날씬한 고유종입니다.'],
['loyalskink','로열티도마뱀','Emoia loyaltiensis',{L:.2,W:.9,t:.6,c:[0x7c6c4c,0xd0d8b0,0x4c4030]},'FST',{isl:['lif','ouv','mar'],w:1.3},'로열티 제도에 사는 도마뱀입니다.'],
['terror','보쿠르거대도마뱀','Phoboscincus bocourti',{L:.5,W:1.1,t:.5,c:[0x6c5c48,0xb0a080,0x2c241c]},'F',{isl:['pin'],w:.12},'길고 굽은 이빨을 가진 큰 도마뱀. 멸종한 줄 알았다가 2003년 일데팽 근처 섬에서 다시 발견됐습니다.']])
add('파충류와 양서류','frog',[
['bellfrog','초록금빛청개구리','Ranoidea aurea',{L:.08,c:[0x4c9a3a,0xe0dcc0,0xb89a40]},'WGT',{act:'N',isl:['gt'],g:2,w:1.6},'이곳에서 만나는 개구리로, 호주에서 들어온 외래종입니다. 토종 양서류는 없습니다.']])
add('파충류와 양서류','croc',[
['meko','메코수쿠스','Mekosuchus inexpectatus',{L:2,c:[0x4f4a35,0xb5a988,0x2b281d]},'',{w:0,act:'N',hid:1},'뉴칼레도니아에만 살던 작은 땅악어. 뭉툭한 뒷니로 달팽이를 깨 먹은 것으로 보입니다. 일데팽과 팽다이 동굴에서 뼈가 나왔고, 일데팽의 뼈는 약 3,750년 전 것입니다. 지금은 멸종했으며, 이 게임에만 한 마리 살아 있습니다.']])
add('파충류와 양서류','snake',[
['bluekrait','푸른입술바다뱀','Laticauda laticaudata',{L:1,c:[0x3a7ab8,0xe8dca0,0x10131a],bd:1},'LB',{w:.7,act:'B'},'푸른 바탕에 검은 띠를 두른 바다뱀. 독이 강하지만 순해서 먼저 무는 일은 드뭅니다.'],
['olive','올리브바다뱀','Aipysurus laevis',{L:1.3,c:[0x8a8058,0xc8bc90,0x6c6444],bd:0},'L',{w:.6,act:'B'},'산호 틈을 뒤지며 물고기를 찾는, 평생 바다에서만 사는 뱀입니다.'],
['turtlehead','거북머리바다뱀','Emydocephalus annulatus',{L:.75,c:[0xd8d4c8,0xe8e4d8,0x16181c],bd:1},'L',{w:.6,act:'B'},'물고기 알만 먹고 사는 얌전한 바다뱀입니다.']])
// 곤충과 작은 동물
add('곤충과 작은 동물','butterfly',[
['montrouzier','몽트루지에제비나비','Papilio montrouzieri',{S:.075,c:[0x1a6ae0,0x0c0e14],tl:1},'FSG',{w:1},'푸른 날개가 금속처럼 빛나는 고유종 나비. 프랑스어로 파피용 블뢰라 부릅니다.'],
['gelon','초록무늬제비나비','Graphium gelon',{S:.06,c:[0x3cc8a0,0x14161a]},'FS',{isl:['gt','lif','mar']},'검은 날개에 청록색 띠가 있는 고유종입니다.'],
['clitarchus','클리타르쿠스쌍돛나비','Polyura clitarchus',{S:.075,c:[0xe8e2c8,0x3c3026],tl:1},'FS',{w:.7},'뒷날개에 짧은 꼬리가 두 개씩 달린 고유종. 힘차게 빨리 납니다.'],
['gammab','감마쌍돛나비','Polyura gamma',{S:.07,c:[0x9a5a30,0x2c1e16],tl:1},'FM',{isl:['gt'],w:.5},'본섬 산지 숲에서 드물게 보이는 고유종입니다.'],
['helcita','헬시타까마귀나비','Euploea helcita',{S:.075,c:[0x4c3424,0xd8d0c0]},'FS',{},'짙은 갈색 날개 끝에 흰 점이 늘어선 고유종 나비입니다.'],
['petersi','페테르스눈나비','Austroypthima petersi',{S:.035,c:[0x8a6c4c,0x5c4430]},'GF',{isl:['gt']},'풀숲 가까이 낮게 나는 작은 고유종입니다.'],
['lyrnessa','리르네사뱀눈나비','Paratisiphone lyrnessa',{S:.055,c:[0x6c4c34,0xd0a050]},'FM',{isl:['gt']},'그늘진 숲에서만 사는 고유종 뱀눈나비입니다.'],
['tiger','늪호랑나비','Danaus affinis',{S:.07,c:[0xc06a28,0x1a1612]},'GWS',{},'주황색과 흰색 무늬를 가진 나비로, 이곳에는 고유 아종이 삽니다.'],
['monarch','제왕나비','Danaus plexippus',{S:.09,c:[0xe07a20,0x181412]},'GT',{},'북아메리카에서 태평양으로 퍼진 나비. 애벌레는 독이 있는 박주가리를 먹습니다.'],
['bolina','남방오색나비','Hypolimnas bolina',{S:.08,c:[0x1c1c28,0x6a7ae0]},'FSTG',{w:1.2},'수컷은 검은 날개에 보랏빛 흰 점이 빛납니다.'],
['villida','초원공작나비','Junonia villida',{S:.045,c:[0x8a6840,0xd87030]},'G',{w:1.3},'날개에 눈알 무늬가 있고 마른 풀밭에 앉기를 좋아합니다.'],
['agrius','박각시류','Agrius convolvuli',{S:.1,c:[0x7c746c,0x3c3834],mo:1},'GSTF',{act:'N',w:.8},'날개폭 8~12cm의 큰 나방. 회갈색 날개에 검은 줄이 있고 배에는 분홍 무늬가 있습니다. 애벌레는 고구마 잎을 먹습니다.'],
['hippotion','타로박각시','Hippotion celerio',{S:.07,c:[0x9a8a74,0x4c3c30],mo:1},'GSTW',{act:'N',w:.8},'앞날개를 비스듬히 가르는 은빛 줄이 있는 나방. 애벌레가 타로 잎을 갉아 먹습니다.'],
['eudocima','과일밤나방','Eudocima phalonia',{S:.09,c:[0x6c5038,0xe08a20],mo:2},'FST',{act:'N',w:.8},'해가 지고 한 시간쯤 뒤부터 나타나 감귤, 망고, 바나나에 주둥이를 찔러 즙을 빠는 나방. 이곳 과수원의 큰 골칫거리입니다.'],
['leda','먹나비','Melanitis leda',{S:.065,c:[0x6c5840,0x3c3024]},'F',{act:'N'},'해 질 무렵에 나는 나비. 접은 날개가 마른 잎과 같습니다.']])
add('곤충과 작은 동물','dragonfly',[
['orthetrum','푸른밀잠자리','Orthetrum caledonicum',{S:.05,c:[0x6a90b8,0x30404c]},'WGB',{w:1.4,g:2},'학명에 뉴칼레도니아의 이름이 들어간 푸른 잠자리. 물가에서 흔합니다.'],
['pantala','된장잠자리','Pantala flavescens',{S:.05,c:[0xd89a3c,0x8a5a28]},'GTB',{g:4},'바다를 건너 대륙 사이를 이동하는 잠자리입니다.'],
['damsel','참실잠자리류','Isosticta',{S:.045,c:[0x6a5a44,0x3c342a],th:1},'FW',{isl:['gt']},'뉴칼레도니아에만 있는 실잠자리 무리. 숲속 맑은 개울가에 삽니다.']])
add('곤충과 작은 동물','bug',[
['gigas','거인매미','Kanakia gigas',{S:.055,c:[0x4c6a3a,0x8a7a50],kind:'cicada'},'FM',{isl:['gt'],on:'trunk'},'뉴칼레도니아 고유 속에 드는 큰 매미입니다.'],
['phasma','거대대벌레','Gigantophasma bicolor',{S:.22,c:[0x6c8a44,0x8a7048],kind:'stick'},'FS',{act:'N',on:'trunk',isl:['lif','mar','ouv'],w:.8},'나뭇가지처럼 생긴 큰 고유종 대벌레. 낮에는 꼼짝하지 않습니다.'],
['imperialis','거대코코넛여치','Pseudophyllanax imperialis',{S:.11,c:[0x4c9a3c,0x6cae50],kind:'hopper'},'FST',{act:'N',on:'trunk',w:.8},'세계에서 손꼽히게 큰 여치. 날개가 잎과 똑같이 생겼습니다.'],
['agnotecous','아그노테쿠스귀뚜라미','Agnotecous',{S:.03,c:[0x6c5038,0x9a7850],kind:'hopper'},'F',{isl:['gt'],g:2},'숲 바닥에 사는 고유 귀뚜라미. 아주 높은 소리로 웁니다.'],
['rhino','코코넛장수풍뎅이','Oryctes rhinoceros',{S:.045,c:[0x1c1410,0x2c201a],kind:'beetle',hn:1},'TS',{act:'N',isl:['gt'],w:.7},'2019년에 들어온 외래종. 야자나무의 새순을 파먹어 말라 죽게 합니다.'],
['ladybird','무당벌레','Coccinellidae',{S:.01,c:[0xc8281c,0x16161a],kind:'beetle',dot:1},'GTS',{w:1},'진딧물을 잡아먹는 작은 딱정벌레입니다.'],
['weevil','바구미류','Curculionidae',{S:.02,c:[0x3c5a4c,0x8aa890],kind:'beetle',sn:1},'FMS',{on:'trunk'},'코끼리 코처럼 긴 주둥이를 가진 딱정벌레. 이곳에는 고유종이 많습니다.'],
['longhorn','하늘소류','Cerambycidae',{S:.04,c:[0x5c3c28,0x8a6444],kind:'beetle',an:1},'FM',{on:'trunk',act:'N'},'몸보다 긴 더듬이를 가진 딱정벌레. 까마귀가 나무에서 꺼내 먹는 애벌레가 바로 하늘소의 애벌레입니다.'],
['cockroach','숲바퀴','Blattodea',{S:.03,c:[0x4c2c1a,0x7a5030],kind:'beetle'},'FM',{act:'N'},'낙엽을 잘게 부수어 흙으로 돌려보내는 숲의 청소부입니다.'],
['orb','무당거미류','Trichonephila',{S:.05,c:[0x8a8a70,0xd0b040],kind:'spider',web:1},'FST',{act:'B',w:1.1},'금빛 거미줄로 아주 큰 그물을 치는 거미입니다.'],
['huntsman','농발거미','Heteropoda venatoria',{S:.09,c:[0x7c6a54,0x4c4034],kind:'spider'},'FT',{act:'N',on:'trunk'},'그물을 치지 않고 달려가 바퀴를 잡는 큰 거미. 사람에게 위험하지 않습니다.'],
['centipede','왕지네','Scolopendra',{S:.14,c:[0x6c3420,0xc07030],kind:'centi'},'FTS',{act:'N',w:.7},'물리면 몹시 아픈 지네. 돌과 통나무 밑에 숨습니다.']])
add('곤충과 작은 동물','bee',[
['bee','꿀벌','Apis mellifera',{S:.014,c:[0xc08a30,0x2c2018]},'GSTF',{g:5,w:1.3},'리푸 섬은 병이 적어 좋은 꿀로 이름나 있습니다.'],
['wasp','쌍살벌','Polistes',{S:.022,c:[0xd09030,0x5c2c18]},'TSG',{g:3},'덤불과 처마에 종이 같은 둥지를 짓습니다. 가까이 가면 쏘일 수 있습니다.']])
add('곤충과 작은 동물','snail',[
['bulime','불리므달팽이','Placostylus fibratus',{S:.1,c:[0x8a5a34,0xe0a060]},'F',{act:'N',isl:['gt','pin'],w:1.1},'껍데기가 10cm를 넘는 큰 고유종 달팽이. 일데팽의 별미이며 법으로 보호합니다.'],
['giantsnail','아프리카왕달팽이','Lissachatina fulica',{S:.1,c:[0x6c4830,0xd0b080]},'TSG',{act:'N',g:2},'농작물을 갉아 먹는 외래종 달팽이입니다.']])
add('곤충과 작은 동물','crab',[
['coconutcrab','야자집게','Birgus latro',{S:.28,c:[0x3c4a78,0x8a4838],big:1},'FB',{act:'N',isl:['lif','mar','ouv'],w:.9},'땅 위에 사는 절지동물 가운데 가장 큽니다. 집게로 코코넛을 깰 수 있습니다.'],
['landcrab','땅게','Cardisoma carnifex',{S:.11,c:[0x7c6a58,0xc06a48]},'WBF',{act:'N',w:1.1},'물가 흙에 굴을 파고 사는 게입니다.'],
['mudcrab','맹그로브게','Scylla serrata',{S:.18,c:[0x3c5a4c,0x5a8068]},'W',{act:'B',isl:['gt'],w:1.3},'맹그로브 진흙 굴에 사는 큰 게. 이곳 식탁의 별미입니다.'],
['fiddler','농게','Ocypodidae',{S:.03,c:[0x3c3c50,0xd87038],one:1},'WB',{g:6,w:1.5},'수컷이 한쪽만 큰 집게를 흔들어 암컷을 부릅니다.'],
['ghost','달랑게','Ocypode',{S:.05,c:[0xd8ccb0,0xe8e0cc]},'B',{act:'B',g:3,w:2},'모래색 몸으로 해변을 번개처럼 달려 굴로 숨습니다.'],
['hermit','땅집게','Coenobita',{S:.05,c:[0xa04830,0xc8b898],sh:1},'B',{act:'B',g:3,w:1.8},'빈 조개껍데기를 집으로 삼아 해변을 걸어 다닙니다.']])
// 물고기 p: L 길이 h 높이비 c [바탕,무늬,배/지느러미] pt 무늬
add('물고기','fish',[
['clown','바리어흰동가리','Amphiprion akindynos',{L:.1,h:.5,c:[0xc8782c,0xf4f2ec,0xe0a040],pt:['v',2]},'L',{g:3,w:1.3},'말미잘의 독침 사이에 숨어 사는 흰동가리입니다.'],
['clownorange','오렌지흰동가리','Amphiprion percula',{L:.08,h:.5,c:[0xf07018,0xfaf8f4,0xf08020],pt:['v',3]},'L',{g:2,w:.8},'주황 몸에 흰 띠 세 줄. 무리에서 가장 큰 개체가 암컷입니다.'],
['damsel1','파랑자리돔','Chrysiptera taupou',{L:.07,h:.45,c:[0x1c58d8,0x2c6ae8,0xe8c840]},'L',{g:7,w:1.5},'산호 위에서 떼 지어 반짝이는 새파란 자리돔입니다.'],
['chromis','청록자리돔','Chromis viridis',{L:.08,h:.48,c:[0x6cd0b8,0x88e0c8,0xa0e8d8]},'L',{g:12,w:1.6},'가지산호 위에 구름처럼 모여 있다가 한꺼번에 숨습니다.'],
['sergeant','줄무늬자리돔','Abudefduf vaigiensis',{L:.16,h:.58,c:[0xc8d8d0,0x22282c,0xe0c840],pt:['v',5]},'L',{g:6,w:1.2},'검은 세로줄 다섯 개가 있는 자리돔. 스노클링할 때 가장 먼저 다가옵니다.'],
['humbug','세줄얼룩자리돔','Dascyllus aruanus',{L:.08,h:.64,c:[0xf4f4f0,0x141418,0xf0f0ec],pt:['v',3]},'L',{g:6},'흑백 줄무늬의 작은 물고기. 산호 하나를 집으로 삼습니다.'],
['threadfin','나비고기','Chaetodon auriga',{L:.2,h:.66,c:[0xf2f0e8,0x6a6a6a,0xe8b820],pt:['d',6],eb:1},'L',{g:2,w:1.1},'짝을 지어 산호를 쪼아 먹는 노란 꼬리 나비고기입니다.'],
['raccoon','너구리나비고기','Chaetodon lunula',{L:.18,h:.66,c:[0xe8b020,0x8a5a18,0xe8a018],pt:['d',5],eb:1},'L',{g:2},'눈에 너구리 같은 검은 띠가 있고 주로 밤에 먹이를 찾습니다.'],
['banner','두동가리돔','Heniochus acuminatus',{L:.22,h:.76,c:[0xf4f4f0,0x17181c,0xe8c830],pt:['v',2],fl:1},'L',{g:3},'등지느러미가 긴 깃발처럼 늘어져 있습니다.'],
['moorish','깃대돔','Zanclus cornutus',{L:.2,h:.82,c:[0xf0e090,0x17181c,0xf4f0d8],pt:['v',2],fl:1},'L',{g:2},'초승달 같은 긴 지느러미를 단 우아한 물고기입니다.'],
['emperor','황제천사고기','Pomacanthus imperator',{L:.35,h:.58,c:[0x2840a8,0xe8c830,0xe8b020],pt:['h',9],eb:1},'L',{w:.8},'파랑과 노랑 가로줄이 선명합니다. 어릴 때는 흰 동심원 무늬입니다.'],
['angelsix','여섯줄천사고기','Pomacanthus sexstriatus',{L:.42,h:.56,c:[0xb0a060,0x1a2440,0x3860a8],pt:['v',5]},'L',{w:.6},'검은 세로줄이 있는 큰 천사고기로, 짝을 지어 다닙니다.'],
['bluetang','파랑쥐돔','Paracanthurus hepatus',{L:.24,h:.5,c:[0x1c4ad0,0x10142c,0xe8d020],pt:['h',2]},'L',{g:3,w:.8},'새파란 몸에 노란 꼬리. 꼬리자루에 날카로운 가시가 있습니다.'],
['convict','줄무늬양쥐돔','Acanthurus triostegus',{L:.18,h:.52,c:[0xc8d0a8,0x202420,0xd8dcc0],pt:['v',6]},'L',{g:9,w:1.1},'떼로 몰려다니며 바위의 해조를 뜯어 먹습니다.'],
['unicorn','긴코표문쥐치','Naso unicornis',{L:.55,h:.4,c:[0x6a7c80,0x5c6c70,0x3c70b0],nz:1},'LO',{g:4,w:.8},'이마에 뿔이 돋는 물고기. 현지에서는 다와라 부르며 즐겨 먹습니다.'],
['parrot','파랑비늘돔','Chlorurus sordidus',{L:.38,h:.4,c:[0x2ca8a0,0xd070a0,0x40c8d0],pt:['g',0]},'L',{g:3,w:1.3},'앵무새 부리 같은 이로 산호를 갉아 먹고 고운 모래를 만듭니다.'],
['bumphead','혹머리비늘돔','Bolbometopon muricatum',{L:1.1,h:.44,c:[0x4c7468,0x5c8478,0xb08a88],bp:1},'LO',{g:5,w:.3},'1m가 넘는 가장 큰 비늘돔. 떼를 지어 산호를 부수어 먹습니다.'],
['napoleon','나폴레옹피시','Cheilinus undulatus',{L:1.4,h:.46,c:[0x3c7c78,0x2c5c70,0x5ca090],pt:['g',0],bp:1},'LO',{w:.5,act:'D'},'이마에 혹이 나온 2m급 놀래기. 뉴칼레도니아에서는 잡을 수 없게 보호합니다.'],
['cleaner','청줄청소놀래기','Labroides dimidiatus',{L:.09,h:.22,c:[0x3c9ae0,0x101418,0xe8f0f4],pt:['h',1]},'L',{g:2},'큰 물고기의 입속까지 들어가 기생충을 먹어 줍니다.'],
['moonwrasse','달놀래기','Thalassoma lunare',{L:.2,h:.28,c:[0x28a070,0x3060c8,0xe0c040],pt:['g',0]},'L',{w:1.2},'꼬리가 노란 초승달 모양인 부지런한 놀래기입니다.'],
['grouper','산호송어','Plectropomus leopardus',{L:.6,h:.32,c:[0xb04830,0x3c80d0,0xa04028],pt:['s',0]},'L',{w:.9},'붉은 몸에 푸른 점이 흩어진 바리. 현지에서는 소모네라 부르며 귀한 생선으로 칩니다.'],
['peacock','공작바리','Cephalopholis argus',{L:.38,h:.36,c:[0x3c2c24,0x3c78c8,0x2c2420],pt:['s',0]},'L',{},'짙은 갈색 몸에 푸른 점이 촘촘한 바리입니다.'],
['potato','감자바리','Epinephelus tukula',{L:1.5,h:.36,c:[0x8a8478,0x38342e,0x7c766a],pt:['s',0]},'O',{w:.2},'몸에 큰 반점이 있는 거대한 바리로, 다이버에게 호기심이 많습니다.'],
['trevally','무명갈전갱이','Caranx ignobilis',{L:.95,h:.38,c:[0xa8b4b8,0x8a969c,0x6c787c],fk:1},'LO',{g:3,w:.7},'산호초 가장자리를 순찰하는 힘센 사냥꾼입니다.'],
['snapper','황제도미','Lutjanus sebae',{L:.5,h:.44,c:[0xd88078,0xa02820,0xd06860],pt:['v',3]},'LO',{g:2,w:.7},'붉은 띠가 화살처럼 보이는 도미입니다.'],
['blueline','사선도미','Lutjanus kasmira',{L:.22,h:.34,c:[0xe8c830,0x4c90e0,0xe8d040],pt:['h',4]},'L',{g:9,w:1},'노란 몸에 푸른 줄 네 개. 낮에는 떼로 쉽니다.'],
['goatfish','노랑촉수','Mulloidichthys vanicolensis',{L:.26,h:.26,c:[0xe8d8d0,0xe8c020,0xe8c830],pt:['h',1],fk:1},'L',{g:6},'턱의 수염으로 모래 속 먹이를 찾아냅니다.'],
['sweetlips','줄무늬어름돔','Plectorhinchus lineatus',{L:.45,h:.38,c:[0xf0ece0,0x2c3038,0xe8c020],pt:['h',5]},'L',{g:3,w:.8},'두꺼운 입술을 가진 물고기. 낮에는 산호 그늘에 모입니다.'],
['rabbit2','여우독가시치','Siganus vulpinus',{L:.2,h:.46,c:[0xf0c820,0x3c2c20,0xf0c820],eb:1},'L',{g:2},'여우 얼굴 무늬를 가진 노란 물고기. 지느러미 가시에 독이 있습니다.'],
['trigger','피카소쥐치','Rhinecanthus aculeatus',{L:.22,h:.46,c:[0xd8d0b8,0x2c4870,0xe0b060],pt:['d',4]},'L',{},'추상화 같은 무늬의 쥐치. 둥지를 지킬 때는 사람에게도 덤빕니다.'],
['boxfish','노랑거북복','Ostracion cubicum',{L:.18,h:.5,c:[0xe8c828,0x20242c,0xe0b820],pt:['s',0],bx:1},'L',{w:.7},'네모난 상자 같은 몸을 가진 물고기. 놀라면 독을 냅니다.'],
['puffer','흰점박이복','Arothron hispidus',{L:.35,h:.5,c:[0x8a8c80,0xf0f0e8,0xd8d4c8],pt:['s',0],bx:1},'L',{w:.7},'위협을 받으면 물을 마셔 공처럼 부풉니다. 강한 독이 있습니다.'],
['lionfish','쏠배감펭','Pterois volitans',{L:.3,h:.42,c:[0xa04030,0xf0e4d8,0x8a3828],pt:['v',9],sp:1},'L',{w:.7},'깃털 같은 지느러미에 독가시를 숨긴 사냥꾼입니다.'],
['stonefish','스톤피시','Synanceia verrucosa',{L:.3,h:.5,c:[0x6c5a48,0x8a4c40,0x4c4034],pt:['s',0],bx:1,bt:1},'L',{w:.5,act:'B'},'돌과 똑같이 생긴, 세계에서 독이 가장 강한 물고기로 꼽힙니다.'],
['trumpet','주벅대치','Aulostomus chinensis',{L:.6,h:.09,c:[0x8a6c4c,0xb09068,0x6c543c]},'L',{w:.7},'막대기처럼 거꾸로 서서 먹이를 기다립니다.'],
['milk','갯농어','Chanos chanos',{L:.9,h:.26,c:[0xa0b0b4,0xc8d0d0,0x8a989c],fk:1},'LW',{g:5,w:.5},'큰 은빛 물고기로, 떼 지어 얕은 바다를 오갑니다.'],
['mullet','숭어','Mugil cephalus',{L:.4,h:.24,c:[0x7c8a8c,0xb8c0bc,0x6c787a],fk:1},'L',{g:8},'강어귀와 얕은 바다에서 떼로 헤엄치는 물고기입니다.'],
['barracuda','꼬치고기','Sphyraena barracuda',{L:1.1,h:.13,c:[0x8a9a9c,0x3c484c,0x5c686c],pt:['v',9],fk:1},'LO',{g:2,w:.6},'날카로운 이빨을 드러내고 물속에 가만히 떠 있습니다.'],
['tuna','황다랑어','Thunnus albacares',{L:1.3,h:.27,c:[0x24406c,0xc8d0d0,0xe8c820],fk:1},'O',{g:5,w:.7},'난바다를 빠르게 헤엄치는 다랑어. 이곳의 주요 수산물입니다.'],
['mahi','만새기','Coryphaena hippurus',{L:1.1,h:.24,c:[0x2c9a6c,0xe0cc30,0x2c70b8],fk:1},'O',{g:2,w:.6},'초록과 금빛으로 빛나는 난바다 물고기입니다.'],
['moray','큰곰치','Gymnothorax javanicus',{L:1.6,h:.1,c:[0x6c5438,0x2c2018,0x5c4830],pt:['s',0],el:1},'L',{w:.6,act:'B'},'산호 틈에서 입을 벌렸다 닫으며 숨을 쉬는 큰 뱀장어입니다.'],
['garden','정원장어','Heteroconger hassi',{L:.35,h:.05,c:[0xe0dcd0,0x2c2c30,0xe0dcd0],pt:['s',0],gd:1},'L',{g:9,w:.5},'모래 구멍에서 몸을 반쯤 내밀고 풀처럼 흔들립니다.'],
['blacktip','흑기흉상어','Carcharhinus melanopterus',{L:1.4,h:.2,c:[0x9a9080,0xf0eee8,0x17181c],sk:1},'L',{w:.7,act:'B'},'지느러미 끝이 검은 상어. 무릎 깊이의 얕은 물까지 들어옵니다.'],
['greyreef','회색암초상어','Carcharhinus amblyrhynchos',{L:1.7,h:.22,c:[0x70787e,0xe8e8e4,0x40464c],sk:1},'O',{g:3,w:.8,act:'B'},'산호초 바깥 물길을 순찰하는 상어입니다.'],
['whitetip','백기흉상어','Triaenodon obesus',{L:1.5,h:.17,c:[0x7c7870,0xe0dcd4,0xf4f4f0],sk:1},'LO',{w:.7,act:'B'},'낮에는 바닥에 누워 쉬는, 지느러미 끝이 흰 상어입니다.'],
['bullshark','황소상어','Carcharhinus leucas',{L:2.6,h:.26,c:[0x7c8280,0xeeece4,0x666c6a],sk:1},'LO',{w:.06,act:'B'},'민물에도 들어가는 육중한 상어. 둠베아강 같은 강에 새끼가 삽니다. 어스름과 흐린 물에서 특히 위험합니다.'],
['tigershark','뱀상어','Galeocerdo cuvier',{L:3.6,h:.23,c:[0x6c7474,0xe8e6de,0x4c5454],pt:['v',12],sk:1},'O',{w:.15,act:'B'},'줄무늬가 있는 큰 상어. 거북부터 죽은 고래까지 가리지 않고 먹습니다.'],
['zebra','얼룩말상어','Stegostoma tigrinum',{L:2,h:.16,c:[0xd0b888,0x4c3c28,0xc0a878],pt:['s',0],sk:1,bt:1},'L',{w:.3,act:'B'},'꼬리가 몸 길이만큼 긴 순한 상어. 바닥에서 조개를 찾아 먹습니다.']])
add('물고기','ray',[
['eagleray','매가오리','Aetobatus ocellatus',{S:1.6,c:[0x2c3440,0xf0eee8],dots:1},'LO',{g:2,w:.5,act:'B'},'등에 흰 점이 흩어진 가오리. 날갯짓하듯 헤엄칩니다.'],
['bluespot','푸른점가오리','Neotrygon',{S:.45,c:[0xa08a60,0x3c80e0],dots:1,bt:1},'L',{w:1,act:'B'},'모래 위에 엎드려 있는 작은 가오리. 꼬리에 독침이 있습니다.']])
add('바다 생물','sea',[
['nautilus','배꼽앵무조개','Nautilus macromphalus',{S:.18,kind:'nautilus',c:[0xf0e6d4,0xa84a28]},'O',{w:.9,act:'B'},'뉴칼레도니아 바다의 고유종. 낮에는 깊은 바다에 있다가 밤에 올라오며, 수억 년 전 조상과 모습이 비슷합니다.'],
['clam','거거','Tridacna',{S:.5,kind:'clam',c:[0xb8b0a0,0x2c7cc8]},'L',{w:1.2,act:'B'},'조류와 함께 살며 햇빛으로 양분을 얻는 큰 조개입니다.'],
['bluestar','파란불가사리','Linckia laevigata',{S:.25,kind:'star',c:[0x2c60d0,0x2048a8]},'L',{w:1.5,act:'B'},'얕은 모래와 산호 위에서 눈에 띄는 새파란 불가사리입니다.'],
['cushion','쿠션불가사리','Culcita novaeguineae',{S:.24,kind:'cushion',c:[0xc08058,0x8a4c38]},'L',{w:.7,act:'B'},'빵처럼 부풀어 팔이 거의 보이지 않는 불가사리입니다.'],
['crown','악마불가사리','Acanthaster',{S:.35,kind:'crown',c:[0x6c3c48,0xa84838]},'L',{w:.6,act:'B'},'독가시로 덮인 불가사리. 수가 늘면 산호초를 통째로 먹어 치웁니다.'],
['cucumber','해삼','Holothuria',{S:.3,kind:'cucumber',c:[0x1c1a1c,0x2c2828]},'L',{w:1.6,g:2,act:'B'},'모래를 삼켜 깨끗이 걸러 내는 바다의 청소부입니다.'],
['pineapple','파인애플해삼','Thelenota ananas',{S:.5,kind:'cucumber',c:[0xa84c28,0xd07840],sp:1},'L',{w:.5,act:'B'},'온몸에 별 모양 돌기가 난 큰 해삼입니다.'],
['urchin','긴가시성게','Diadema',{S:.3,kind:'urchin',c:[0x17151c,0x17151c]},'L',{w:1.1,g:3,act:'B'},'바늘처럼 길고 검은 가시를 가진 성게입니다.'],
['pencil','연필성게','Heterocentrotus mamillatus',{S:.22,kind:'urchin',c:[0xa83c28,0xc86040],fat:1},'L',{w:.5,act:'N'},'굵은 연필 같은 가시를 가진 붉은 성게입니다.'],
['octopus','문어','Octopus cyanea',{S:.6,kind:'octopus',c:[0x8a5240,0xc09078]},'L',{w:.7,act:'B'},'순식간에 색과 질감을 바꾸는 문어. 낮에 사냥합니다.'],
['cuttle','갑오징어','Sepia',{S:.35,kind:'squid',c:[0xa08868,0x5c4c3c]},'L',{g:2,w:.7,act:'B'},'몸의 무늬를 물결처럼 바꾸며 서로 신호를 보냅니다.'],
['squid','흰꼴뚜기','Sepioteuthis lessoniana',{S:.3,kind:'squid',c:[0xd8d0c8,0xa89080]},'LO',{g:5,w:.7,act:'B'},'일렬로 떠서 헤엄치는 투명한 오징어입니다.'],
['lobster','닭새우','Panulirus',{S:.4,kind:'lobster',c:[0x3c6c5c,0xd0a050]},'L',{act:'N',g:2,w:1},'긴 더듬이를 가진 집게 없는 큰 새우. 낮에는 바위틈에 숨습니다.'],
['slipper','부채새우','Scyllaridae',{S:.25,kind:'lobster',c:[0x8a5c3c,0xb08050],fl:1},'L',{act:'N',w:.6},'더듬이가 납작한 삽처럼 생긴 바닷가재. 이곳에서는 포피네라 부릅니다.'],
['jelly','보름달물해파리','Aurelia',{S:.25,kind:'jelly',c:[0xd8e4f0,0xc0a0d0]},'LO',{g:4,w:.7,act:'B'},'투명한 종 모양 몸을 오므리며 떠다닙니다.'],
['uproot','거꾸로해파리','Cassiopea',{S:.2,kind:'jelly',c:[0xa89868,0x6c7c48],up:1},'L',{g:3,w:.6,act:'B'},'바닥에 뒤집혀 누워 햇빛을 받는 해파리입니다.'],
['cone','청자고둥','Conus',{S:.1,kind:'shell',c:[0xe8d8b8,0x8a4c28]},'L',{w:.9,act:'B'},'예쁜 껍데기 속에 사람도 죽일 수 있는 독침을 숨기고 있습니다. 만지면 안 됩니다.'],
['triton','나팔고둥','Charonia tritonis',{S:.35,kind:'shell',c:[0xd8b890,0x7c4828],lg:1},'L',{w:.4,act:'B'},'악마불가사리를 잡아먹는 큰 고둥. 카낙 사람들은 나팔로 불었습니다.'],
['cowrie','개오지','Cypraea tigris',{S:.1,kind:'cowrie',c:[0xe8dcc4,0x3c2c20]},'L',{act:'N',w:.9},'도자기처럼 매끄러운 껍데기에 점무늬가 있습니다.'],
['trochus','트로쿠스고둥','Rochia nilotica',{S:.11,kind:'shell',c:[0xd8ccc0,0xa84c48],lg:0},'L',{w:.9,act:'B'},'원뿔 모양 고둥. 껍데기로 단추를 만들어 한때 중요한 수출품이었습니다.'],
['nudi','갯민숭달팽이','Nudibranchia',{S:.06,kind:'nudi',c:[0x3c60d8,0xe8b020]},'L',{w:.9,act:'B'},'껍데기 없이 화려한 색으로 독이 있음을 알리는 바다 달팽이입니다.'],
['anemone','말미잘','Heteractis',{S:.4,kind:'anemone',c:[0xc0a878,0xd8c8a0]},'L',{w:1.1,act:'B'},'독침 달린 촉수로 먹이를 잡고, 흰동가리에게는 집이 되어 줍니다.']])
export const WILD=A
const W={F:'숲',M:'높은 산의 숲',S:'덤불과 마키',G:'풀밭',T:'마을',B:'바닷가',W:'습지와 맹그로브',L:'얕은 바다와 산호초',O:'깊은 바다'},IS={gt:'본섬',pin:'일데팽',ouv:'우베아',lif:'리푸',mar:'마레',bel:'벨레프'}
const where=(a)=>(a.isl?a.isl.map(i=>IS[i]).join(', ')+'의 ':'')+[...a.Z].map(z=>W[z]).join(', ')+(a.act=='N'?' (밤)':a.act=='D'?' (낮)':'')
for(const k in A)A[k].wh=where(A[k])

// 식물 p: f 모양, H 높이, lf [색,길이,너비,수], fw [색,크기,수], fr [색,크기,수], R 줄기 굵기
const P={}
const pl=rows=>{for(const[k,n,s,p,Z,o,d]of rows)P[k]={cat:'식물과 열매',n,s,p,Z,w:1,...o,d,wh:where({...o,Z})}}
pl([
['amborella','암보렐라','Amborella trichopoda',{f:'shrub',H:2.4,lf:[0x3c6a34,.13,.05,90],fw:[0xf0ecd0,.02,26],fr:[0xb02820,.014,20]},'FM',{isl:['gt'],w:.7},'다른 모든 꽃식물과 가장 먼저 갈라져 나온 계통의 마지막 생존자. 세계에서 본섬 산지의 숲에만 삽니다.'],
['nepenthes','뉴칼레도니아벌레잡이풀','Nepenthes vieillardii',{f:'pitcher',H:.9,lf:[0x7a9a44,.26,.05,12],pc:[0x9ab050,0xb04030]},'SM',{isl:['gt','pin'],w:1.2},'주머니에 고인 액체로 벌레를 녹여 양분을 얻는 식물. 영양이 부족한 붉은 흙에서 자랍니다.'],
['drosera','뉴칼레도니아끈끈이주걱','Drosera neocaledonica',{f:'rosette',H:.1,lf:[0xc04030,.06,.014,16],fw:[0xf4f4f0,.014,3]},'SM',{isl:['gt'],w:.8},'끈끈한 털로 작은 벌레를 붙잡는 식충식물입니다.'],
['deplanchea','드플랑셰아','Deplanchea speciosa',{f:'shrub',H:3.4,lf:[0x4c7a34,.28,.14,46],fw:[0xf0c018,.06,70],top:1,R:.07},'SF',{isl:['gt'],w:.7},'가지 끝에 노란 꽃이 커다란 접시처럼 모여 핍니다.'],
['xantho','주황크산토스테몬','Xanthostemon aurantiacus',{f:'shrub',H:1.8,lf:[0x5c7c48,.06,.035,120],fw:[0xf0801c,.045,26]},'S',{isl:['gt']},'붉은 흙의 마키 덤불에서 주황 꽃을 피우는 고유종입니다.'],
['grevexul','흰그레빌레아','Grevillea exul',{f:'shrub',H:2.2,lf:[0x6c8054,.13,.018,110],fw:[0xf4f0e0,.05,22]},'S',{isl:['gt'],w:1.3},'솔처럼 생긴 흰 꽃에 꿀이 많아 새가 모여듭니다. 광산 터를 되살릴 때 심습니다.'],
['grevred','붉은그레빌레아','Grevillea gillivrayi',{f:'shrub',H:2,lf:[0x5c7448,.13,.022,100],fw:[0xd02838,.05,22]},'S',{isl:['gt']},'솔 모양의 붉은 꽃을 피우는 고유종입니다.'],
['geissois','붉은게이소이스','Geissois pruinosa',{f:'shrub',H:3,lf:[0x4c6c38,.11,.05,100],fw:[0xc81c20,.05,34],R:.06},'S',{isl:['gt']},'줄기에 병솔 같은 새빨간 꽃이 다닥다닥 핍니다.'],
['montrou','몽트루지에라','Montrouziera sphaeroidea',{f:'shrub',H:1.7,lf:[0x3c6430,.09,.035,90],fw:[0xd03448,.08,9]},'S',{isl:['gt'],w:.8},'작약을 닮은 동그란 붉은 꽃이 피는 고유 속입니다.'],
['captain','캡틴쿠키아','Ixora margaretae',{f:'palmet',H:3.5,lf:[0x4c7434,.36,.11,26],fw:[0xd83c58,.07,40],R:.05,stem:1},'F',{isl:['gt'],w:.25},'가지 없이 곧은 줄기에 분홍 통꽃이 늘어져 피는, 서해안 마른 숲의 희귀종입니다.'],
['oxera','옥세라','Oxera pulchella',{f:'shrub',H:1.8,lf:[0x2c5c2c,.11,.045,90],fw:[0xf8f6f0,.055,34]},'FS',{isl:['gt']},'흰 종 모양 꽃이 송이로 늘어지는 덩굴성 고유종입니다.'],
['megastylis','큰메가스틸리스난','Megastylis gigas',{f:'orchid',H:.9,lf:[0x5c8044,.24,.045,8],fw:[0xf4ecf0,.045,12]},'SM',{isl:['gt']},'마키 덤불 사이에서 긴 꽃대를 올리는 고유종 난초입니다.'],
['dendro','덴드로비움난','Dendrobium',{f:'orchid',H:.5,lf:[0x5c8a40,.12,.03,14],fw:[0xe8d890,.035,14]},'FM',{},'숲의 나무줄기와 바위에 붙어 사는 난초. 이곳에는 난초만 200종 안팎이 삽니다.'],
['cycas','소철','Cycas seemannii',{f:'palmet',H:2.2,lf:[0x2f5a2c,1.3,.24,24],R:.13,fn:1,fr:[0xb06a28,.04,14]},'BSF',{},'공룡 시대부터 이어진 식물. 씨앗에는 독이 있습니다.'],
['pandanus','판다누스','Pandanus tectorius',{f:'pandan',H:4,lf:[0x5c8044,1.1,.07,60],fr:[0xe08028,.1,3],R:.1},'BS',{w:1.3,eat:['판다누스 열매',.2,0xe08028,3]},'버팀뿌리로 모래땅에 서는 나무. 잎으로 돗자리와 바구니를 짭니다.'],
['scaevola','해변부채꽃','Scaevola taccada',{f:'shrub',H:1.6,lf:[0x7cae4c,.16,.07,110],fw:[0xf4f4f4,.03,20],fr:[0xf8f8f4,.016,14]},'B',{w:2},'한쪽이 잘린 듯한 반쪽 꽃이 피는 바닷가 나무입니다.'],
['pescaprae','갯메꽃','Ipomoea pes-caprae',{f:'creep',H:.14,lf:[0x5c9a44,.09,.08,60],fw:[0xc060b0,.07,7]},'B',{w:2},'모래 위를 길게 기며 모래언덕을 붙잡아 줍니다.'],
['velvet','은빛바닷가나무','Heliotropium arboreum',{f:'tree',H:4,lf:[0xa8b88c,.2,.07,260],fw:[0xf4f4ec,.05,18],R:.13},'B',{w:1.2},'잎에 은빛 털이 난 바닷가 나무. 카낙 전통 의학에서 시가테라 식중독에 씁니다.'],
['barring','바링토니아','Barringtonia asiatica',{f:'tree',H:7,lf:[0x3c7a34,.34,.16,240],fw:[0xf4d8e0,.1,10],fr:[0x7c8a40,.1,7],R:.24},'B',{w:.6},'네모난 열매가 바다에 떠서 퍼집니다. 열매의 독은 옛날 고기잡이에 쓰였습니다.'],
['ironwood','목마황','Casuarina equisetifolia',{f:'tree',H:10,lf:[0x6c7c5c,.34,.014,520],R:.17,dr:1,fr:[0x6c5038,.018,20]},'B',{w:1.2},'바늘처럼 가는 가지가 바람에 우는 나무. 카낙 문화에서 중요한 나무입니다.'],
['gaiac','가이악나무','Acacia spirorbis',{f:'tree',H:5,lf:[0x6c8448,.13,.02,360],fw:[0xf0e080,.03,24],R:.12},'SG',{w:1.2},'콩깍지가 나선으로 말리는 단단한 나무로, 울타리 기둥에 씁니다.'],
['sandal','뉴칼레도니아백단','Santalum austrocaledonicum',{f:'tree',H:5,lf:[0x6c8c54,.07,.028,300],fr:[0x3c1c2c,.02,18],R:.1},'FS',{w:.6},'향기로운 목재 때문에 19세기에 유럽 상인들이 몰려왔던 나무. 다른 식물의 뿌리에 기생합니다.'],
['kaori','카오리나무','Agathis lanceolata',{f:'tree',H:17,lf:[0x4c7444,.13,.035,620],R:.55,cl:.6},'FM',{isl:['gt'],w:.7},'1,000년 넘게 사는 거대한 침엽수. 리비에르 블루의 큰 카오리가 유명합니다.'],
['houp','우프나무','Montrouziera cauliflora',{f:'tree',H:13,lf:[0x3c6430,.09,.035,520],fw:[0xd83c40,.07,24],R:.45,cl:.5},'FM',{isl:['gt'],w:.5},'카낙 사람들이 큰집의 기둥과 통나무배에 쓰던 귀한 나무입니다.'],
['banyan','반얀나무','Ficus prolixa',{f:'tree',H:11,lf:[0x3c6a30,.11,.05,620],fr:[0xa04838,.016,30],R:.7,ar:1,cl:.4},'FT',{w:.5},'가지에서 내린 뿌리가 새 줄기가 되어 넓게 퍼지는 나무입니다.'],
['erythrina','에리트리나','Erythrina variegata',{f:'tree',H:8,lf:[0x5c9444,.16,.12,200],fw:[0xd8301c,.08,44],R:.2},'FGT',{w:.8},'붉은 꽃이 피면 참마 밭일을 준비할 때로 여겼습니다.'],
['bluefruit','푸른열매담팔수','Elaeocarpus angustifolius',{f:'tree',H:12,lf:[0x4c7c3c,.13,.035,520],fr:[0x2048d0,.022,46],R:.28,cl:.5},'FM',{w:.9,eat:['푸른담팔수 열매',.1,0x2048d0,4]},'새파란 열매가 땅에 가득 떨어지는 나무. 비둘기들이 즐겨 먹습니다.'],
['puat','푸아트','Garcinia puat',{f:'tree',H:6,lf:[0x2f6030,.13,.06,240],fr:[0x6c1c24,.04,16],R:.12},'F',{isl:['gt'],w:.7,eat:['푸아트 열매',.15,0x6c1c24,3]},'망고스틴과 같은 무리의 고유종. 검붉게 익은 열매를 먹을 수 있습니다.'],
['basselinia','대나무야자','Basselinia gracilis',{f:'palmet',H:3,lf:[0x3c7034,.7,.16,8],R:.03,fn:1,fr:[0x3c1418,.01,30]},'FM',{isl:['gt'],w:1.3},'숲 그늘에서 무리 지어 자라는 가는 고유종 야자입니다.'],
['chambey','불꽃잎야자','Chambeyronia macrocarpa',{f:'palmet',H:6,lf:[0x3c7034,1.9,.5,9],R:.09,fn:1,rl:1,fr:[0xb02c20,.035,16]},'FM',{isl:['gt'],w:1},'새로 돋는 잎이 불꽃처럼 붉은 고유종 야자입니다.'],
['royalfern','용비늘고사리','Angiopteris evecta',{f:'palmet',H:.5,lf:[0x4c8a38,2,.6,9],R:.13,fn:1},'FM',{},'잎 하나가 5m 넘게 자라기도 하는 거대한 고사리로, 개울가에 삽니다.'],
['bracken','고사리','Pteridium esculentum',{f:'palmet',H:.3,lf:[0x6c8a40,.9,.4,6],R:.01,fn:1},'SG',{w:1.6},'불탄 자리와 언덕을 빠르게 덮는 고사리입니다.'],
['nestfern','둥지파초일엽','Asplenium nidus',{f:'rosette',H:.7,lf:[0x6cae3c,.85,.13,18]},'F',{w:1.4},'가운데에 낙엽을 모아 스스로 거름을 만드는 고사리입니다.'],
['dianella','디아넬라','Dianella',{f:'rosette',H:.8,lf:[0x4c7c3c,.7,.022,22],fr:[0x3038c0,.014,16],st:1},'SF',{w:1.1},'보랏빛 푸른 열매가 달리는 풀입니다.'],
['sarco','퉁퉁마디','Sarcocornia quinqueflora',{f:'creep',H:.2,lf:[0xa05c50,.07,.018,90]},'W',{w:2,isl:['gt']},'바닷물이 드는 소금 벌판을 붉게 물들이는 식물입니다.'],
['avicennia','회색맹그로브','Avicennia marina',{f:'tree',H:4,lf:[0x7c9468,.08,.03,300],R:.1,pn:1},'W',{w:1.4,isl:['gt']},'땅 위로 숨 쉬는 뿌리를 연필처럼 세우는 맹그로브입니다.'],
['guava','구아바','Psidium guajava',{f:'shrub',H:3,lf:[0x6c8c44,.1,.045,130],fr:[0xd8d050,.05,14],R:.05},'GST',{w:1.8,eat:['구아바',.25,0xd8d050,3]},'들판에 널리 퍼진 외래종. 향긋한 노란 열매는 잼으로도 만듭니다.'],
['lantana','란타나','Lantana camara',{f:'shrub',H:1.3,lf:[0x5c8438,.07,.045,120],fw:[0xe87c2c,.03,30],fr:[0x201c30,.008,16]},'GST',{w:1.5},'주황과 노랑, 분홍 꽃이 섞여 피는 외래종. 풀밭을 뒤덮어 문제가 됩니다.'],
['leucaena','은합환','Leucaena leucocephala',{f:'tree',H:4,lf:[0x7c9c4c,.16,.05,220],fw:[0xf4f0d8,.03,20],R:.07},'GT',{isl:['gt'],w:1.2},'현지에서 가짜 미모사라 부르는, 빠르게 퍼진 외래종입니다.'],
['furcraea','푸르크라에아','Furcraea foetida',{f:'rosette',H:1.2,lf:[0x7cae5c,1.3,.16,26]},'GS',{isl:['gt'],w:.7},'섬유를 얻으려고 들여온, 잎이 칼처럼 긴 외래종입니다.'],
['opuntia','부채선인장','Opuntia stricta',{f:'cactus',H:1.1,lf:[0x5c8a54,.3,.2,14],fw:[0xf0d030,.05,6],fr:[0xa02850,.035,9]},'GB',{isl:['gt'],w:.5,eat:['선인장 열매',.15,0xa02850,3]},'자주색 열매가 달리는 외래종 선인장입니다.'],
['niaoulig','바늘억새','Heteropogon contortus',{f:'rosette',H:.9,lf:[0xb09a58,.9,.014,34]},'G',{w:2},'니아울리 들판을 이루는 풀로, 마르면 황금빛이 됩니다.'],
['hibiscus','하와이무궁화','Hibiscus rosa-sinensis',{f:'shrub',H:2.2,lf:[0x3c7c30,.09,.06,140],fw:[0xd82030,.12,13]},'T',{w:2.4},'집집마다 심는 큰 붉은 꽃입니다.'],
['bougain','부겐빌레아','Bougainvillea',{f:'shrub',H:2.4,lf:[0x4c7c38,.06,.04,90],fw:[0xd03890,.05,150]},'T',{w:2},'꽃처럼 보이는 분홍색은 꽃을 감싼 잎입니다.'],
['frangipani','프랑지파니','Plumeria rubra',{f:'tree',H:4,lf:[0x4c8038,.28,.08,90],fw:[0xfaf0d0,.07,40],R:.11},'T',{w:1.8},'향기가 진한 꽃으로 목걸이를 만듭니다.'],
['flamboyant','플랑부아양','Delonix regia',{f:'tree',H:7,lf:[0x5c9438,.3,.09,200],fw:[0xe03818,.09,130],R:.24,cl:.5},'TG',{w:1},'더운 철에 나무 전체가 불타듯 붉어지는 꽃나무입니다.'],
['cordyline','코르딜리네','Cordyline fruticosa',{f:'palmet',H:1.8,lf:[0x9a2c44,.5,.1,22],R:.025},'TF',{w:1.2},'카낙 문화에서 땅과 사람의 경계를 나타내는 신성한 식물입니다.'],
['croton','크로톤','Codiaeum variegatum',{f:'shrub',H:1.6,lf:[0xc08c28,.16,.05,90]},'T',{w:1},'잎이 노랑과 빨강, 초록으로 물드는 정원수입니다.'],
['mango','망고나무','Mangifera indica',{f:'tree',H:8,lf:[0x2f6430,.2,.045,460],fr:[0xe09028,.065,26],R:.28,cl:.35},'TG',{w:1.6,eat:['망고',.35,0xe09028,3]},'11월 무렵부터 여름까지 마을마다 열매가 주렁주렁 열립니다.'],
['papaya','파파야','Carica papaya',{f:'palmet',H:3.2,lf:[0x5c9440,.8,.55,13],R:.07,pw:1,fr:[0xd8a030,.09,9]},'T',{w:1.7,eat:['파파야',.35,0xe08a30,2]},'줄기 꼭대기에 열매가 모여 달리는 과일나무입니다.'],
['banana','바나나','Musa',{f:'banana',H:3,lf:[0x6cae3c,1.9,.5,9],R:.13,fr:[0xe8c838,.045,40]},'TF',{w:1.7,eat:['바나나',.3,0xe8c838,4]},'카낙 밭에서 참마, 타로와 함께 오래 길러 온 작물입니다.'],
['breadfruit','빵나무','Artocarpus altilis',{f:'tree',H:9,lf:[0x3c7c30,.5,.28,150],fr:[0x9ab04c,.13,12],R:.24,cl:.35},'T',{w:1.1,eat:['빵나무 열매',.45,0x9ab04c,1]},'구우면 갓 구운 빵 같은 맛이 나는 열매가 열립니다.'],
['lychee','리치나무','Litchi chinensis',{f:'tree',H:6,lf:[0x3c6c30,.13,.04,380],fr:[0xc03040,.03,60],R:.19,cl:.3},'T',{w:1,eat:['리치',.25,0xc03040,5]},'12월이면 동해안 마을에 붉은 열매가 가득합니다. 우아이루에서는 축제도 엽니다.'],
['avocado','아보카도나무','Persea americana',{f:'tree',H:7,lf:[0x3c7434,.17,.07,330],fr:[0x3c5c2c,.07,16],R:.19,cl:.35},'T',{w:.9,eat:['아보카도',.4,0x3c5c2c,2]},'마레 섬에서는 해마다 아보카도 축제를 엽니다.'],
['soursop','가시여지','Annona muricata',{f:'tree',H:4,lf:[0x3c7430,.13,.05,200],fr:[0x5c8c3c,.11,7],R:.08},'T',{w:.9,eat:['가시여지',.35,0x5c8c3c,1]},'부드러운 가시가 돋은 초록 열매 속에 새콤달콤한 흰 살이 있습니다.'],
['kanakapple','카낙사과','Syzygium malaccense',{f:'tree',H:7,lf:[0x2f6c30,.24,.08,260],fr:[0xb02038,.05,24],fw:[0xd02c70,.045,18],R:.17,cl:.35},'TF',{w:1,eat:['카낙사과',.25,0xb02038,3]},'물이 많고 아삭한 붉은 열매. 분홍 꽃술이 떨어지면 땅이 물듭니다.'],
['cythere','골든애플','Spondias dulcis',{f:'tree',H:8,lf:[0x6c9c44,.22,.07,240],fr:[0xc8b038,.05,22],R:.2,cl:.45},'T',{w:.7,eat:['골든애플',.25,0xc8b038,3]},'섬 밖에서는 폼 시테르라 부르는 새콤한 열매입니다.'],
['starfruit','스타프루트','Averrhoa carambola',{f:'tree',H:4,lf:[0x5c8c3c,.08,.035,260],fr:[0xe0c030,.055,18],R:.08},'T',{w:.8,eat:['스타프루트',.2,0xe0c030,3]},'가로로 자르면 별 모양이 되는 과일입니다.'],
['lime','라임나무','Citrus aurantiifolia',{f:'tree',H:3.2,lf:[0x3c7c34,.07,.035,260],fr:[0x8cb83c,.03,26],R:.06},'T',{w:1,eat:['라임',.1,0x8cb83c,4]},'타히티식 생선회와 부냐 같은 요리에 빠지지 않습니다.'],
['mandarin','귤나무','Citrus reticulata',{f:'tree',H:3.6,lf:[0x3c7430,.08,.035,280],fr:[0xe88820,.04,30],R:.07},'T',{w:1,eat:['귤',.2,0xe88820,4]},'카날라 지방은 귤로 이름난 곳입니다.'],
['passion','패션프루트','Passiflora edulis',{f:'shrub',H:1.7,lf:[0x4c8438,.12,.1,100],fw:[0xe8e0f4,.07,5],fr:[0x5c2c54,.035,13]},'FST',{w:1.2,eat:['패션프루트',.2,0x5c2c54,4]},'현지 이름은 폼 리안, 곧 덩굴사과. 울타리와 숲가를 타고 오릅니다.'],
['pineapple2','파인애플','Ananas comosus',{f:'rosette',H:.9,lf:[0x6c9060,.75,.04,30],fr:[0xd89030,.09,1],top:1},'T',{w:1,eat:['파인애플',.35,0xd89030,1]},'밭에서 기르는 달고 신 열매입니다.'],
['noni','노니','Morinda citrifolia',{f:'shrub',H:3,lf:[0x4c9038,.24,.12,70],fr:[0xd0d098,.05,10],R:.05},'BFT',{w:1.2,eat:['노니',.1,0xd0d098,2]},'냄새는 고약하지만 약으로 써 온 열매. 뿌리로는 노란 물을 들입니다.'],
['coffee','커피나무','Coffea',{f:'shrub',H:2.4,lf:[0x2c6428,.13,.05,120],fr:[0xb8201c,.014,60]},'FT',{isl:['gt'],w:1,eat:['커피 열매',.15,0xb8201c,5]},'동해안 골짜기 그늘에서 기르던 작물. 르루아라는 이름난 품종이 있습니다.'],
['vanilla','바닐라','Vanilla planifolia',{f:'orchid',H:1.4,lf:[0x5c9440,.15,.05,26],fw:[0xe8e8b0,.05,5],fr:[0x5c7c34,.02,8]},'F',{isl:['lif','mar'],w:1,eat:['바닐라',.1,0x4c3020,2]},'리푸 섬의 특산물. 꽃마다 사람이 손으로 꽃가루를 묻혀 줍니다.'],
['taro','타로','Colocasia esculenta',{f:'taro',H:1,lf:[0x4c8c40,.5,.38,7]},'TW',{w:1.7,eat:['타로',.3,0x8a6c5c,1],dig:1},'산비탈에 물을 대는 계단밭에서 길러 온 카낙의 중요한 작물입니다.'],
['yam','참마','Dioscorea alata',{f:'creep',H:1.5,lf:[0x4c8c38,.13,.09,70],pole:1},'T',{w:1.7,eat:['참마',.4,0x7c5c44,1],dig:1},'카낙 문화에서 가장 귀한 작물. 한 해의 생활이 참마 농사에 맞춰 돌아갑니다.'],
['manioc','카사바','Manihot esculenta',{f:'shrub',H:1.9,lf:[0x5c8c3c,.17,.13,46]},'T',{w:1,eat:['카사바',.3,0x8a6040,2],dig:1},'뿌리를 익혀 먹는 작물. 날로 먹으면 독이 있습니다.'],
['cane','사탕수수','Saccharum officinarum',{f:'rosette',H:2.6,lf:[0x7ca444,1.6,.05,26],st:1},'T',{w:1,eat:['사탕수수',.25,0xa0b050,2],dig:1},'줄기를 씹으면 단물이 나옵니다. 옛날부터 밭에 심었습니다.']])
// 숲의 큰 나무 모형(veg.js)에 붙는 이름
const T=(k,n,s,wh,d)=>P[k]={cat:'식물과 열매',n,s,wh,d,tree:1}
T('niaouli','니아울리','Melaleuca quinquenervia','풀밭과 덤불','종이처럼 벗겨지는 흰 껍질 덕분에 들불에도 살아남는 나무. 잎에서 기름을 짭니다.')
T('column','기둥소나무','Araucaria columnaris','일데팽과 남쪽 바닷가','60m까지 기둥처럼 곧게 자랍니다. 세계의 아라우카리아 20종 가운데 14종이 이곳에만 삽니다.')
T('coconut','코코야자','Cocos nucifera','바닷가와 마을','로열티 제도의 상징. 나무에 오르거나 장대로 코코넛을 딸 수 있습니다.')
T('treefern','나무고사리','Sphaeropteris intermedia','산지의 습한 숲','세계에서 가장 키가 큰 나무고사리로, 30m 가까이 자라기도 합니다.')
T('rhizo','붉은맹그로브','Rhizophora','해안의 맹그로브 숲','다리 같은 버팀뿌리로 진흙에 서서 물고기와 게의 새끼를 지켜 줍니다.')
export const PLANTS=P
