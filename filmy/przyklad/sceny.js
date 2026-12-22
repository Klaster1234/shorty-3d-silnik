// Przykładowy film: trzy ujęcia. Każde to funkcja, która buduje scenę i oddaje {s, c, ruch(t), gest?(t)}.
import {rad,std,cien,jezdziec,spodKopyt,MSN,reka,lec,lag,las,lico,warsztat,wiory,rogZw,kowadlo,WX,poranek,strzelaj,stojBokiem,lucznik,tlo,wsw,TAU,WY,WZ,mi,T,V,R,cl,mix,sm,eo,vmix,kam,snieg,padaSnieg,klebki,grudki,C,L,P,Z,okruchy,wzgorza} from '../../silnik/rezyser.js';
export const U={};
// 1. grot przed obiektywem, łucznik puszcza cięciwę i kamera leci ze strzałą
U.strzal=async()=>{const s=poranek({cien:5,slonce:V(-5,3.4,6)}),c=kam(34);s.add(snieg(240,260,.3));okruchy(s,900,10);await tlo(s);const o=await lucznik(s,'tatar',C.luk());const st=C.strzalaBliska();s.add(st);const r=R(3);
 {const q=R(61);await las(s,[...Array(46)].map(()=>{const a=q()*TAU,l=16+q()*26;return[Math.cos(a)*l,Math.sin(a)*l+6,6+q()*6]}))}
 const sn=padaSnieg(s,420,V(9,8,9)),PI=27,T0=.98,d=V(0,Math.sin(rad(PI)),Math.cos(rad(PI)));let p0=null;
 return{s,c,gest:t=>Math.abs(t-T0)<.14,ruch(t){const a=t-T0,k=a<0?mix(.80,1,lag((t+.1)/.8)):Math.max(0,1-a/.035)*(a<.035?1:0)+(a>.035?.10*Math.exp(-(a-.035)*9)*Math.abs(Math.sin((a-.035)*60)):0),w=sm(a,0,.10);stojBokiem(o,t);strzelaj(o,t,{k,w,pion:PI});
  o.b.userData.naciag(k);o.o.updateMatrixWorld(true);o.b.children.forEach(m=>{if(m.isGroup)m.visible=false}); // własna strzała z pięknym grotem
  if(!p0){const q=o.o.localToWorld(P.loc(o.b,-.012,.012,-.62*.98));p0=q}
  // droga strzały: chwila zwolnienia tuż po strzale, potem pełny pęd
  const S=a<0?mix(.10,0,lag((t+.1)/.8)):2.2*a+26*Math.max(0,a-.16)**2,gr=p0.clone().addScaledVector(d,S+.985);gr.y-=.10*Math.max(0,a-.2)**2;wsw(st,gr,d);if(a>0)st.rotateZ(a*9);const SF=x=>x<0?mix(.10,0,lag((x+T0+.1)/.8)):2.2*x+26*Math.max(0,x-.16)**2;let sr=0;for(let i=-6;i<=6;i++)sr+=SF(a+i*.018)/13;const gk=gr.clone().addScaledVector(d,sr-S);sn(t,gr.clone().addScaledVector(d,-1));
  // widz leci przed grotem, a łucznik maleje; po drodze kamera obchodzi strzałę z boku
  const e=lag(a/1.5),az=mix(.20,1.02,e)+.10*(1-lag((t+.2)/1.1)),el=mix(-.10,-.62,lag((a-.15)/1.5)),q=mix(mix(.64,.50,cl(t/1.25)),1.30,lag(a/1.2)),B=V(1,0,0),N=V(0,d.z,-d.y),kc=d.clone().multiplyScalar(Math.cos(az)*Math.cos(el)).addScaledVector(B,-Math.sin(az)*Math.cos(el)).addScaledVector(N,Math.sin(el));
  c.position.copy(gk).addScaledVector(kc,q);c.userData.cel.copy(gk).addScaledVector(d,mix(-.30,-.40,e)).add(V(mix(.02,0,e),mix(.03,.0,e),0));c.fov=mix(38,46,e);c.updateProjectionMatrix();c.userData.gora=V(Math.sin(.10*Math.sin(t*1.1)),1,0);
  const tw=o.o.localToWorld(o.c.pc('head').clone()).add(V(0,.05,.08));c.userData.ostr=vmix(gr.clone().addScaledVector(d,-.05),tw,sm(t,.30,.75)*(1-sm(a,-.04,.10)));c.userData.przesl=mix(.012,.007,sm(a,0,.3));c.userData.cienCel=V(0,1,a>0?Math.min(4,S*.3):0)}}};


// 2. warsztat z bliska: róg wskakuje na łuk, spada kowadło, a łuk je odrzuca
U.kowadlo=async()=>{const s=warsztat(),c=kam(34);wiory(s,60,1.6,1.1);const g=new T.Group,b=L.lukWarstwy({cieciwa:0,strz:0,chwyt:0}),cz=b.userData.czesci,st=b.userData.st;cz.sci.visible=false;g.add(b);g.quaternion.copy(lico(0,mi(WZ),WX,mi(WY)));s.add(g);const ro=rogZw(),pi=new T.Group;pi.add(ro);s.add(pi);const ko=kowadlo();ko.scale.setScalar(.72);s.add(ko);
 const r=R(5),wi=[...Array(70)].map(()=>[.62+r()*.06,(r()-.5)*.5,.30+r()*.05,(r()-.5)*.06,(r()-.5)*2.4,.6+r()*1.8,(r()-.5)*2,.004+r()*.006,1.2]),fw=grudki(s,wi,std({color:0x5a3a20,roughness:.4}),-6,new T.TorusGeometry(1,.3,4,10,3.6)),T1=1.62,ku=[...Array(26)].map((_,i)=>[T1+r()*.02,(r()-.5)*1.0,.02,(r()-.5)*.2,(r()-.5)*1.4,.2+r()*.5,(r()-.5)*1.4,.05+r()*.07,.7+r()*.3]),kk=klebki(s,ku,{kol:0xe8c79c,kryc:.35,g:-.2,ros:2.2});
 return{s,c,gest:t=>Math.abs(t-T1)<.05,ruch(t){fw(t);kk(t);
  // naciąg: sprężyna pod kowadłem, potem gasnące drgania
  const a=t-T1,DO=.17;let k=-.62;if(a>0&&a<DO)k+=.92*Math.sin(a/DO*Math.PI);else if(a>=DO)k+=-.42*Math.exp(-(a-DO)*5)*Math.sin((a-DO)*34);
  const lad=u=>sm(t,.66+.26*Math.abs(2*u-1),.90+.26*Math.abs(2*u-1));cz.rog.visible=t>.62;st.gR=null;
  const F=L.ramka(k);cz.dre.licz(F,0);cz.rog.licz(F,L.OD.rog,0,1,u=>.0,(u,q)=>{const e=1-lad(u),w=Math.abs(2*u-1);return q.n.clone().multiplyScalar(-(.15+.10*w*w)*e+.012*Math.sin(Math.PI*cl((t-.90-.26*w)/.12)))});
  let y=-9;for(const f of F)y=Math.max(y,f.p.z);g.position.y=y+.014;
  const e=eo(t,-.15,.60);pi.visible=t<.66;pi.position.set(mix(.55,0,e),mix(.62,.33,e),mix(.55,0,e));pi.rotation.set(t*7,t*9,1.2-t*5);pi.scale.setScalar(1-.55*sm(t,.54,.66));
  const top=g.position.y+.012+.0;if(a<0){ko.position.set(.0,top+4.9*a*a+.0+Math.max(0,-a)*.9,0);ko.rotation.set(0,.5,.10*Math.min(1,-a*3))}else if(a<DO){ko.position.y=top;ko.rotation.set(0,.5,0)}else{const q=a-DO;ko.position.set(.35*q,top+4.1*q-4.9*q*q*.75,-.5*q);ko.rotation.set(-1.6*q,.5+1.5*q,-3.4*q)}ko.visible=t>T1-.75&&a<1.4;
  lec(c,t,[[0,-.62,.30,.42, .10,.20,.0,40],[.6,-.46,.24,.40, -.02,.17,0,36],[1.15,-.20,.25,.56, .0,.12,0,38],[1.62,.14,.25,.98, .0,.17,0,43],[2.15,.40,.27,1.02, .02,.22,0,45],[3.2,.72,.28,.86, .0,.15,0,41]],.004,undefined,'blisko',.3);c.userData.przesl=.006;c.userData.ostr=V(0,.13,.03);c.userData.cienCel=V(0,.1,0)}}};

// 3. strzał w tył z pełnego galopu
U.galop=async()=>{const s=poranek({cien:6,slonce:V(-6,3.2,-3.5)},{sl:V(-6,2.8,-3.5),hemi:.85}),c=kam(40);s.add(snieg(300,300,.3));okruchy(s,1200,16,V(0,0,4));const r=R(14);const j=await jezdziec(s,0,'luk','tatar'),v=5.2,poz=(i,t)=>[0,v*t];const[l,g]=spodKopyt([j],46,poz,v),k1=klebki(s,l,{kol:0xffffff,kryc:.32,g:-1.6,ros:1.7}),k2=grudki(s,g,MSN,-9.8,new T.IcosahedronGeometry(1,2)),sn=padaSnieg(s,500,V(12,8,14));
 await las(s,[...Array(70)].map((_,i)=>{const b=i%2?1:-1;return[b*(8.5+r()*11),-26+i*.95+r()*2,6+r()*5]}));wzgorza(s,{r0:60,r1:300,h:24,n:900});const st=C.strzalaBliska();s.add(st);Z.wlosy(j.c,0x20160f,0,.022);const T0=1.52,KAT=152;let pp=null;
 return{s,c,gest:t=>t>T0-.02&&t<T0+.4,ruch(t){k1(t);k2(t);const z=v*t,a=t-T0,b=j.c;j.g.position.set(0,0,z);j.k.graj('Gallop',t*.92+.1);j.g.rotation.z=.017*Math.sin(t*10);P.siedz(b);
  const ob=lag((t+.35)/1.25),k=a<0?mix(.1,1,lag((t-.30)/.95)):(a<.035?1-a/.035:.10*Math.exp(-(a-.035)*8)*Math.abs(Math.sin((a-.035)*60))),w=sm(a,0,.1),w2=sm(a,.55,1.2),kat=mix(30,KAT,ob);P.siodlo(b,t);b.c.skret('pelvis',0,12*ob,0);strzelaj(b,t,{k,w,kat,pion:5,S:mix(-48,60,ob),gl:kat-26*ob});b.b.userData.naciag(k);b.b.children.forEach(m=>{if(m.isGroup)m.visible=false});b.o.updateMatrixWorld(true);const d=b.b.getWorldDirection(V(0,0,0)),n0=b.o.localToWorld(P.loc(b.b,-.012,.012,mix(-.16,-.62,k*.98)));
  if(a<0)wsw(st,n0.clone().addScaledVector(d,.985),d);else{if(!pp)pp=[b.o.localToWorld(P.loc(b.b,-.012,.012,-.6)).addScaledVector(d,.985),d.clone()];wsw(st,pp[0].clone().addScaledVector(pp[1],3*a+30*a*a),pp[1])}st.visible=a<.8;sn(t,V(0,3,z));
  lec(c,t,[[0,-2.6,1.05,2.6, .0,1.55,.2,42],[.55,-.6,1.45,3.4, .0,1.85,.0,38],[1.1,1.65,1.75,1.9, .05,2.0,-.05,37],[1.62,2.35,1.88,.1, .05,2.0,-.1,38],[2.2,1.7,2.0,-2.0, .0,1.9,.1,41],[3.0,-.4,1.7,-3.9, .0,1.7,.8,45]],.02,V(0,0,z),'reka',.2);c.userData.przesl=.016;c.userData.ostr=V(.05,2.0,z);c.userData.cienCel=V(0,1,z)}}};
