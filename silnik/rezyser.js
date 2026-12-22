// Reżyserka: gotowe klocki do scen. Światło i niebo, kamera, śnieg, las, jeźdźcy, łucznik, warsztat.
import {T,V,W,H,Q,R,log,cl,mix,sm,eo,vmix,szum,scena,kam,sztuka,model,Czlowiek,Kon,snieg,padaSnieg,klebki,grudki,plotno} from './silnik.js';
import {bal} from './kloda.js';import * as C from './cialo.js';import {rura} from './cialo.js';import * as L from './lukw.js';import * as P from './pozy.js';import * as Z from './twarz.js';import * as LU from './ludzie.js';import {wyrzut} from './krew.js';import {swierk,NIEBO,okruchy,osniez,wzgorza} from './natura.js';
const rad=T.MathUtils.degToRad, TAU=Math.PI*2;
// odbicie przy lądowaniu: 0 w górze, 1 na miejscu
const spad=(t,d=.32)=>{if(t<=0)return 0;if(t<d)return (t/d)**2;const a=t-d;return 1-Math.abs(Math.sin(a*16))*Math.exp(-a*11)*.09};
const drga=(c,t,s)=>{c.position.x+=(szum(t*9,1.5)-.5)*s;c.position.y+=(szum(t*9,7.5)-.5)*s};

// ---- tworzywa
const kora=plotno(512,512,(x,w,h)=>{x.fillStyle='#8a6138';x.fillRect(0,0,w,h);const r=R(5);for(let i=0;i<900;i++){const y=r()*h,l=40+r()*260,a=r()*w;x.strokeStyle=`rgba(${r()<.5?'52,32,16':'190,145,92'},${.1+r()*.28})`;x.lineWidth=.6+r()*2.6;x.beginPath();x.moveTo(a,y);x.bezierCurveTo(a+l/3,y+r()*6-3,a+l*.6,y+r()*6-3,a+l,y);x.stroke()}for(let i=0;i<9;i++){const a=r()*w,y=r()*h;x.fillStyle='rgba(60,36,18,.75)';x.beginPath();x.ellipse(a,y,11,6,0,0,7);x.fill()}});
const sloje=plotno(256,256,(x,w)=>{x.fillStyle='#d6a869';x.fillRect(0,0,w,w);for(let i=26;i>0;i--){x.strokeStyle=`rgba(126,78,36,${.25+(i%3)*.17})`;x.lineWidth=2.2;x.beginPath();for(let a=0;a<=64;a++){const f=a/64*TAU,q=i*4.7+Math.sin(f*3+i*.3)*2;x.lineTo(128+Math.cos(f)*q,128+Math.sin(f)*q)}x.stroke()}x.strokeStyle='#5b3a1e';x.lineWidth=12;x.beginPath();x.arc(128,128,123,0,7);x.stroke()});
const ziemiaT=plotno(1024,1024,(x,w,h)=>{const r=R(11);const p=['#5b3d25','#6a472b','#4d3320','#73502f','#583a23','#664629'];for(let i=0;i<6;i++){x.fillStyle=p[i];x.beginPath();x.moveTo(0,h*i/6);for(let a=0;a<=32;a++)x.lineTo(w*a/32,h*i/6+Math.sin(a*.7+i*2)*13);x.lineTo(w,h);x.lineTo(0,h);x.fill()}for(let i=0;i<9000;i++){const s=1+r()*4;x.fillStyle=`rgba(${r()<.5?'30,18,10':'150,112,76'},${.12+r()*.4})`;x.fillRect(r()*w,r()*h,s,s)}for(let i=0;i<130;i++){x.fillStyle=['#8d8478','#a1978a','#776c60'][i%3];x.beginPath();x.ellipse(r()*w,r()*h,5+r()*19,4+r()*12,r()*3,0,7);x.fill()}});
const std=o=>new T.MeshStandardMaterial({roughness:.82,...o}), MK=std({map:kora,color:0x9c9088,bumpMap:kora,bumpScale:2}),MS=std({map:sloje}),MZ=std({color:0x77654f,map:ziemiaT,bumpMap:ziemiaT,bumpScale:3,roughness:1});
const MO=std({map:kora,color:0xd8c8b4});
const cien=m=>{m.castShadow=m.receiveShadow=true;return m};

Math.random=R(99); // powtarzalność

// ---- jeźdźcy
const TA=['tatar'],MA=[0x5a3218,0x2e1d12,0x74482a,0x8a6f50,0x241d1a,0x633719];
const BR=[{dl:.008,kol:0x3a281c,boki:0,sze:.5},{dl:.014,kol:0x33241a,sze:.7},{dl:.01,kol:0x33241a,broda:0,boki:0},{dl:.010,kol:0x2c2019,boki:.35,sze:.7}];
// konie: maść, grzywa, tusza, wielkość, znaki [łysina, skarpetki, łaciatość], sierść
const KO=[[0x5a3218,0x1a120d,.10,1,[.9,.0,0]],[0x8a7658,0x2a2018,.24,.95,[0,0,0]],[0x2a211c,0x120e0c,.02,1.04,[.8,1,0]],[0x7c4d2b,0xa88a5c,.16,.98,[1,1,0]],[0x9a948a,0x4e4a46,.12,1.02,[0,0,0]],[0x5e3b22,0x2a1a12,.30,.94,[.6,.7,1]],[0xa08050,0x2c2118,.06,1,[0,0,0]]];
async function jezdziec(s,i,bron=i%5==3?'tarcza':'luk',typ){const kk=KO[(i*3)%7],k=await Kon.nowy(kk[0],{grzywa:kk[1],g:kk[2],sk:kk[3],zn:kk[4],futro:i<4?{dl:.018+.006*(i%3),broda:[.7,1.2,1][i%3]}:null}),c=P.uzbroj(await Czlowiek.nowy(typ||TA[i%TA.length],['kolczan']),bron);if(i%3)LU.tusza(c,[0,.32,-.1][i%3]);if(i<8){Z.zarost(c,{...BR[i%BR.length]});Z.wlosy(c,0x20160f)}const g=new T.Group;g.add(k.o);s.add(g);LU.ogon(k,i<5?420:160);P.wsiadz(c,k);
 return{g,k,c,f:i*.37,ust(t,an='Gallop',u=0,tempo=1){k.graj(an,t*tempo+this.f);g.rotation.z=.017*Math.sin((t*tempo+this.f)/.583*TAU-1);P.siedz(c);if(bron=='tarcza')P.jezdzTarcza(c,t,u);else{const p=t*.55+(this.lf??i*.31),q=p%1,d=p>=1?(this.trzyma?.7:.14):-.08;P.jezdzLuk(c,t,sm(q,d,d+.36)*(1-sm(q,.9,.915)),16-(i%3)*14,Math.max(sm(q,.9,.94),p>=1?1-(this.trzyma?sm(q,.4,.6):sm(q,.02,.13)):0))}return this}}}
const spodKopyt=(jj,ile,poz,v)=>{const r=R(21),l=[],g=[];jj.forEach((j,i)=>{for(let n=0;n<ile;n++){const t=n*.09+r()*.06-.4,[x,z]=poz(i,t);l.push([t,x+r()*.7-.35,.12,z+r()*1.2-.6,r()*1.6-.8,1.1+r()*1.6,v*.35+r(),.35+r()*.45,.6+r()*.5]);for(let q=0;q<2;q++)g.push([t,x+r()*.6-.3,.1,z,r()*3-1.5,2.4+r()*2.6,v*.5+r()*2,.01+r()*.018,1])}});return[l,g]};
const MSN=std({color:0xf6f9ff});

// ---- ogień: jęzory z szumu, zawsze przodem do kamery
const ogM=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:{value:0},o:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);vec2 s=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));p.xy+=position.xy*s;gl_Position=projectionMatrix*p;}',
 fragmentShader:`varying vec2 u;uniform float t,o;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 p=vec2(u.x*3.+o,u.y*2.6-t*2.3+o);float q=n(p)*.55+n(p*2.1)*.3+n(p*4.3)*.15;float x=abs(u.x-.5)*2.;float w2=n(p*1.3+9.)-.5;x=abs(u.x-.5+w2*.35*u.y)*2.;float a=smoothstep(.0,.5,q*1.45-u.y*.9-x*x*1.05+.02)*smoothstep(0.,.42,u.y+q*.22-.08)*smoothstep(1.,.7,x)*smoothstep(1.,.75,u.y);vec3 c=mix(vec3(1.1,.10,.01),vec3(1.7,.40,.035),smoothstep(.15,.8,a*(1.2-u.y)));gl_FragColor=vec4(c*a*.8,a);}`});
function ogien(s,p,sz,wy,o){const m=new T.Mesh(new T.PlaneGeometry(1,1).translate(0,.5,0),ogM());m.position.copy(p);m.scale.set(sz,wy,1);m.material.uniforms.o.value=o;m.frustumCulled=false;s.add(m);return t=>{m.material.uniforms.t.value=t}}

// ---- wał w przekroju. Bale wzdłuż x, przekrój od strony +x, wróg od strony -z
const LX=5.4,DZ=1.35,RB=.16,WAR=8;
function wal(s){const b=[],r=R(8),rn=R(77),nier=(o,m)=>{const q=1+(rn()-.45)*m;o.scale.set(q,1,q)};for(let w=0;w<WAR;w++){for(const z of[-DZ,DZ]){const o=bal(LX,RB);o.rotation.z=Math.PI/2;o.position.set((rn()-.5)*.16,RB+w*RB*1.86,z);o.rotation.y=(rn()-.5)*.012;nier(o,.16);b.push({o,y:o.position.y,w:w*3+(z>0?1:0)});s.add(o)}
  for(const x of[-2.3,-.5,1.3]){const o=bal(DZ*2+.7,RB*.95);o.rotation.x=Math.PI/2;o.position.set(x+(rn()-.5)*.05,RB*1.9+w*RB*1.86,(rn()-.5)*.12);nier(o,.16);if(w<WAR-1){b.push({o,y:o.position.y,w:w*3+2});s.add(o)}}}
 const hh=WAR*RB*1.86,gz=new T.BoxGeometry(LX-.12,1,DZ*2-.3,1,1,1),zm=cien(new T.Mesh(gz,MZ));s.add(zm);
 const cap=cien(new T.Mesh(new T.SphereGeometry(1,48,24,0,TAU,0,Math.PI/2),MZ));cap.scale.set((LX-.12)/2,.22,(DZ*2-.3)/2);s.add(cap);
 const pal=[];for(let i=0;i<17;i++){const h=.98+r()*.14+rn()*.2,o=bal(h,.145,.2+rn()*.16);nier(o,.24);o.rotation.x=(rn()-.5)*.05;o.rotation.z=(rn()-.5)*.045;const y=hh+h/2-.12;o.position.set(-LX/2+.22+i*.31,y,-DZ+.02);o.rotation.y=r()*6;s.add(o);pal.push({o,y})}
 const pom=[];for(let i=0;i<5;i++){const o=cien(new T.Mesh(new T.BoxGeometry(LX-.1,.07,.34),MK));o.position.set(0,hh+.1,-.75+i*.37);s.add(o);pom.push({o,y:hh+.1})}
 return{b,zm,cap,pal,pom,hh,ziemia(k){const h=Math.max(.001,k*(hh-.02));zm.visible=k>.002;zm.scale.y=h;zm.position.y=h/2;cap.visible=k>.002&&k<.995;cap.position.y=h-.01;MZ.map.repeat.set(1,1)},
  caly(){this.ziemia(1)}}}
const TW={kusznik:{dl:.009,kol:0x6e4a2c},kusznik_b:{dl:.006,kol:0x7a5534,broda:.9},kusznik_c:{dl:.022,kol:0x6b625a},mieszczanin:{dl:.02,kol:0x2c1b10},mieszczanin_b:{dl:.012,kol:0x5a3a1c},mieszczanin_c:{dl:.026,kol:0x70675e}};
const czl=async(n,b=[],u=0)=>{const c=await Czlowiek.nowy(n,b);if(u)Z.usta(c,u);if(TW[n])Z.zarost(c,TW[n]);Z.wlosy(c,TW[n]?.kol||(n==='mieszczanka'?0x8a6238:0x20160f),n==='mieszczanka'?1:0);return c};
// para z ust: lista chwil i miejsc
const oddech=(s,l)=>klebki(s,l.flatMap(([t,p,k])=>[0,1,2,3,4].map(i=>[t+i*.05,p.x,p.y,p.z,k.x*(.5-i*.05),k.y*.4+.04,k.z*(.5-i*.05),.05+i*.012,.9])),{kol:0xffffff,kryc:.2,g:.05,ros:3.4});

// kamera z ręki: wolne, gładkie pływanie pozycji i celu
const DRG=await(await fetch('modele/drgania.json')).json();
// zostaje samo wolne pływanie (sigma 0,6 s): szybkie drgania ręki męczyły oko
for(const r in DRG)DRG[r]=DRG[r].map(a=>{const n=a.length;return a.map((_,i)=>{let s=0,S=0;for(let j=-42;j<=42;j++){const g=Math.exp(-j*j/392);s+=g*a[((i+j)%n+n)%n];S+=g}return s/S})});
// drgania nagrane prawdziwą kamerą (Camera Shakify, CC0): s = wychylenie w metrach, o = siła obrotu, r = rodzaj
const reka=(c,t,s,r='reka',o=.7)=>{const D=DRG[r],v=D.map(a=>{const n=a.length,x=(((t+.7)*24)%n+n)%n,i=Math.floor(x);return mix(a[i],a[(i+1)%n],x-i)}),d=c.userData.cel.clone().sub(c.position),L=d.length(),pr=d.clone().cross(V(0,1,0)).normalize();c.position.addScaledVector(pr,v[0]*s);c.position.y+=v[1]*s*.7;c.userData.cel.addScaledVector(pr,v[0]*s-v[4]*L*o);c.userData.cel.y+=v[1]*s*.7+v[3]*L*o;c.userData.przech=v[5]*o};
// lot drona: klucze [t, x,y,z, cel x,y,z, fov], gładka krzywa bez zatrzymań, przechył w zakrętach z przyspieszenia bocznego; o = punkt, z którym kamera leci
const krz=(K,t)=>{const n=K.length-1,m=(j,i)=>{const a=Math.max(0,j-1),b=Math.min(n,j+1);return(K[b][i]-K[a][i])/(K[b][0]-K[a][0])};let j=0;while(j<n-1&&t>K[j+1][0])j++;const A=K[j],B=K[j+1],d=B[0]-A[0],w=[];for(let i=1;i<A.length;i++){if(t<K[0][0])w.push(K[0][i]+m(0,i)*(t-K[0][0]));else if(t>K[n][0])w.push(K[n][i]+m(n,i)*(t-K[n][0]));else{const s=(t-A[0])/d,q=s*s,r=q*s;w.push((2*r-3*q+1)*A[i]+(r-2*q+s)*d*m(j,i)+(3*q-2*r)*B[i]+(r-q)*d*m(j+1,i))}}return w};
// ten sam tor uśredniony w czasie (sigma 0,1 s): bez kantów na kluczach
const krg=(K,t)=>{const w=[];let S=0;for(let j=-4;j<=4;j++){const g=Math.exp(-j*j/8);S+=g;krz(K,t+j*.05).forEach((v,i)=>w[i]=(w[i]||0)+v*g)}return w.map(v=>v/S)};
// wysokość śniegu z snieg(roz,gest,fala): ta sama siatka, ta sama interpolacja
const grunt=(roz,gest,fala)=>{const k=roz/gest,w=(i,j)=>{const x=i*k-roz/2,z=j*k-roz/2;return(szum(x*.12+50,z*.12+50)-.5)*fala+(szum(x*.5+9,z*.5+9)-.5)*fala*.25};return(x,z)=>{const a=(x+roz/2)/k,b=(z+roz/2)/k,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j;return u+v<=1?w(i,j)+(w(i+1,j)-w(i,j))*u+(w(i,j+1)-w(i,j))*v:w(i+1,j+1)+(w(i,j+1)-w(i+1,j+1))*(1-u)+(w(i+1,j)-w(i+1,j+1))*(1-v)}};
// ślady stóp: lista [kiedy, x,y,z, obrót, skala]; dołek z wałkiem wypchniętego śniegu
const slady=(s,L)=>{const g=new T.LatheGeometry([[0,.004],[.62,.004],[.80,.022],[.98,.030],[1.18,.018],[1.42,-.004]].map(([x,y])=>new T.Vector2(x,y)),18),n=g.attributes.position,k=[];for(let i=0;i<n.count;i++){const q=Math.hypot(n.getX(i),n.getZ(i)),d=q<.7?.26:q<.9?.55:1;k.push(d*.88,d*.96,1-(1-d)*.62)}g.setAttribute('color',new T.Float32BufferAttribute(k,3));const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0xe6edf8,roughness:.9,vertexColors:true}),L.length);m.receiveShadow=true;m.frustumCulled=false;s.add(m);const M=new T.Matrix4,q=new T.Quaternion,E=new T.Euler;return t=>{L.forEach(([a,x,y,z,o,w],i)=>{const e=t>=a?w:1e-4;M.compose(V(x,y,z),q.setFromEuler(E.set(0,o,0)),V(.070*e,e,.165*e));m.setMatrixAt(i,M)});m.instanceMatrix.needsUpdate=true}};
const lec=(c,t,K,s=.02,o=V(0,0,0),r='reka',sr=.5,bank=1)=>{const w=krg(K,t),h=.28,a=krg(K,t-h),b=krg(K,t+h);c.position.set(w[0],w[1],w[2]).add(o);c.userData.cel.set(w[3],w[4],w[5]).add(o);c.fov=w[6];c.updateProjectionMatrix();reka(c,t,s,r,sr);const pr=V(0,1,0).cross(c.position.clone().sub(c.userData.cel)).normalize(),od=Math.hypot(w[0]-w[3],w[1]-w[4],w[2]-w[5]);const bo=pr.x*(a[0]+b[0]-2*w[0])+pr.z*(a[2]+b[2]-2*w[2]),bv=pr.x*(b[0]-a[0])+pr.z*(b[2]-a[2]);c.userData.gora=V(0,1,0).addScaledVector(pr,bank*.24*Math.tanh((bo*4+bv*.8)/od)+c.userData.przech)};
const lag=x=>{x=cl(x);return x*x*x*(x*(x*6-15)+10)};

const las=async(s,L)=>L.forEach(([x,z,h],i)=>{const o=swierk(i,h);o.position.set(x,-.1,z);o.rotation.y=i*2.4;s.add(o)});
// ptaki krążące nad wieżami: dwa skrzydła, machnięcia i szybowanie
const ptaki=(s,n)=>{const r=R(61),g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([0,0,.16,0,0,-.2,.62,0,-.12, 0,0,.16,.34,0,.1,.62,0,-.12],3));g.computeVertexNormals();const M=new T.MeshStandardMaterial({color:0x17181d,roughness:1,side:T.DoubleSide}),l=[];for(let i=0;i<n;i++){const o=new T.Group,a=new T.Mesh(g,M),b=new T.Mesh(g,M),c=new T.Mesh(new T.ConeGeometry(.07,.55,6),M);b.scale.x=-1;c.rotation.x=Math.PI/2;o.add(a,b,c);o.scale.setScalar(1.3+r()*.5);s.add(o);l.push([o,a,b,5+r()*9,13+r()*9,r()*TAU,.5+r()*.25,r()*9])}return t=>l.forEach(([o,a,b,q,y,f,v,k])=>{const w=f+t*v;o.position.set(Math.cos(w)*q,y+Math.sin(t*.8+k)*.8,Math.sin(w)*q);o.rotation.set(0,-w,.35);const m=Math.sin(t*15+k)*.75*(.35+.65*Math.max(0,Math.sin(t*1.3+k)))+.12;a.rotation.z=m;b.rotation.z=-m})};
const spad2=(t,d)=>t<=0?0:t<d?(t/d)**2:1-Math.abs(Math.sin((t-d)*15))*Math.exp(-(t-d)*10)*.06;
// niebo z łuną przy słońcu i pasmami chmur + zgrane z nim słońce, cienie i mgła; działa na gotowej scenie
const swiatlo=(s,{sl,kolS=0xffb46a,silaS=5.2,cienie=0x8fb0f0,silaN=.8,hemi=.30,kontra=.5,kolK=0xffd9b0,zenit=0x2b5c9e,srodek=0x86b4d8,dol=0xffd3a0,luna=0xffa24a,chm=.5,mgla=null,kolM=0xe9d3c4,ex=null}={})=>{const u=s.userData,K=k=>({value:new T.Color(k)});u.dir=sl.clone().normalize();u.sun.color.set(kolS);u.sun.intensity=silaS;u.sky.color.set(cienie);u.silaN=silaN;if(ex)u.ex=ex;
 s.children.forEach(o=>{if(o.isHemisphereLight){o.intensity=hemi;o.color.set(cienie);o.groundColor.set(kolM)}else if(o.isDirectionalLight&&o!==u.sun&&o!==u.sky){o.intensity=kontra;o.color.set(kolK);o.position.set(-sl.x,Math.abs(sl.y)*.8+2,-sl.z)}});
 s.fog.color.set(kolM);if(mgla!==null)s.fog.density=mgla;const lu=u.dir.clone();lu.y=Math.min(lu.y,.10);lu.normalize();
 u.dom.material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{z:K(zenit),m:K(srodek),d:K(dol),l:K(luna),sl:{value:lu},ch:{value:chm}},vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 w;uniform vec3 z,m,d,l,sl;uniform float ch;float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
 void main(){vec3 v=normalize(w);float y=max(v.y,0.),c=max(dot(v,sl),0.),g=pow(c,5.);vec3 k=mix(mix(d,m,smoothstep(.0,.26,y)),z,smoothstep(.18,.75,y));k=mix(k,l,g*.55*exp(-y*3.2));k+=l*(pow(c,40.)*.55+pow(c,400.)*1.2);
 vec2 q=v.xz/(y+.16);float f=fb(vec2(q.x*.9+q.y*.35,q.y*2.3-q.x*.8)+3.);float a=smoothstep(.47,.78,f)*smoothstep(.02,.16,y)*(1.-smoothstep(.55,.95,y)*.6)*ch;vec3 kc=mix(mix(m,vec3(1.),.55),l*1.08,clamp(g*.85+.18*(1.-y*2.),0.,1.));gl_FragColor=vec4(mix(k,kc,a),1.);}`});return s};
const RANO={sl:V(-6,2.5,5.2),mgla:.0032,kolM:0xdcd3d6,silaN:1.0,hemi:.42,kontra:.8};

// ================= WARSZTAT: łuk z bliska =================
const lico=(m,wx,wy,wz)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(wx,wy,wz));
const warsztat=(o={})=>{const s=scena({slonce:V(-4,5.5,3.2),kolS:0xffd3a0,silaS:4.2,niebo:0xffe2c4,silaN:.75,mgla:.03,cien:1.5,miek:.07,ex:.86,kontra:1.5,studio:[0xffc98a,0x4a2413],tlo:['#a8683a','#d99a5c'],...o});
 const r=R(12);for(let i=-5;i<6;i++){const m=cien(new T.Mesh(new T.BoxGeometry(3.4,.07,.285),std({map:kora,color:new T.Color(.42+r()*.12,.33+r()*.08,.26+r()*.05),bumpMap:kora,bumpScale:3,roughness:.7})));m.geometry.attributes.uv.array.forEach((v,k,a)=>a[k]=k%2?v*.35+r()*.0+i*.13:v*1.6+i*.31);m.position.set((r()-.5)*.2,-.035-r()*.004,i*.29);s.add(m)}
 const swieca=new T.PointLight(0xff9a48,.9,3);swieca.position.set(.7,.5,-.7);s.add(swieca);const zim=new T.PointLight(0x8fc4ff,.55,3);zim.position.set(-.8,.55,-.8);s.add(zim);return s};
// wióry i okruchy na stole
const wiory=(s,n,rx,rz,nr=3)=>{const r=R(nr),g=new T.CylinderGeometry(.010,.013,.012,20,1,true,0,4.6),m=new T.InstancedMesh(g,std({color:0xcf9c62,roughness:.75,side:T.DoubleSide}),n),M=new T.Matrix4,E=new T.Euler,q=new T.Quaternion;for(let i=0;i<n;i++){const k=.5+r()*1.1;M.compose(V((r()-.5)*rx,.004+.006*k,(r()-.5)*rz),q.setFromEuler(E.set(1.57+r()*.5-.25,r()*6,r()*.5)),V(k,k*(.6+r()),k));m.setMatrixAt(i,M)}m.castShadow=m.receiveShadow=true;s.add(m)};
// prawdziwy róg: zwężająca się, karbowana rura
const rogZw=()=>{const p=[];for(let i=0;i<=16;i++){const u=i/16,a=u*2.3;p.push(V(Math.sin(a)*.26-.1,.0,(1-Math.cos(a))*.22-.14))}const f=u=>(.052*(1-u)**.8+.004)*(1+.05*Math.sin(u*95)*(1-u));const m=rura(p,f,u=>f(u)*.82,new T.MeshPhysicalMaterial({color:0xffffff,map:L.MR().map,roughness:.3,clearcoat:.6,clearcoatRoughness:.25,side:T.DoubleSide}),150,30,V(0,1,0));m.castShadow=true;return m};
const kowadlo=()=>{const h=new T.Shape;h.moveTo(-.16,0);h.lineTo(.16,0);h.lineTo(.15,.035);h.quadraticCurveTo(.06,.05,.062,.10);h.quadraticCurveTo(.07,.135,.14,.15);h.quadraticCurveTo(.24,.165,.30,.205);h.quadraticCurveTo(.22,.215,.14,.215);h.lineTo(-.17,.215);h.lineTo(-.17,.165);h.quadraticCurveTo(-.07,.15,-.062,.10);h.quadraticCurveTo(-.06,.05,-.15,.035);h.lineTo(-.16,0);const g=new T.ExtrudeGeometry(h,{depth:.085,bevelEnabled:true,bevelThickness:.012,bevelSize:.010,bevelSegments:4,curveSegments:20});g.translate(0,.01,-.0425);const b=plotno(512,512,(x,w)=>{const d=x.createImageData(w,w);for(let i=0;i<w*w;i++){const a=i%w/w*24,c=Math.floor(i/w)/w*24,v=(szum(a,c)*.5+szum(a*3+9,c*3)*.35+szum(a*9,c*9+4)*.15)*255;d.data.set([v,v,v,255],i*4)}x.putImageData(d,0,0)});b.repeat.set(3,3);return cien(new T.Mesh(g,new T.MeshPhysicalMaterial({color:0x5d646e,metalness:.7,roughness:.42,bumpMap:b,bumpScale:1.6})))};
const WX=V(1,0,0),WY=V(0,1,0),WZ=V(0,0,1),mi=v=>v.clone().negate();
const poranek=(o={},l={})=>swiatlo(scena({...NIEBO,kolS:0xffd2a0,cien:8,slonce:V(-6,2.8,5),...o}),{sl:o.slonce||V(-6,2.8,5.2),mgla:.0030,kolM:0xdcd3d6,silaN:1.0,hemi:.42,kontra:.9,...l});
const obrY=(v,a)=>v.applyAxisAngle(WY,rad(a));
// strzał z łuku w dowolną stronę: kat = kierunek celu w stopniach, pion = uniesienie, S = o ile skręcony jest tułów; nogi i miednicę ustawia wołający
const strzelaj=(o,t,{k=1,w=0,kat=0,pion=5,S=kat-78,gl=kat,pg=0,drz=1})=>{const c=o.c,n=Math.max(k,w);for(const[b,q]of[['spine_01',.3],['spine_02',.36],['spine_03',.34]])c.skret(b,-pion*.10,S*q*mix(.35,1,n),0);c.na('neck_01',3-pion*.25,mix(S,gl,.55)).na('head',2-pion*.55-pg,gl,-6);
 const g=c.pc('head'),d=V(0,Math.sin(rad(pion)),Math.cos(rad(pion)));obrY(d,kat);const D=mix(.45,.60,sm(n,0,.9)),of=obrY(V(-.15,-.155,.10),kat),dr=drz&&k>.95?Math.sin(t*41)*.0012:0,b=P.broL(o,g.x+of.x+d.x*D,g.y+of.y+d.y*D+dr,g.z+of.z+d.z*D,-pion,kat,3),s=b.userData.naciag(k*.98);
 c.chwyt('l',b.position.clone(),P.kier(b,0,1,0),P.kier(b,-1,0,.45),obrY(V(.75,-1,0),kat),1.2,.026);c.palce('l',1.2,null,1.2);
 const rz=P.loc(b,0,0,mix(s.z,-.60,w)-.012).add(P.kier(b,-.16,.02,-.20).multiplyScalar(w));c.chwyt('r',rz,P.kier(b,-.35,1,.05),P.kier(b,1,.3,.05),P.kier(b,-.45-.3*w,.30,-1),.8,.012);c.palce('r',mix(1.05,.35,w),null,1.2);return o};
// stoi bokiem do celu
const stojBokiem=(o,t,kat=0)=>{const c=o.c;c.stoj(t,.2,.05).skret('pelvis',0,kat-46,0);const s=(x,z)=>obrY(V(x,0,z),kat);const l=s(.03,.25),r=s(-.05,-.25);c.noga('l',l.x,0,l.z,kat-28,s(-.35,.6).setY(.1)).noga('r',r.x,0,r.z,kat-88,s(-.9,.25).setY(.1));return o};
const lucznik=async(s,n='tatar',luk=L.lukWarstwy(),z=1)=>{const o=await Czlowiek.nowy(n,['kolczan']);o.b=luk;o.o.add(luk);if(z){Z.zarost(o,{dl:.010,kol:0x2c2019,sze:.7});Z.wlosy(o,0x20160f,0,.022)}s.add(o.o);return o};
const tlo=async(s,{r0=60,h=24,z0=-46}={})=>{const r=R(23);await las(s,[...Array(30)].map((_,i)=>{const a=i/30*TAU,q=34+r()*18;return[Math.cos(a)*q,Math.sin(a)*q,8+r()*5]}));wzgorza(s,{r0,r1:300,h,n:900})};
const wsw=(o,p,d)=>{o.position.copy(p);o.lookAt(p.clone().add(d))};
const smuga=(s,kol=0xffffff)=>{const g=new T.CylinderGeometry(.004,.0005,1,8,1,true).translate(0,-.5,0).rotateX(Math.PI/2),m=new T.Mesh(g,new T.MeshBasicMaterial({color:kol,transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false}));s.add(m);return m};
export * from './silnik.js';export {bal,rura,C,L,P,Z,LU,wyrzut,swierk,NIEBO,okruchy,osniez,wzgorza};
export {rad,spad,drga,kora,sloje,ziemiaT,std,MO,cien,TA,BR,KO,jezdziec,spodKopyt,MSN,ogM,ogien,wal,TW,czl,oddech,DRG,reka,krz,krg,grunt,slady,lec,lag,las,ptaki,spad2,swiatlo,RANO,lico,warsztat,wiory,rogZw,kowadlo,WX,poranek,obrY,strzelaj,stojBokiem,lucznik,tlo,wsw,smuga,TAU,MS,MZ,WY,WZ,mi,MA,LX};
