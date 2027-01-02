// 나무, 덤불, 풀, 집: 위성 토지피복(숲/초지/시가지/맹그로브)을 따라 심는다.
import * as T from './three.min.js'
import {GLTFLoader} from './loaders.min.js'
import {origin,hash,U,toLon,toLat} from './world.js'
import {build,plantMat,plantTex,Green,HOLE} from './plant.js'
const{abs}=Math
const SP=['broad','broad2','niaouli','bush','araucaria','palm','fern','house','house2','block','mangro']
// 멀리서 보이는 그림판에서의 칸 (집 3종은 그림판을 쓰지 않는다)
const SLOT=t=>t==10?7:t
const tl=new T.TextureLoader()
const tex=(u,srgb=1)=>{const t=tl.load('data/'+u);t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
export function wind(m,k){m.onBeforeCompile=s=>{s.uniforms.uTime=U.uTime;s.uniforms.uWind=U.uWind;s.uniforms.uHole=U.uHole;s.fragmentShader='uniform vec4 uHole;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',HOLE+'\n#include <alphatest_fragment>');s.vertexShader='uniform float uTime,uWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
 float wp=instanceMatrix[3].x*.3+instanceMatrix[3].z*.23;transformed.x+=sin(uTime*1.3+wp+position.y*.4)*${k.toFixed(3)}*(.8+uWind*1.6)*position.y+uWind*uWind*${(k*.8).toFixed(4)}*position.y;transformed.z+=cos(uTime*1.7+wp)*${(k*.6).toFixed(3)}*position.y;
#endif`)};m.customProgramCacheKey=()=>'w'+k;return m}
function houseGeo(w,d,h,roof,kind){const pos=[],nor=[],uv=[],col=[];const q=(a,b,c,e,n,C,u=1,v=1)=>{for(const[p,U2]of[[a,[0,0]],[b,[u,0]],[c,[u,v]],[a,[0,0]],[c,[u,v]],[e,[0,v]]]){pos.push(...p);nor.push(...n);uv.push(...U2);col.push(...C)}}
 const W=w/2,D=d/2,b=-4,wall=[1,1,1];const fl=kind?Math.round(h/3):1;
 for(const[x0,z0,x1,z1,n]of[[-W,D,W,D,[0,0,1]],[W,-D,-W,-D,[0,0,-1]],[W,D,W,-D,[1,0,0]],[-W,-D,-W,D,[-1,0,0]]]){const L=Math.hypot(x1-x0,z1-z0);q([x0,0,z0],[x1,0,z1],[x1,h,z1],[x0,h,z0],n,wall,Math.round(L/3),fl);q([x0,b,z0],[x1,b,z1],[x1,0,z1],[x0,0,z0],n,[.55,.5,.45],.01,.01)}
 if(kind){q([-W,h,D],[W,h,D],[W,h,-D],[-W,h,-D],[0,1,0],[.75,.74,.7],.01,.01)}
 else{const o=.7,r=roof,y=h,C=[-1,-1,-1];const sl=new T.Vector3(0,D+o,r).normalize();q([-W-o,y-.1,D+o],[W+o,y-.1,D+o],[W*.55,y+r,0],[-W*.55,y+r,0],[0,sl.y,sl.z],C,.01,.01);q([W+o,y-.1,-D-o],[-W-o,y-.1,-D-o],[-W*.55,y+r,0],[W*.55,y+r,0],[0,sl.y,-sl.z],C,.01,.01);
  q([W+o,y-.1,D+o],[W+o,y-.1,-D-o],[W*.55,y+r,0],[W*.55,y+r,0],[.6,.8,0],C,.01,.01);q([-W-o,y-.1,-D-o],[-W-o,y-.1,D+o],[-W*.55,y+r,0],[-W*.55,y+r,0],[-.6,.8,0],C,.01,.01)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));return g}
function wallTex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#e9e3d6';g.fillRect(0,0,128,128);for(let i=0;i<900;i++){g.fillStyle=`rgba(90,80,60,${Math.random()*.06})`;g.fillRect(Math.random()*128,Math.random()*128,3,2)}g.fillStyle='#fff';g.fillRect(34,34,60,58);g.fillStyle='#2c3b45';g.fillRect(39,39,50,48);g.fillStyle='#51707f';g.fillRect(39,39,50,16);g.fillStyle='#f5f2ea';g.fillRect(62,39,4,48);g.fillStyle='rgba(60,45,30,.25)';g.fillRect(0,0,128,4);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}

// 줄기의 높이별 중심과 굵기 (나무타기용). 줄기 고리는 정점 8개씩 이어져 있다.
function trunkOf(g){const a=g.attributes.position,R=[];for(let i=0;i+8<=a.count;i+=8){let x=0,y=0,z=0;for(let k=0;k<7;k++){x+=a.getX(i+k)/7;y+=a.getY(i+k)/7;z+=a.getZ(i+k)/7}if(R.length&&y<=R.at(-1)[1]+.05)break;let r=0;for(let k=0;k<7;k++)r+=Math.hypot(a.getX(i+k)-x,a.getZ(i+k)-z)/7;R.push([x,y,z,r])}return R}
const HW={7:[11,8],8:[15,8.5],9:[22,13]}
// 두 건물이 사이 1.6m 안으로 겹치는지
function lap(p,q){for(const[a,b]of[[p,q],[q,p]]){const c=Math.cos(a.g),s=Math.sin(a.g),dx=b.x-a.x,dz=b.z-a.z,u=dx*c-dz*s,v=dx*s+dz*c,C=Math.abs(Math.cos(b.g-a.g)),S=Math.abs(Math.sin(b.g-a.g));if(Math.abs(u)>a.W+b.W*C+b.D*S+1.6||Math.abs(v)>a.D+b.W*S+b.D*C+1.6)return false}return true}
export class Veg{
 constructor(world,scene,q){this.w=world;this.scene=scene;this.cells=new Map();this.q=q;this.rn=q.low?26:q.mobile?34:56;this.near=[];this.colliders=[];this.off=[];this.names=SP;this.isGone=()=>false}
 async load(ren){
  const g=await new GLTFLoader().loadAsync('data/veg.glb');const leaf={broad:tex('leaf_ash.webp'),broad2:tex('leaf_oak.webp')},bark=tex('bark.webp')
  const tint={broad:0x9fb07a,broad2:0x8ba36c}
  this.pro={}
  const pm=this.pm=plantMat(this.q.low),low=this.q.low?1:0
  for(const[n,k]of[['broad'],['broad2'],['niaouli','niaouli'],['bush','bushy'],['araucaria','column'],['palm','coconut'],['fern','treefern'],['mangro','mangro']]){if(k){const b=build(k,low);this.pro[n]={trunk:b.trunk,limbs:b.limbs,parts:[[b.solid,pm]],cap:n=='bush'?140:n=='mangro'?(this.q.low?60:190):90};continue}
   const ms=[];g.scene.getObjectByName(n).traverse(c=>{if(c.isMesh)ms.push(c)});const[b,l]=ms,bm=new T.MeshLambertMaterial({map:bark,bumpMap:this.q.low?null:bark,bumpScale:5,color:n=='broad'?0xd8c8b4:0xc4b8a8})
   const lm=wind(new T.MeshLambertMaterial({map:leaf[n],color:new T.Color(tint[n]).multiplyScalar(1.45),alphaTest:.42,side:T.DoubleSide,emissiveMap:leaf[n],emissive:new T.Color(tint[n]).multiplyScalar(.16)}),.006)
   this.pro[n]={trunk:trunkOf(b.geometry),bark:b.geometry,parts:[[b.geometry,bm],[l.geometry,lm]],cap:90}}
  const wm=new T.MeshLambertMaterial({map:wallTex()});wm.onBeforeCompile=s=>{s.vertexShader='attribute vec3 color;varying vec3 vK;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=color;');s.fragmentShader='varying vec3 vK;\n'+s.fragmentShader.replace('#include <color_fragment>','if(vK.x<0.){diffuseColor.rgb=vColor.rgb;}else{diffuseColor.rgb*=vK*mix(vec3(1.),vColor.rgb,.18);}')}
  this.pro.house={parts:[[houseGeo(11,8,2.9,2.3),wm]],cap:220};this.pro.house2={parts:[[houseGeo(15,8.5,3.1,2),wm]],cap:220};this.pro.block={parts:[[houseGeo(22,13,12.5,0,1),wm]],cap:120}
  for(const n of SP){const p=this.pro[n];p.im=p.parts.map(([g,m],i)=>{const im=new T.InstancedMesh(g,m,p.cap);im.instanceColor=new T.InstancedBufferAttribute(new Float32Array(p.cap*3).fill(1),3);im.count=0;im.castShadow=true;im.receiveShadow=i==0||!this.q.mobile;im.frustumCulled=false;this.scene.add(im);return im})}
  await Promise.all([bark,...plantTex(this.q.low),...Object.values(leaf)].map(t=>new Promise(r=>{const f=()=>t.image&&t.image.complete!==false&&t.image.width?r():setTimeout(f,30);f()})))
  this.impostors(ren);this.grassInit()}
 impostors(ren){const n=8,S=this.q.low?192:256,rt=new T.WebGLRenderTarget(S*4,S*2,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});this.rt=rt;const sc=new T.Scene();sc.add(new T.HemisphereLight(0xffffff,0x777766,1.7));const d=new T.DirectionalLight(0xffffff,1.9);d.position.set(.4,1,.7);sc.add(d)
  const cam=new T.OrthographicCamera();ren.setRenderTarget(rt);ren.setClearColor(0x56663a,0);ren.clear();this.size=[]
  for(let i=0;i<n;i++){const p=this.pro[SP[i==7?10:i]];const gr=new T.Group();const bb=new T.Box3();for(const[g,m]of p.parts){const k=m.clone();k.fog=false;k.onBeforeCompile=()=>{};gr.add(new T.Mesh(g,k));g.computeBoundingBox();bb.union(g.boundingBox)}sc.add(gr)
   const R=Math.max(-bb.min.x,bb.max.x,-bb.min.z,bb.max.z),H=bb.max.y,s=Math.max(R*2,H);this.size.push(s);cam.left=-s/2;cam.right=s/2;cam.top=s;cam.bottom=0;cam.near=.1;cam.far=200;cam.position.set(0,0,90);cam.updateProjectionMatrix();rt.viewport.set(i%4*S,(i>>2)*S,S,S);rt.scissor.copy(rt.viewport);rt.scissorTest=true;ren.setRenderTarget(rt);ren.render(sc,cam);sc.remove(gr)}
  ren.setRenderTarget(null)
  const CAP=this.cap=this.q.low?7000:13000,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));g.setIndex([0,1,2,2,1,3]);this.ia=new T.InstancedBufferAttribute(new Float32Array(CAP*4),4);this.ib=new T.InstancedBufferAttribute(new Float32Array(CAP*4),4);g.setAttribute('ia',this.ia);g.setAttribute('ib',this.ib);g.instanceCount=0
  const m=this.bm=new T.ShaderMaterial({uniforms:{...U,map:{value:rt.texture},off:{value:new T.Vector3()},amb:{value:new T.Color()},fogColor:{value:new T.Color()},fogDensity:{value:0},px:{value:S}},side:T.DoubleSide,
   vertexShader:`attribute vec4 ia,ib;uniform vec3 off;varying vec2 v;varying vec3 tn;varying float dd;varying vec3 nn;varying float hh;void main(){vec3 p=ia.xyz-off;vec3 c=cameraPosition-p;dd=length(c);vec2 r=normalize(vec2(c.z,-c.x));float s=ia.w*(1.-smoothstep(.80,.97,abs(c.y)/dd));float k=ib.w;float fl=fract(ia.x*.37)>.5?1.:-1.;p.xz+=r*position.x*s;p.y+=position.y*s;v=(vec2(mod(k,4.),floor(k/4.))+vec2(position.x*fl*.98+.5,position.y*.98+.01))*vec2(.25,.5);tn=ib.rgb;hh=position.y;nn=normalize(vec3(r.x,0.,r.y)*position.x*2.2+vec3(0.,1.,0.)*(position.y-.28)*1.5+normalize(c)*.55);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform sampler2D map;uniform vec3 uSunC,amb,fogColor;uniform float fogDensity;uniform vec3 uSun;varying vec2 v;varying vec3 tn;varying float dd;varying vec3 nn;varying float hh;void main(){vec4 t=texture2D(map,v);if(t.a<.38)discard;vec3 c=t.rgb/max(t.a,.5)*tn*(amb*mix(.42,1.25,smoothstep(.0,.8,hh))+uSunC*1.25*pow(max(dot(normalize(nn),uSun)*.75+.25,0.),1.4)*mix(.3,1.,smoothstep(.12,.55,hh)));gl_FragColor=vec4(mix(c,fogColor,1.-exp(-fogDensity*dd)),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`})
  this.bb=new T.Mesh(g,m);this.bb.frustumCulled=false;this.scene.add(this.bb)}
 // 풀 포기: 안으로 접힌 잎이 휘어 늘어지고 몇 줄기는 이삭을 단다. 돌풍이 물결처럼 지나가고 발 밑의 풀은 눕는다
 grassInit(){const pos=[],nor=[],idx=[],col=[],NB=this.q.low?9:this.q.mobile?11:15,SG=this.q.low?2:4;for(let b=0;b<NB;b++){const a=b*2.4+hash(b,1),r=.015+.15*Math.sqrt(hash(b,3)),st=b%5==4,h=(st?.62:.3)+.3*hash(b,5),x=Math.cos(a*1.7)*r,z=Math.sin(a*1.7)*r,l=(st?.07:.15)+.24*hash(b,8),w=st?.0035:.0085+.006*hash(b,2),dry=hash(b,6);const s=pos.length/3,ca=Math.cos(a),sa=Math.sin(a),dx=-sa,dz=ca,n=st?2:SG;for(let k=0;k<=n;k++){const t=k/n,o=l*t*t*(1+.5*t),y=h*(t-.22*(l/h)*t*t*t),ww=w*(1-t**2.2*.97)*(t<.15?.7:1);for(const q of[-1,1]){pos.push(x+ca*o+dx*ww*q,y,z+sa*o+dz*ww*q);const nx=-ca*.35*(1-t)+dx*q*.55,nz=-sa*.35*(1-t)+dz*q*.55,ny=.85,L=Math.hypot(nx,ny,nz);nor.push(nx/L,ny/L,nz/L);const c=.34+.86*t,d=Math.max(0,t-.55)*1.5*dry+(dry>.8?.5:0);col.push(c*(1+.75*d),c*(1+.3*d),c*(1-.1*d))}if(k<n){const i=s+k*2;idx.push(i,i+1,i+2,i+2,i+1,i+3)}}
    if(st)for(let m=0;m<(this.q.low?3:7);m++){const t=.72+.05*m,o=l*t*t*(1+.5*t),y=h*(t-.22*(l/h)*t*t*t),A=a+m*2.2,i=pos.length/3,e=.024*(1.5-t*.8);for(const[u,v]of[[0,0],[.35,.9],[-.35,.9],[0,2]]){pos.push(x+ca*o+Math.cos(A)*e*(v*.45)-Math.sin(A)*u*e*.5,y+v*e,z+sa*o+Math.sin(A)*e*(v*.45)+Math.cos(A)*u*e*.5);nor.push(Math.cos(A)*.5,.86,Math.sin(A)*.5);col.push(1.75,1.35,.85)}idx.push(i,i+1,i+2,i+2,i+1,i+3)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uTime:U.uTime,uWind:U.uWind,uBody:U.uBody});s.vertexShader='uniform float uTime,uWind;uniform vec4 uBody;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec3 ip=instanceMatrix[3].xyz;mat3 iM=mat3(instanceMatrix);float hh=position.y*position.y*2.2+position.y*.25;
 float gu=sin(ip.x*.16+ip.z*.11-uTime*1.5)*.5+sin(ip.x*.047-ip.z*.09-uTime*.8)*.5;float ph=ip.x*3.1+ip.z*2.3+position.x*9.;
 vec3 mv=vec3((.05+.34*uWind)*(.6+gu)+sin(uTime*2.3+ph)*.035*(1.+uWind*2.),0.,(.02+.1*uWind)*gu+cos(uTime*1.9+ph*1.3)*.03*(1.+uWind*2.))*hh;
 vec3 bd=ip+iM*transformed-uBody.xyz;float bl=length(bd.xz),bk=smoothstep(.62,.12,bl)*step(abs(bd.y),1.2)*uBody.w;mv+=vec3(bd.x/max(bl,.04)*.3,-position.y*.72,bd.z/max(bl,.04)*.3)*bk*min(1.,position.y*5.);
 mv.y-=dot(mv.xz,mv.xz)*.9;transformed+=(mv*iM)/max(dot(iM[0],iM[0]),1e-4);`);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace(/float faceDirection = .*;/,'float faceDirection = 1.0;'))};m.customProgramCacheKey=()=>'grass'
  this.gcap=this.q.low?2600:this.q.mobile?5000:9000;this.gm=new T.InstancedMesh(g,m,this.gcap);this.gm.instanceColor=new T.InstancedBufferAttribute(new Float32Array(this.gcap*3),3);this.gm.count=0;this.gm.frustumCulled=false;this.gm.receiveShadow=true;this.scene.add(this.gm);this.gcells=new Map()}
 // ── 마을 건물 자리. 서로 겹치면 우선순위가 낮은 쪽을 뺀다
 town(i,j){const k=i+'_'+j,w=this.w;let c=(this.tw||=new Map).get(k);if(c&&c.ver===w.ver&&c.off===this.off.length)return c.p;c={ver:w.ver,off:this.off.length,p:[]};this.tw.set(k,c);if(this.tw.size>4000)this.tw.clear();
  for(let n=0;n<18;n+=3){const a=hash(i*31+n,j*17+n*3),b=hash(i*13+n*5,j*29+n),r=hash(i+n*7,j*3+n*11),x=(i+((n%4)+.15+a*.8)/4)*32,z=(j+((n>>2)+.15+b*.8)/4.6)*32;if(r>.82||w.cls(x,z)!=50||w.height(x,z)<1.4)continue
   const dense=w.cls(x+40,z)==50&&w.cls(x-40,z)==50&&w.cls(x,z+40)==50&&w.cls(x,z-40)==50,t=dense&&r<.16?9:r<.5?7:8,s=.85+a*.3,g=Math.round(a*6.283*2)/2,W=HW[t][0]*s/2,D=HW[t][1]*s/2,cs=Math.cos(g),sn=Math.sin(g);let hi=-1e9,lo=1e9;for(const u of[-1,0,1])for(const v of[-1,0,1]){const h=w.height(x+u*W*cs+v*D*sn,z-u*W*sn+v*D*cs);hi=Math.max(hi,h);lo=Math.min(lo,h)}
   if(lo<.9||hi-lo>2.4||this.off.some(o=>(o[0]-x)**2+(o[1]-z)**2<(o[2]+Math.hypot(W,D))**2))continue;const P=[[.33,.07,.05],[.55,.52,.47],[.42,.15,.08],[.13,.2,.15],[.24,.26,.28],[.5,.24,.13]];c.p.push({x,z,y:hi+.06,t,s,a:a*6.283,c:P[(a*997|0)%6],n,g,W,D,lo,pr:hash(i*7+n,j*23+n*5)+(t==7?.15:0)})}
  return c.p}
 houses(i,j){return this.town(i,j).filter(p=>{for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const q of this.town(a,b))if(q!==p&&(q.pr>p.pr||q.pr==p.pr&&q.x>p.x)&&lap(p,q))return false;return true})}
 // 건물 바닥 안인지 (m: 여유)
 housed(x,z,m=.3){const i=Math.floor(x/32),j=Math.floor(z/32);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const p of this.town(a,b)){const dx=x-p.x,dz=z-p.z;if(dx*dx+dz*dz>300)continue;const c=Math.cos(p.g),s=Math.sin(p.g);if(Math.abs(dx*c-dz*s)<p.W+m&&Math.abs(dx*s+dz*c)<p.D+m)return true}return false}
 // 맹그로브 물가인지: 둘레 46m 안에 맹그로브가 있는 낮은 곳
 swamp(x,z){const w=this.w;if(w.cls(x,z)==95)return true;for(const[a,b]of[[24,0],[-24,0],[0,24],[0,-24],[46,0],[-46,0],[0,46],[0,-46]])if(w.cls(x+a,z+b)==95)return true;return false}
 // 32m 칸 하나의 식생을 결정 (같은 자리는 항상 같은 결과)
 cell(i,j){const k=i+'_'+j;let c=this.cells.get(k);if(c&&c.ver===this.w.ver)return c;c={ver:this.w.ver,p:[]};const N=this.swamp(i*32+16,j*32+16)?34:18,rgb=[0,0,0],w=this.w
  const loy=toLon(i*32)>166.0&&toLat(j*32)>-22.0&&toLon(i*32)+toLat(j*32)*.9>147.6, south=toLat(j*32)<-21.95
  for(let n=0;n<N;n++){const a=hash(i*31+n,j*17+n*3),b=hash(i*13+n*5,j*29+n),r=hash(i+n*7,j*3+n*11),k2=n<18?0:1,m=n-18,x=(i+(k2?((m%4)+.1+a*.8)/4:((n%4)+.15+a*.8)/4))*32,z=(j+(k2?((m>>2)+.1+b*.8)/4:((n>>2)+.15+b*.8)/4.6))*32,h=w.height(x,z);if(k2&&h>2.2)continue;if(h<-.45)continue;const C=w.cls(x,z);let t=-1,s=.75+r*.55;const dry=this.dry?.some(o=>(o[0]-x)**2+(o[1]-z)**2<o[2]**2),mg=!dry&&(C==95||h<1.7&&C!=50&&this.swamp(x,z));if(h<.9&&!mg)continue
   if(mg){t=10;s=(h<.9?.78:.85)+.42*r}
   else if(k2)continue;else if(C==50){if(n%3)continue;if(r<=.82)continue;t=r>.91?5:0}
   else if(C==10){const low=h<14;t=low&&r<.30&&(loy||south||h<5)?5:south&&h<60&&r>.80?4:loy&&r>.95?4:h>280&&r>.55&&r<.72?6:r<.45?0:r<.8?1:3;if(h>900)s*=.6}
   else if(C==95){t=r<.5?3:1;s=t==3?1.3:.42}   // 포에 해변: 위성 분류는 맹그로브지만 실제로는 모래 해변의 덤불
   else if(C==20){if(r<.55)t=3;else if(r<.64)t=2;else continue}
   else if(C==30){if(r<.055)t=2;else if(r<.12)t=3;else if(r<.15&&h<8)t=5;else continue}
   else if(C==40){if(r<.05)t=0;else continue}
   else if(C==90){if(r<.3)t=3;else continue}
   else if(C==60&&h<6&&r<.05)t=5;else continue
   if(this.off.some(o=>(o[0]-x)**2+(o[1]-z)**2<o[2]**2))continue
   w.rgb(x,z,rgb);const L=rgb[0]*.3+rgb[1]*.55+rgb[2]*.15,q=Math.min(1.25,Math.max(.55,(L/.10)**.45)),yg=Math.min(1.2,Math.max(.85,(rgb[0]/Math.max(.01,rgb[1]))*.5+.55));const v=.85+.3*b;const T3=[q*yg*v,q*v,q*.9*v];if(t!=3&&this.housed(x,z,1.6)||t==3&&this.housed(x,z,.8))continue
   if(t<7&&this.isGone({x,z}))continue;
   c.p.push({x,y:h-.25,z,t,s,a:a*6.283,c:T3,n})}
  c.p.push(...this.houses(i,j));this.cells.set(k,c);return c}
 update(x,y,z,agl){const ci=Math.floor(x/32),cj=Math.floor(z/32);this.bb.visible=agl<320
  
  if(agl<320){const R=this.q.low?13:19;const key=ci+','+cj+','+this.w.ver;if(key!==this.key){this.key=key;this.job={ci,cj,r:0,R};this.acc=[];this.near2=[]}
   if(this.job){const J=this.job;const t0=performance.now();let bud=this.first?1e9:3.5;while(J.r<=J.R&&performance.now()-t0<bud){for(let a=-J.r;a<=J.r;a++)for(let b=-J.r;b<=J.r;b++)if(Math.max(Math.abs(a),Math.abs(b))==J.r&&a*a+b*b<=J.R*J.R+2){const c=this.cell(J.ci+a,J.cj+b);if(J.r<2)this.near2.push(...c.p);for(const p of c.p)if(J.r<2?1:J.r<8||p.n%2==0||(p.t>6&&p.t<10))(J.r<2||(p.t<7||p.t==10)||1)&&this.acc.push(p)}J.r++}
    if(J.r>J.R){this.list=this.acc;this.nearP=this.near2;this.job=null;this.pushAll(x,z);if(this.cells.size>3500){for(const k of this.cells.keys()){const[a,b]=k.split('_');if(Math.abs(a-ci)>R+3||Math.abs(b-cj)>R+3)this.cells.delete(k)}}}}}
  if(!this.lp||Math.hypot(x-this.lp[0],z-this.lp[1])>5||this.lo!==origin.x+origin.z||this.gv!==this.w.ver){this.gv=this.w.ver;if(this.list)this.pushAll(x,z);if(agl<40)this.grass(x,z);else this.gm.count=0}
 }
 pushAll(x,z){this.lp=[x,z];this.lo=origin.x+origin.z;const rN=this.rn,A=this.ia.array,B=this.ib.array;let n=0;const cnt=SP.map(()=>0),M=this.M||(this.M=new T.Matrix4),q=this.Q||(this.Q=new T.Quaternion),V=new T.Vector3,S=new T.Vector3,Y=new T.Vector3(0,1,0);this.colliders=[]
  const L=this.list.map(p=>[p,(p.x-x)**2+(p.z-z)**2]).sort((a,b)=>a[1]-b[1])
  for(const[p,d2]of L){const P=this.pro[SP[p.t]];if(p.open||(p.t<7||p.t==10)&&d2<9e4&&this.built(p))continue;if(d2<900)this.colliders.push([p.x,p.z,(p.t>6&&p.t<10)?6.5*p.s*(p.t==9?1.6:1):p.t==3?0:Math.max(.35,P.trunk[0][3]*p.s*1.08),p]);
   if((p.t>6&&p.t<10)||d2<rN*rN){const k=cnt[p.t];if(k<P.cap){cnt[p.t]++;M.compose(V.set(p.x-origin.x,p.y,p.z-origin.z),q.setFromAxisAngle(Y,(p.t>6&&p.t<10)?Math.round(p.a*2)/2:p.a),S.setScalar(p.s));for(const im of P.im){M.toArray(im.instanceMatrix.array,k*16);im.instanceColor.array.set(p.c,k*3)}continue}if((p.t>6&&p.t<10))continue}
   if(n<this.cap){const far=d2>65000&&p.t!=3?1.22:1;A[n*4]=p.x;A[n*4+1]=p.y;A[n*4+2]=p.z;A[n*4+3]=this.size[SLOT(p.t)]*p.s*far;B[n*4]=p.c[0];B[n*4+1]=p.c[1];B[n*4+2]=p.c[2];B[n*4+3]=SLOT(p.t);n++}}
  // 큰 좌표의 정밀도를 지키기 위해 원점 기준으로 저장
  for(let i=0;i<n;i++){A[i*4]-=origin.x;A[i*4+2]-=origin.z}this.bm.uniforms.off.value.set(0,0,0)
  this.ia.needsUpdate=this.ib.needsUpdate=true;this.bb.geometry.instanceCount=n
  SP.forEach((s,i)=>{for(const im of this.pro[s].im){im.count=cnt[i];im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true}})}
 // 내가 지은 것이 있는 자리에는 나무가 다시 자라지 않는다
 built(p){return this.builds?.some(b=>(b.x-p.x)**2+(b.z-p.z)**2<(b.k=='hut'?16:b.k=='tent'?5:1.4))}
 remove(p,x,z){const f=q=>q!==p,c=this.cells.get(Math.floor(p.x/32)+'_'+Math.floor(p.z/32));if(c)c.p=c.p.filter(f);this.list=this.list?.filter(f);this.acc=this.acc?.filter(f);this.pushAll(x,z)}
 // 나무 p의 높이 h(바닥 기준 m)에서 줄기 중심과 반지름
 trunk(p,h,o={}){const R=p.tk||this.pro[SP[p.t]].trunk,y=h/p.s;let i=0;while(i<R.length-2&&R[i+1][1]<y)i++;const a=R[i],b=R[i+1],t=Math.min(1,Math.max(0,(y-a[1])/(b[1]-a[1]))),l=k=>(a[k]+(b[k]-a[k])*t)*p.s,x=l(0),z=l(2),c=Math.cos(p.a),n=Math.sin(p.a);o.x=p.x+x*c+z*n;o.z=p.z-x*n+z*c;o.r=l(3);return o}
 climbTop(p){if(p.tk)return p.tk.at(-1)[1]*p.s*(p.tk.length>2?.95:.97)-1.5;if(p.k)return 0;const R=this.pro[SP[p.t]].trunk;return R.at(-1)[1]*p.s*(p.t>=5?.93:.84)-1.5}
 climbable(x,z){let b=null,bd=2.1;for(const[cx,cz,r,p]of[...this.colliders,...this.flora?.colliders||[]]){if(!p||!r||(p.t>6&&p.t<10)||r<.07||this.climbTop(p)<1.2)continue;const d=Math.hypot(cx-x,cz-z)-r;if(d<bd){bd=d;b=p}}return b}
 // 가까이에 벨 풀이 몇 포기인지
 blades(x,z,r){const S=6,i=Math.floor(x/S),j=Math.floor(z/S);let n=0;for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const p of this.gcells?.get(a+'_'+b)?.p||[])if((p[0]-x)**2+(p[2]-z)**2<r*r&&!this.mown?.some(m=>(m[0]-p[0])**2+(m[1]-p[2])**2<m[2]*m[2]))n++;return n}
 grass(x,z){const S=6,R=this.q.low?3:this.q.mobile?4:5,ci=Math.floor(x/S),cj=Math.floor(z/S),I=this.gm.instanceMatrix.array,K=this.gm.instanceColor.array;let n=0;const o=[0,0,0]
  for(let i=ci-R;i<=ci+R;i++)for(let j=cj-R;j<=cj+R;j++){const k=i+'_'+j;let c=this.gcells.get(k);if(!c||c.ver!==this.w.ver){c={ver:this.w.ver,p:[]};const mid=this.w.cls((i+.5)*S,(j+.5)*S);const N={30:72,20:46,40:60,90:60,10:26,60:5,50:22}[mid]||0
     for(let n=0;n<N;n++){const a=hash(i*91+n,j*57+n*7),b=hash(i*37+n*3,j*101+n),X=(i+a)*S,Z=(j+b)*S,h=this.w.height(X,Z);if(h<1.5||this.burnt?.(X,Z)||mid==50&&this.housed(X,Z)||this.off.some(o=>o[3]&&(o[0]-X)**2+(o[1]-Z)**2<(o[3]>1?o[3]:6)**2)||this.builds?.some(b=>(b.x-X)**2+(b.z-Z)**2<(b.k=='hut'?14:b.k=='tent'?4:b.k=='fire'?.8:b.k=='cage'||b.k=='tank'?2.4:0)))continue;this.w.rgb(X,Z,o);const l=.7+.6*hash(n,i+j);const g=mid==10?[.05*l,.085*l,.022*l]:[(o[0]*.6+.045)*l,(o[1]*.6+.05)*l,(o[2]*.5+.008)*l];c.p.push([X,h-.03,Z,a*40,.7+b*.9,...g])}
     this.gcells.set(k,c)}
   const cut=this.mown?.filter(m=>abs(m[0]-(i+.5)*S)<S*.5+m[2]&&abs(m[1]-(j+.5)*S)<S*.5+m[2]);for(const p of c.p){if(n>=this.gcap*(this.gk||1))break;if(cut?.length&&cut.some(m=>(m[0]-p[0])**2+(m[1]-p[2])**2<m[2]*m[2]))continue;const ca=Math.cos(p[3])*p[4],sa=Math.sin(p[3])*p[4],q=n*16;I[q]=ca;I[q+1]=0;I[q+2]=-sa;I[q+3]=0;I[q+4]=0;I[q+5]=p[4];I[q+6]=0;I[q+7]=0;I[q+8]=sa;I[q+9]=0;I[q+10]=ca;I[q+11]=0;I[q+12]=p[0]-origin.x;I[q+13]=p[1];I[q+14]=p[2]-origin.z;I[q+15]=1;K[n*3]=p[5];K[n*3+1]=p[6];K[n*3+2]=p[7];n++}}
  this.gm.count=n;this.gm.instanceMatrix.needsUpdate=true;this.gm.instanceColor.needsUpdate=true;if(this.gcells.size>500)this.gcells.clear()}
}
