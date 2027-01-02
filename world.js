// 실제 지형: 위성 사진 + 고도 자료를 단계별로 읽어 하나의 이어진 땅과 바다로 만든다.
import * as T from './three.min.js'
export const LON0=165.85,LAT0=-21.2,KX=103787,KZ=110700,W0=163.4,N0=-19.4
export const toX=lon=>(lon-LON0)*KX,toZ=lat=>-(lat-LAT0)*KZ,toLon=x=>x/KX+LON0,toLat=z=>LAT0-z/KZ
const CW=.6*KX,CH=.6*KZ,X0=toX(W0),Z0=toZ(N0),NI=9,NJ=6
export const bounds={x0:X0,z0:Z0,x1:X0+CW*NI,z1:Z0+CH*NJ}
export const origin={x:0,z:0}
export const U={uWind:{value:.15},uTime:{value:0},uSun:{value:new T.Vector3(0,1,0)},uSunC:{value:new T.Color()},uZen:{value:new T.Color()},uHor:{value:new T.Color()},uUnder:{value:0},uGrass:{value:null},uDirt:{value:null},uWn:{value:null},uBurn:{value:null},uBo:{value:new T.Vector3(0,0,0)},uCa:{value:null},uCb:{value:null},uCm:{value:0},uCk:{value:0},uOr:{value:new T.Vector3}}

// 안개(대기 원근)를 모든 재질에 똑같이 적용
T.ShaderChunk.fog_fragment=`#ifdef USE_FOG
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,1.-exp(-fogDensity*vFogDepth));
#endif`

const hash=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
export {hash}
function vn(x,z){const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return (hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b-.5}

async function bmp(url,o){const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);return createImageBitmap(await r.blob(),o)}
const raw={colorSpaceConversion:'none',premultiplyAlpha:'none'}
function pixels(b,w=b.width,h=b.height){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(b,0,0,w,h);return g.getImageData(0,0,w,h).data}

class Tile{
 constructor(name,x0,z0,w,h,lvl){Object.assign(this,{name,x0,z0,w,h,lvl,state:0,used:0})}
 async load(aniso){
  this.state=1
  const [c,hb]=await Promise.all([bmp(`data/${this.name}_c.webp`),bmp(`data/${this.name}_h.webp`,raw)])
  const nx=this.nx=hb.width,ny=this.ny=hb.height,d=pixels(hb);hb.close()
  const H=this.H=new Float32Array(nx*ny),C=this.C=new Uint8Array(nx*ny)
  for(let i=0;i<nx*ny;i++){H[i]=(d[i*4]*256+d[i*4+1])/8-400;C[i]=d[i*4+2]}
  this.sw=320;this.sh=Math.round(320*c.height/c.width);this.S=pixels(c,this.sw,this.sh)
  await new Promise(r=>setTimeout(r))
  const mx=nx-1,my=ny-1,N=new Uint8Array(mx*my*4),sx=this.w/mx,sz=this.h/my
  for(let j=0;j<my;j++)for(let i=0;i<mx;i++){const k=j*nx+i,a=H[k],b=H[k+1],e=H[k+nx],f=H[k+nx+1]
   const gx=(Math.max(b,0)+Math.max(f,0)-Math.max(a,0)-Math.max(e,0))/2/sx,gz=(Math.max(e,0)+Math.max(f,0)-Math.max(a,0)-Math.max(b,0))/2/sz,q=1/Math.sqrt(gx*gx+gz*gz+1),o=(j*mx+i)*4,h=(a+b+e+f)/4
   N[o]=127.5-gx*q*127;N[o+1]=127.5-gz*q*127;N[o+2]=C[k]==80&&h>0?255:0;N[o+3]=Math.max(0,Math.min(255,128+h*16))}
  const t=this.nrm=new T.DataTexture(N,mx,my);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true
  // 맹그로브가 얼마나 가까운지 (둘레 5칸 평균). 강물 빛깔과 진흙 바닥에 쓴다
  {const A=new Float32Array((nx+1)*(ny+1)),M=new Uint8Array(mx*my),r=5;let any=0;for(let j=0;j<ny;j++){let s=0;for(let i=0;i<nx;i++){if(C[j*nx+i]==95){s++;any=1}A[(j+1)*(nx+1)+i+1]=A[j*(nx+1)+i+1]+s}}if(any)for(let j=0;j<my;j++)for(let i=0;i<mx;i++){const a=Math.max(0,i-r),b=Math.min(nx,i+r+1),c=Math.max(0,j-r),d=Math.min(ny,j+r+1);M[j*mx+i]=Math.min(255,(A[d*(nx+1)+b]-A[c*(nx+1)+b]-A[d*(nx+1)+a]+A[c*(nx+1)+a])/((b-a)*(d-c))*640)}
   const q=this.mg=new T.DataTexture(M,mx,my,T.RedFormat);q.unpackAlignment=1;q.magFilter=q.minFilter=T.LinearFilter;q.needsUpdate=true}
  const k=this.col=new T.Texture(c);k.flipY=false;k.colorSpace=T.SRGBColorSpace;k.anisotropy=aniso;k.minFilter=T.LinearMipmapLinearFilter;k.needsUpdate=true
  this.mat=groundMaterial(this);this.state=2;return this}
 has(x,z){return x>=this.x0&&x<=this.x0+this.w&&z>=this.z0&&z<=this.z0+this.h}
 height(x,z){const nx=this.nx,ny=this.ny,H=this.H;const u=Math.min(nx-1.001,Math.max(0,(x-this.x0)/this.w*(nx-1))),v=Math.min(ny-1.001,Math.max(0,(z-this.z0)/this.h*(ny-1)))
  const i=u|0,j=v|0,a=u-i,b=v-j;const w=t=>[((-.5*t+1)*t-.5)*t,(1.5*t-2.5)*t*t+1,((-1.5*t+2)*t+.5)*t,(.5*t-.5)*t*t];const p=w(a),q=w(b);let s=0
  for(let n=0;n<4;n++){const jj=Math.min(ny-1,Math.max(0,j+n-1))*nx;let r=0;for(let m=0;m<4;m++)r+=p[m]*H[jj+Math.min(nx-1,Math.max(0,i+m-1))];s+=q[n]*r}return s}
 cls(x,z){const i=Math.round((x-this.x0)/this.w*(this.nx-1)),j=Math.round((z-this.z0)/this.h*(this.ny-1));return this.C[Math.max(0,Math.min(this.ny-1,j))*this.nx+Math.max(0,Math.min(this.nx-1,i))]}
 rgb(x,z,o){const i=Math.min(this.sw-1,Math.max(0,(x-this.x0)/this.w*this.sw|0)),j=Math.min(this.sh-1,Math.max(0,(z-this.z0)/this.h*this.sh|0)),k=(j*this.sw+i)*4;const f=v=>Math.pow(v/255,2.2);o[0]=f(this.S[k]);o[1]=f(this.S[k+1]);o[2]=f(this.S[k+2]);return o}
 free(){this.col.image.close?.();this.col.dispose();this.nrm.dispose();this.mg.dispose();this.mat.dispose();this.H=this.C=this.S=null;this.state=0}
}

export const waterFn=`
uniform sampler2D uWn;
vec3 wnorm(vec2 p,float d){vec2 a=texture2D(uWn,p/6.+vec2(uTime*.022,uTime*.013)).xy+texture2D(uWn,p/16.-vec2(uTime*.011,uTime*.017)).xy-1.;
 vec2 b=texture2D(uWn,p/48.+vec2(uTime*.004,-uTime*.006)).xy+texture2D(uWn,p/96.-uTime*.002).xy-1.;
 float k=exp(-d/160.);return normalize(vec3((a*k*.55+b*mix(.30,.5,k)).x,1.,(a*k*.55+b*mix(.30,.5,k)).y));}
float caus(vec2 p){float a=texture2D(uWn,p/8.+uTime*.018).z,b=texture2D(uWn,p/6.-uTime*.015).z;return pow(1.-abs(a-b),9.);}`

function groundMaterial(t){
 const m=new T.MeshStandardMaterial({roughness:1,metalness:0,side:T.DoubleSide})
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{uCol:{value:t.col},uNrm:{value:t.nrm},uMg:{value:t.mg}})
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 duv;attribute vec2 dp;attribute float hr;varying float vH;varying vec2 vT;varying vec2 vD;varying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvT=duv;vD=dp;vH=hr;vW=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D uCol,uNrm,uGrass,uDirt,uBurn,uMg,uMt,uWt;uniform mat4 uMm;uniform float uMk,uMir,uWind;uniform vec4 uWk;uniform vec3 uBo;uniform float uTime,uUnder;uniform vec3 uSun,uSunC,uZen,uHor;varying vec2 vT;varying vec2 vD;varying vec3 vW;varying float vH;${waterFn}`)
  .replace('#include <map_fragment>',`
 vec3 gEm=vec3(0.);vec4 nm=texture2D(uNrm,vT);vec3 sat=texture2D(uCol,vT).rgb;float dist=length(vW-cameraPosition);
 float hg=vH>900.?(nm.a-.5)*16.:vH;float fw=clamp(fwidth(hg),.02,1.);float wat=max(smoothstep(fw*.5,-fw*.5,hg),smoothstep(.4,.6,nm.b));
 vec3 N=vec3(nm.r*2.-1.,0.,nm.g*2.-1.);N.y=sqrt(max(.02,1.-dot(N.xz,N.xz)));vec3 V=normalize(cameraPosition-vW);
 if(wat>.5&&uUnder+uMir>.5)discard;float mg=texture2D(uMg,vT).r;float muddy=smoothstep(.12,.5,mg);
 vec3 land=sat;
 {float near=exp(-dist/220.);float green=smoothstep(-.012,.02,sat.g-sat.r);float bright=smoothstep(.28,.5,sat.r);
  vec3 g1=texture2D(uGrass,vD/3.).rgb,g2=texture2D(uGrass,vD/16.).rgb,d1=texture2D(uDirt,vD/2.).rgb,d2=texture2D(uDirt,vD/12.).rgb;
  vec3 g=g1*g2/vec3(.10,.125,.05),dd=d1*d2/vec3(.22,.15,.095);
  float lg=dot(g,vec3(.3,.5,.2))/.12,ld=dot(dd,vec3(.3,.5,.2))/.17;
  float br=texture2D(uWn,vD/32.).z;float mixg=clamp(green*1.2-.25+(br-.5)*1.4,0.,1.);
  float lum=mix(ld,lg,mixg);vec3 tint=mix(mix(vec3(.19,.115,.065),vec3(.085,.11,.03),mixg),sat,.55);
  float k=near*(1.-bright*.8);land=mix(sat,tint*clamp(lum,.25,2.2),k*.85);
  land*=mix(1.,.82+.36*br,exp(-dist/900.));
  float wet=smoothstep(1.1,.15,hg);land=mix(land,mix(vec3(.60,.50,.36),sat,.35)*(.9+.2*ld*.5),smoothstep(3.2,1.2,hg)*near*step(nm.b,.4)*smoothstep(.06,.2,sat.r+.05));float sn=texture2D(uWn,vD/1.5).z,sr=texture2D(uWn,vec2(vD.x/4.+vD.y/6.,vD.y/3.)).z,tr=texture2D(uWn,vD/8.).z;
  float sandy=max(bright,smoothstep(3.2,1.2,hg))*exp(-dist/45.);land*=mix(1.,(.80+.32*sn)*(.84+.30*sr)*(.9+.2*tr),sandy);N.xz+=sandy*(texture2D(uWn,vD/3.).xy+texture2D(uWn,vD/1.).xy-1.)*.30;
  land*=1.-.38*wet;
  // 맹그로브 둑: 모래가 아니라 젖은 진흙과 낙엽
  float mu=muddy*near*smoothstep(4.5,1.2,hg);vec3 md=mix(vec3(.050,.036,.022),vec3(.105,.076,.045),smoothstep(.3,.75,br*.5+ld*.28))*clamp(ld,.45,1.6);land=mix(land,md*(1.-.45*wet),mu*.92);land=mix(land,land*vec3(.62,.60,.50),muddy*(1.-near)*.5);}
 if(uBo.z>0.){vec2 bq=(vW.xz-uBo.xy)*uBo.z;float bb=bq.x>0.&&bq.y>0.&&bq.x<1.&&bq.y<1.?texture2D(uBurn,bq).r:0.;float bn=texture2D(uWn,vD/3.).z;bb=smoothstep(.3,.62,bb+(bn-.5)*.45);land=mix(land,vec3(.016,.014,.012)*(.6+1.2*bn)+vec3(.11,.105,.10)*smoothstep(.62,.8,texture2D(uWn,vD/1.3).z),bb*.94);}
 float rough=1.;
 if(wat>.001){float dep=max(0.,-hg);vec3 wn=wnorm(vD,dist);
  // 강과 맹그로브 물길은 잔잔하고, 바다와 바람 부는 날은 거칠다
  float calm=clamp(muddy+step(.4,nm.b)*.7,0.,1.)*(1.-.6*smoothstep(.2,.9,uWind));wn.xz*=mix(1.,.30,calm);
  vec4 wk=vec4(0.);if(uWk.w>.5){vec2 q=(vW.xz-uWk.xy)*uWk.z;vec2 e=min(q,1.-q);if(min(e.x,e.y)>0.){wk=texture2D(uWt,vec2(q.x,1.-q.y));wk*=smoothstep(0.,.06,min(e.x,e.y))*exp(-dist/150.);wn.xz+=wk.yz*.5;}}
  wn=normalize(wn);float nv=max(dot(wn,V),.0);float F=.02+.98*pow(1.-nv,5.);F*=mix(1.,.62,smoothstep(300.,9000.,dist));
  vec3 R=reflect(-V,wn);R.y=abs(R.y);vec3 sky=mix(uHor,uZen,pow(R.y,.55));
  float mk=0.;if(uMk>0.&&vW.y<.3){vec4 q=uMm*vec4(vW.x,0.,vW.z,1.);vec2 u=q.xy/q.w;vec2 fv=normalize(-V.xz),off=vec2(dot(wn.xz,vec2(-fv.y,fv.x)),dot(wn.xz,fv));float am=mix(.34,.10,smoothstep(4.,120.,dist));u+=off*vec2(.55,1.1)*am;vec2 e=min(u,1.-u);mk=uMk*mix(.72,1.,calm)*smoothstep(-.02,.03,min(e.x,e.y));u=clamp(u,.002,.998);
   vec3 m=texture2D(uMt,u).rgb*.5+texture2D(uMt,u+vec2(0.,.008)*am*6.).rgb*.25+texture2D(uMt,u-vec2(0.,.008)*am*6.).rgb*.25;sky=mix(sky,min(m,vec3(3.)),mk);}
  float sp=pow(max(dot(R,uSun),0.),mix(420.,90.,smoothstep(50.,4000.,dist)));
  float nearW=exp(-dist/120.);
  // 물빛: 산호 바다는 위성 사진의 빛깔 그대로, 강은 나뭇잎 물이 든 어두운 갈녹색
  float blue=smoothstep(.0,.07,sat.b-sat.r);vec3 body=sat*mix(.62,1.05,blue);vec3 tan_=mix(vec3(.020,.024,.014),sat*.35,.25);float dark=max(muddy,step(.4,nm.b)*.75*(1.-blue*.5));body=mix(body,tan_,dark);
  vec3 bed=mix(vec3(.55,.52,.40),sat,.5)*(.72+.6*caus(vD)*(1.-smoothstep(1.,6.,dep)));bed=mix(bed,vec3(.085,.062,.032),muddy);body=mix(body,bed*exp(-dep*mix(vec3(.42,.09,.07),vec3(1.1,1.25,1.9),muddy)),nearW*smoothstep(5.,.3,dep)*(1.-nm.b));
  float fn=texture2D(uWn,vD/12.+uTime*.01).z;float s1=.28+.22*sin(uTime*.55+fn*5.+vD.x*.06);float foam=smoothstep(.16,.0,abs(dep-s1))*smoothstep(.38,.62,fn)+smoothstep(.10,0.,dep)*.55;foam*=exp(-dist/170.)*(1.-nm.b)*(1.-.93*muddy);float wf=0.;if(wk.x>.01){float f1=texture2D(uWn,vD/1.1+wn.xz*.05).z,f2=texture2D(uWn,vD/3.).z,f3=texture2D(uWn,vD*2.67).z;float pt=1.-abs(f1*2.-1.)*.75-abs(f2*2.-1.)*.35;pt=pt*.72+f3*.28;float q=min(wk.x,1.);wf=smoothstep(1.02-q*1.05,1.22-q*.72,pt)*smoothstep(0.,.12,q);}
  vec3 c=mix(body*(1.-F),vec3(.9),foam*.8);c=mix(c,vec3(.82,.84,.80),min(1.,wf)*.86);foam=max(foam,wf);land=mix(land,c,wat);N=normalize(mix(N,vec3(0.,1.,0.),wat));
  gEm=wat*(1.-foam*.8)*(F*sky+uSunC*sp*mix(.9,.35,smoothstep(100.,6000.,dist))*step(.0,uSun.y)*(1.-.55*mk));}
 diffuseColor.rgb=land;`)
  .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(N,0.)).xyz);')
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gEm;')}
 m.customProgramCacheKey=()=>'ground';return m}

const G=32,GX=CW/512/32,GZ=CH/512/32
function makeIndex(){const a=[],n=G+1;for(let j=0;j<G;j++)for(let i=0;i<G;i++){const p=j*n+i;a.push(p,p+n,p+1,p+1,p+n,p+n+1)}
 const e=[];for(let i=0;i<=G;i++)e.push(i);for(let j=1;j<=G;j++)e.push(j*n+G);for(let i=G-1;i>=0;i--)e.push(G*n+i);for(let j=G-1;j>=1;j--)e.push(j*n);const b=n*n,L=e.length
 for(let k=0;k<L;k++){const p=e[k],q=e[(k+1)%L],r=b+k,s=b+(k+1)%L;a.push(p,q,r,q,s,r)}return [new T.BufferAttribute(new Uint16Array(a),1),e]}
const [IDX,EDGE]=makeIndex()

export class World{
 constructor(scene,ren,index){this.scene=scene;this.tiles=new Map();this.chunks=new Map();this.queue=[];this.aniso=Math.min(8,ren.capabilities.getMaxAnisotropy());this.frame=0;this.detail=1;this.hk=new Float64Array(65536).fill(-1);this.hv=new Float64Array(65536)
  this.a=new Tile('a',X0,Z0,CW*NI,CH*NJ,0);const have=new Set(index)
  this.b=[];this.c=[];for(const n of have){const [i,j]=n.slice(1).split('_').map(Number);if(n[0]=='b')this.b.push(new Tile(n,X0+CW*i,Z0+CH*j,CW,CH,1));if(n[0]=='c')this.c.push(new Tile(n,X0+CW/4*i,Z0+CH/4*j,CW/4,CH/4,2))}
  this.bm=new Map(this.b.map(t=>[t.name,t]));this.cm=new Map(this.c.map(t=>[t.name,t]))}
 tile(x,z,lv=2){const i=(x-X0)/CW,j=(z-Z0)/CH;if(lv>1){const c=this.cm.get(`c${Math.floor(i*4)}_${Math.floor(j*4)}`);if(c&&c.state==2)return c}if(lv>0){const b=this.bm.get(`b${Math.floor(i)}_${Math.floor(j)}`);if(b&&b.state==2)return b}return this.a}
 // 정밀 타일의 가장자리에서는 넓은 타일 높이로 서서히 이어 붙인다 (경계의 단차 방지)
 base(x,z){const t=this.tile(x,z);let h=t.height(x,z);if(t.lvl==2){const e=160,g=(a,b)=>this.tile(a,b).lvl==2?0:1;let k=0;const l=x-t.x0,r=t.x0+t.w-x,u=z-t.z0,d=t.z0+t.h-z;if(l<e&&g(t.x0-5,z))k=Math.max(k,1-l/e);if(r<e&&g(t.x0+t.w+5,z))k=Math.max(k,1-r/e);if(u<e&&g(x,t.z0-5))k=Math.max(k,1-u/e);if(d<e&&g(x,t.z0+t.h+5))k=Math.max(k,1-d/e);if(k>0){k=k*k*(3-2*k);h+=(this.tile(x,z,1).height(x,z)-h)*k}}return h}
 raw(x,z){const h=this.base(x,z);if(h<.9)return h;const k=Math.min(1,(h-.9)*.5);return h+k*(vn(x/11,z/11)*.7+vn(x/3.1,z/3.1)*.16)}
 // 딛는 높이: 가장 촘촘한 땅 그물의 삼각형 위. 눈에 보이는 땅과 몸, 동물의 발이 같은 면에 놓인다. 꼭짓점 높이는 외워 둔다
 vert(i,j){const k=i*131072+j,s=((i*7919)^(j*50021))&65535;if(this.hk[s]===k)return this.hv[s];this.hk[s]=k;return this.hv[s]=this.raw(X0+i*GX,Z0+j*GZ)}
 height(x,z){const v=(this.ver||0)+(this.fv||0);if(v!==this.hver){this.hver=v;this.hk.fill(-1)}const a=(x-X0)/GX,b=(z-Z0)/GZ,i=Math.floor(a),j=Math.floor(b),u=a-i,w=b-j;if(i<0||j<0)return this.raw(x,z);const p=this.vert(i+1,j),q=this.vert(i,j+1);if(u+w<1){const o=this.vert(i,j);return o+(p-o)*u+(q-o)*w}const o=this.vert(i+1,j+1);return o+(q-o)*(1-u)+(p-o)*(1-w)}
 cls(x,z){return this.tile(x,z).cls(x,z)}
 rgb(x,z,o){return this.tile(x,z).rgb(x,z,o)}
 slope(x,z){const e=3,a=this.height(x+e,z)-this.height(x-e,z),b=this.height(x,z+e)-this.height(x,z-e);return Math.hypot(a,b)/(2*e)}
 stream(x,z,alt){
  const d=t=>Math.hypot(Math.max(t.x0-x,0,x-t.x0-t.w),Math.max(t.z0-z,0,z-t.z0-t.h))
  const go=(L,r,max)=>{const s=L.map(t=>[d(t),t]).sort((p,q)=>p[0]-q[0]);let busy=L.filter(t=>t.state==1).length
   s.forEach(([dd,t],i)=>{if(dd<r&&i<max){if(!t.state&&busy<2){busy++;t.load(this.aniso).then(()=>{this.ver=(this.ver||0)+1}).catch(e=>{console.warn(e.message);t.state=3;setTimeout(()=>t.state=0,4000)})}}else if(t.state==2&&(dd>r*1.4||i>=max+2)){t.dead=1}})}
  go(this.b,26000+alt*6,4);go(this.c,alt>5000?0:5000+alt,4)
  for(const t of[...this.b,...this.c])if(t.dead){t.dead=0;t.state=4;for(const[k,c]of this.chunks)if(c.tile===t)this.drop(k);t.free();this.fv=(this.fv||0)+1}}
 ready(x,z){const i=(x-X0)/CW,j=(z-Z0)/CH,c=this.cm.get(`c${Math.floor(i*4)}_${Math.floor(j*4)}`),b=this.bm.get(`b${Math.floor(i)}_${Math.floor(j)}`);return (!c||c.state>=2)&&(!b||b.state>=2)}
 drop(k){const c=this.chunks.get(k);if(c){this.scene.remove(c.mesh);c.mesh.geometry.dispose();this.chunks.delete(k)}}
 build(l,i,j,tile){const s=1<<l,w=CW/s,h=CH/s,x0=X0+i*w,z0=Z0+j*h,n=G+1,m=n*n+EDGE.length,P=new Float32Array(m*3),Q=new Float32Array(m*2),D=new Float32Array(m*2),R=new Float32Array(m);let lo=1e9,hi=-1e9
  const fine=l>=5,mx=((x0%96)+96)%96,mz=((z0%96)+96)%96
  for(let b=0;b<n;b++)for(let a=0;a<n;a++){const k=b*n+a,lx=a/G*w,lz=b/G*h,x=x0+lx,z=z0+lz;let y=fine?(l>=6?this.raw(x,z):tile.height(x,z)):tile.height(x,z);R[k]=l>=7?y:1000;y=Math.max(0,y);P[k*3]=lx;P[k*3+1]=y;P[k*3+2]=lz;Q[k*2]=(x-tile.x0)/tile.w;Q[k*2+1]=(z-tile.z0)/tile.h;D[k*2]=mx+lx;D[k*2+1]=mz+lz;if(y<lo)lo=y;if(y>hi)hi=y}
  const sk=w*.025+1;EDGE.forEach((e,q)=>{const k=n*n+q;R[k]=R[e];P[k*3]=P[e*3];P[k*3+1]=P[e*3+1]-sk;P[k*3+2]=P[e*3+2];Q[k*2]=Q[e*2];Q[k*2+1]=Q[e*2+1];D[k*2]=D[e*2];D[k*2+1]=D[e*2+1]})
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('duv',new T.BufferAttribute(Q,2));g.setAttribute('dp',new T.BufferAttribute(D,2));g.setAttribute('hr',new T.BufferAttribute(R,1));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(m*3).fill(0).map((_,i)=>i%3==1?1:0),3));g.setIndex(IDX)
  g.boundingSphere=new T.Sphere(new T.Vector3(w/2,(lo+hi)/2,h/2),Math.hypot(w/2,h/2,(hi-lo)/2+sk))
  const mesh=new T.Mesh(g,tile.mat);mesh.receiveShadow=l>=7;mesh.matrixAutoUpdate=false;return {mesh,x0,z0,tile,l,f:0}}
 best(l,i,j){const s=1<<l,x=X0+(i+.5)*CW/s,z=Z0+(j+.5)*CH/s;return this.tile(x,z,l>=2?2:l>=0?1:0)}
 get(l,i,j,force){const k=l+'/'+i+'/'+j;let c=this.chunks.get(k);const t=this.best(l,i,j);const old=c&&(c.tile!==t||(l>=6&&c.ver!==this.ver));
  if(!c||old){if(this.budget>0||force){this.budget--;const n=this.build(l,i,j,t);n.ver=this.ver;if(c)this.drop(k);this.chunks.set(k,n);this.scene.add(n.mesh);c=n}else if(!c)return null}c.seen=this.frame;return c}
 update(x,y,z,force){this.frame++;this.budget=force?400:y>800?3:4;const MAXL=9,S=this.detail,vis=[]
  const visit=(l,i,j)=>{const s=1<<l,w=CW/s,h=CH/s,x0=X0+i*w,z0=Z0+j*h;const dx=Math.max(x0-x,0,x-x0-w),dz=Math.max(z0-z,0,z-z0-h),d=Math.hypot(dx,dz,y*.8);if(!l&&d>150000)return
   if(l<MAXL&&d<w*1.15*S){const ks=[[0,0],[1,0],[0,1],[1,1]].map(([a,b])=>this.get(l+1,i*2+a,j*2+b,force));if(ks.every(Boolean)){for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])visit(l+1,i*2+a,j*2+b);return}}
   const c=this.get(l,i,j,force||!l);if(c)vis.push(c)}
  for(let j=0;j<NJ;j++)for(let i=0;i<NI;i++)visit(0,i,j)
  for(const c of this.chunks.values())c.mesh.visible=false
  for(const c of vis){c.mesh.visible=true;c.mesh.matrix.makeTranslation(c.x0-origin.x,0,c.z0-origin.z);c.mesh.matrixWorld.copy(c.mesh.matrix);c.mesh.matrixWorldNeedsUpdate=false}
  if(this.frame%60==0)for(const[k,c]of this.chunks)if(this.frame-c.seen>400)this.drop(k)}
}

// 반복 가능한 물결/잡음 텍스처 (rg: 기울기, b: 높이)
export function noiseTex(n=256){const H=new Float32Array(n*n);const P=(f,s)=>{const g=[];for(let i=0;i<f*f;i++)g.push(hash(i*7+s,s*13+i));return(x,y)=>{x*=f/n;y*=f/n;const i=x|0,j=y|0,a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),q=(p,r)=>g[(r%f)*f+p%f];return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v}}
 const O=[[5,.5],[11,.27],[23,.14],[47,.07],[97,.03]].map(([f,a],i)=>[P(f,i+3),a]);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0;for(const[f,a]of O)s+=f(x,y)*a;H[y*n+x]=s}
 const D=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=H[y*n+x],gx=H[y*n+(x+1)%n]-a,gy=H[(y+1)%n*n+x]-a,o=(y*n+x)*4;D[o]=Math.max(0,Math.min(255,127.5+gx*1800));D[o+1]=Math.max(0,Math.min(255,127.5+gy*1800));D[o+2]=Math.max(0,Math.min(255,(a-.2)/.6*255));D[o+3]=255}
 const t=new T.DataTexture(D,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}

// 하늘
export function makeSky(){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:{...U,uNight:{value:0},uCloud:{value:.5},uGloom:{value:0}},
 vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`uniform sampler2D uWn;uniform vec3 uSun,uSunC,uZen,uHor;uniform float uTime,uNight,uCloud,uUnder,uGloom,uCm,uCk;uniform sampler2D uCa,uCb;varying vec3 d;
 float f(vec2 p){return texture2D(uWn,p).z*.5+texture2D(uWn,p*2.1+.3).z*.27+texture2D(uWn,p*4.7+.7).z*.15+texture2D(uWn,p*11.).z*.08;}
 float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(uHor,uZen,1.-exp(-y*3.6));float s=max(dot(v,uSun),0.);
 c+=uSunC*(pow(s,8.)*.05+pow(s,64.)*.10+smoothstep(.99985,.99996,s)*30.)*step(-.03,uSun.y+.03);
 if(uNight>.01){vec3 q=floor(v*210.);float st=step(.9975,h3(q))*smoothstep(.5,.0,length(fract(v*210.)-.5));c+=st*uNight*.9*smoothstep(0.,.3,y);}
 if(uCk>.5){if(v.y>0.){vec2 q=vec2(atan(v.x,v.z)/6.28318+.5,pow(asin(min(v.y,1.))/1.5708,.4545));vec2 e=.75/vec2(textureSize(uCa,0));vec4 k=vec4(0.);for(int i=0;i<4;i++){vec2 o=q+e*vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.);k+=mix(textureLod(uCa,o,0.),textureLod(uCb,o,0.),uCm)*.25;}if(k.a>.002){float af=k.b;vec3 cl=uSunC*k.r*1.75+mix(uHor,uZen,.35)*k.g*mix(.82,.5,uGloom);cl=mix(c*k.a,cl,af);c=c*(1.-k.a)+cl;}}}
 else if(v.y>.015){vec2 p=v.xz/(v.y+.09)*.075+vec2(uTime*.00035,0.);float n=f(p),n2=f(p+uSun.xz*.012);float a=smoothstep(.50,.72,n+(uCloud-.5)*.3);float lit=clamp(.62+(n-n2)*4.5,.25,1.2);
  vec3 cl=mix(uHor*.75,uSunC*.30+uHor*.5,lit);cl=mix(cl,uHor*(.42+.5*lit),uGloom);c=mix(c,cl,a*.9*smoothstep(.015,.16,v.y));}
 c=mix(c,uHor*(.8+.25*y),uGloom*.5*smoothstep(.0,-.05,-v.y));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});const s=new T.Mesh(new T.IcosahedronGeometry(1,4),m);s.frustumCulled=false;s.renderOrder=-10;return s}
