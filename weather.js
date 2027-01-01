// 날씨: 맑음, 구름, 비, 안개, 강풍, 사이클론. 빛과 하늘, 비, 소리의 세기를 부드럽게 바꾸고 놀이에 주는 영향을 알려 준다
import * as T from './three.min.js'
import {origin,U} from './world.js'
// c 구름, o 흐림(햇빛을 가리는 정도), f 안개 짙기, r 비, w 바람, p 나타날 무게, h 이어지는 게임 시간
export const KIND={clear:{n:'맑음',c:.5,o:0,f:0,r:0,w:.15,p:5,h:[4,9]},cloud:{n:'구름 많음',c:1.15,o:.45,f:.00006,r:0,w:.35,p:3,h:[2,5]},rain:{n:'비',c:2,o:.8,f:.0016,r:.65,w:.5,p:2.2,h:[1.2,3]},fog:{n:'안개',c:1.3,o:.5,f:.013,r:0,w:.05,p:1,h:[1,2.5]},wind:{n:'강풍',c:.9,o:.25,f:.0001,r:0,w:1.6,p:1.2,h:[1.5,3]},cyclone:{n:'사이클론',c:2.6,o:.97,f:.005,r:1,w:3,p:.6,h:[2,3]}}
const {min,max,hypot,sin,cos}=Math
export class Weather{
 constructor(scene,say,P){Object.assign(this,{scene,say,P});let d=null;try{d=JSON.parse(localStorage.getItem('nc-sky'))}catch{}this.k=d&&KIND[d.k]?d.k:'clear';this.left=d?.left??5;this.next=KIND[d?.next]?d.next:null;this.v={...KIND[this.k]};this.fl=0;this.lt=8
  const N=2200,a=new Float32Array(N*6),b=new Float32Array(N*2);for(let i=0;i<N;i++){const x=Math.random()*26-13,y=Math.random()*18,z=Math.random()*26-13;a.set([x,y,z,x,y,z],i*6);b.set([0,1],i*2)}const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('e',new T.BufferAttribute(b,1))
  this.m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},r:{value:0},w:{value:new T.Vector2},o:{value:new T.Vector3},c:{value:new T.Color(0xc2d2dc)}},vertexShader:`attribute float e;uniform float t,r;uniform vec2 w;uniform vec3 o;varying float a;void main(){vec3 p=position;p.y-=t*15.;p.xz+=w*t*15.;p-=o;p=mod(p+vec3(13.,9.,13.),vec3(26.,18.,26.))-vec3(13.,9.,13.);p.y+=e*.55;p.xz-=w*e*.55;a=(1.-e*.8)*r*smoothstep(13.,7.,length(p.xz))*.85;gl_Position=projectionMatrix*viewMatrix*vec4(p+cameraPosition,1.);}`,fragmentShader:'uniform vec3 c;varying float a;void main(){gl_FragColor=vec4(c,a);}'})
  this.rain=new T.LineSegments(g,this.m);this.rain.frustumCulled=false;this.rain.visible=false;this.rain.renderOrder=6;scene.add(this.rain)}
 save(){try{localStorage.setItem('nc-sky',JSON.stringify({k:this.k,left:this.left,next:this.next}))}catch{}}
 set(k,h){this.k=k;const a=KIND[k].h;this.left=h??a[0]+(a[1]-a[0])*Math.random();this.next=null;this.save()}
 roll(){let s=0;const L=Object.entries(KIND).filter(([k])=>k!=this.k&&!(k=='cyclone'&&this.k!='wind'&&this.k!='rain')&&!(k=='fog'&&this.k=='cyclone'));for(const[,a]of L)s+=a.p;let r=Math.random()*s;for(const[k,a]of L)if((r-=a.p)<=0)return k;return 'clear'}
 // h: 흐른 게임 시간
 pass(h){this.left-=h;if(!this.next&&this.left<.8){this.next=this.roll();if(this.next=='cyclone')this.say('사이클론이 다가옵니다. 집이나 은신처로 들어가세요',5000)}if(this.left<=0){const was=this.k,n=this.next||this.roll();this.set(n);if(was=='cyclone')this.onend?.();if(n!='cyclone')this.say(`${{clear:'하늘이 맑아졌습니다',cloud:'구름이 몰려옵니다',rain:'비가 내리기 시작합니다',fog:'안개가 짙어집니다',wind:'바람이 거세집니다'}[n]}`,2400);else this.say('사이클론이 섬을 덮쳤습니다',3000)}this.sv=(this.sv||0)+h;if(this.sv>.5){this.sv=0;this.save()}}
 // 라디오 예보
 cast(){const T1=this.left*75/60;this.next||=this.roll();this.save();return `지금은 ${this.name}. ${T1<1?'곧':'약 '+Math.round(T1)+'분 뒤'} 예보는 ${KIND[this.next].n}입니다`}
 get name(){return KIND[this.k].n}
 get wet(){return this.v.r}
 update(dt,time,cam,roof,under,reduce){const K=KIND[this.k],q=min(1,dt*.22);for(const k of['c','o','f','r','w'])this.v[k]+=(K[k]-this.v[k])*q;const v=this.v;U.uWind.value=v.w;const u=this.m.uniforms;this.rain.visible=v.r>.04&&!roof&&!under;if(this.rain.visible){u.t.value=time%1200;u.r.value=min(1,v.r*1.2);u.w.value.set(.06+v.w*.22,.03+v.w*.1);u.o.value.set((cam.position.x+origin.x)%26,cam.position.y%18,(cam.position.z+origin.z)%26);this.rain.position.set(0,0,0)}
  // 번개
  this.fl=max(0,this.fl-dt*4);if(v.r>.8){this.lt-=dt;if(this.lt<0){this.lt=5+14*Math.random();if(!reduce)this.fl=1;this.onthunder?.()}}}
}
