// Pozy postaci z bronią. Broń wisi na postaci, dłonie dochodzą do niej przez IK.
import {T,V,sm,mix,cl} from './wspolne.js';import * as C from './cialo.js';
import {poly} from './stroj.js';
const st=T.MathUtils.degToRad;
export function uzbroj(o,co){const b=C[co]();o.b=b;o.o.add(b);return o}
const loc=(b,x,y,z)=>V(x,y,z).applyQuaternion(b.quaternion).add(b.position),kier=(b,x,y,z)=>V(x,y,z).applyQuaternion(b.quaternion);
const broL=(o,x,y,z,rx,ry,rz)=>{o.b.position.set(x,y,z);o.b.rotation.set(st(rx),st(ry),st(rz),'YXZ');return o.b};
// celowanie z kuszy; odrz 0..1 = szarpnięcie po strzale, nac 1 = naciągnięta
// kuc: 1 = schowany za palisadą z kuszą w górę, 0 = stoi i celuje
export function celuj(o,t,nac=1,odrz=0,pion=0,kuc=0){const c=o.c;c.stoj(t,.15+.05*kuc,.03+.44*kuc).skret('pelvis',0,-28,0);c.noga('l',.16,0,.2,4).noga('r',-.17,0,-.2,-50);c.skret('spine_01',4+9*kuc-odrz*3,-6,0).skret('spine_02',5+9*kuc-odrz*5+Math.sin(t*1.9)*.7,-6-odrz*5,2).skret('spine_03',4+5*kuc-odrz*8,-4-odrz*6,0);
 const g=c.pc('head');const b=broL(o,g.x-.118,g.y-.04-.16*kuc,g.z+.36-odrz*.10,pion-34*kuc-odrz*9+Math.sin(t*1.9)*.5,Math.sin(t*1.1)*.7,0);b.userData.naciag(nac);
 c.na('neck_01',9-odrz*7,-6,-5).na('head',7-odrz*5,-2,-6);
 c.chwyt('r',loc(b,0,-.05,-.1),kier(b,0,.35,1),kier(b,1,.1,0),V(-.9,-.7,-.2),.82);c.chwyt('l',loc(b,0,-.045,.17),kier(b,.72,0,.69),kier(b,0,1,0),V(.45,-1,.05),.86);return o}
// kusza trzymana przed sobą, skosem
// bieg = [skręt -1..1, pochylenie 0..1, podskok -1..1]: barki pracują przeciw biodrom, kusza buja się z nimi z opóźnieniem
export function trzymaj(o,t,glowa=[0,0],bieg=[0,0,0]){const c=o.c,[sk,po,pd]=bieg;c.stoj(t).skret('spine_01',5*po,-5*sk,2*sk).skret('spine_02',6*po,-8*sk,2*sk).skret('spine_03',5*po,-7*sk,0);const p=c.pc('spine_03');const b=broL(o,p.x-.03-.05*sk,p.y-.12+Math.sin(t*1.7)*.004-.035*pd,p.z+.27,-38+5*pd,62-12*sk,8+5*sk);b.userData.naciag(1);
 c.chwyt('r',loc(b,0,-.045,-.13),kier(b,0,.3,1),kier(b,.9,.4,0),V(-.8,-.8,-.4),.85);c.chwyt('l',loc(b,0,-.03,.25),kier(b,0,.2,1),kier(b,-.55,.75,0),V(.9,-.8,-.3),.8);c.na('neck_01',glowa[0]*.5,glowa[1]*.45).na('head',glowa[0],glowa[1]);return o}
// broń w górę; k 0..1
export function wiwat(o,t,k){const c=o.c,p=Math.sin(t*10.5-1)*.5+.5;c.stoj(t,.15,.05*p*k).skret('spine_02',-7*k,8*k,0).skret('spine_03',-5*k,6*k,0);const g=V(-.3+.04*k,mix(1.05,1.6+p*.22,k),mix(.3,.13,k));const b=o.b,m=!!b.userData.naciag;if(m)broL(o,g.x,g.y,g.z,-90+mix(60,8,k),0,0);else broL(o,g.x,g.y,g.z,mix(55,6,k),0,mix(0,-10,k));
 if(m)c.chwyt('r',loc(b,0,-.012,-.06),kier(b,0,0,1),kier(b,0,1,0),V(-1,-.6,.1),1.05,.034);else c.chwyt('r',b.position.clone(),kier(b,0,1,0),kier(b,.8,0,.5),V(-1,-.5,.1),1.08);
 c.reka('l',[.75,mix(-1,-.15,k),mix(.1,.25,k)],[.12,mix(-.8,1,k),.30],1.35,0,1.35);c.na('neck_01',-6*k,4).na('head',-12*k,6);return o}
// tułów pracuje z grzbietem konia: miednica idzie z siodłem, plecy prostują się i uginają z opóźnieniem, stopy zostają w strzemionach
const RY0={p:0,f:0,g:0,b:0},siodlo=(o,t)=>{const c=o.c,r=o.ryt||RY0;c.baza();c.skret('pelvis',4-.55*r.p,0,1.6*r.b);c.siad(o.nogi||0);c.skret('spine_01',8+.35*r.p+2.6*r.f,0,-1.2*r.b).skret('spine_02',8+.30*r.p+3.4*r.f,0,-1.4*r.b).skret('spine_03',2.6*r.g,0,-.8*r.b);return c};
// jeździec z łukiem: celuje lekko w lewo nad szyją konia, k = naciąg
// k = naciąg, w = po strzale (1: ręka odrzucona do tyłu). Bokiem do celu, dłoń zaciśnięta na łuku, cięciwa do policzka, łokieć za strzałą
export function jezdzLuk(o,t,k=1,kat=16,w=0){const c=siodlo(o,t),n=Math.max(k,w);c.skret('pelvis',0,-6,0).skret('spine_01',0,-8-6*n,0).skret('spine_02',-2,-14-12*n,0).skret('spine_03',-3-3*n,-14-17*n,0);const rg=(o.ryt||RY0).g;c.na('neck_01',4+1.5*rg,kat*.6).na('head',3+1.5*rg,kat,-7);
 const g=c.pc('head'),r=st(kat),d=V(Math.sin(r),.09,Math.cos(r)).normalize(),D=.60,dr=k>.95?Math.sin(t*41)*.0012:0,b=broL(o,g.x-.097+d.x*D,g.y-.162+d.y*D+dr,g.z+.03+d.z*D,-4,kat,3),s=b.userData.naciag(k*.98);
 c.chwyt('l',b.position.clone(),kier(b,0,1,0),kier(b,-1,0,.45),V(.75,-1,0),1.2,.026);c.palce('l',1.2,null,1.2);
 const rz=loc(b,0,0,mix(s.z,-.60,w)-.012).add(kier(b,-.16,.02,-.20).multiplyScalar(w));c.chwyt('r',rz,kier(b,-.35,1,.05),kier(b,1,.3,.05),kier(b,-.45-.3*w,.30,-1),.8,.012);c.palce('r',mix(1.05,.35,w),null,1.2);return o}
// jeździec za tarczą; u = uderzenie 0..1
export function jezdzTarcza(o,t,u=0){const c=siodlo(o,t);c.skret('spine_02',4-u*26,u*22,0).skret('spine_03',-u*12,u*16,0);const g=c.pc('neck_01');const b=broL(o,g.x+.12+u*.1,g.y-.1+u*.05,g.z+.4-u*.2,-6-u*24,8+u*34,0);c.chwyt('l',loc(b,0,0,.0),kier(b,-1,.25,0),kier(b,0,0,1),V(.9,-1,0),1.05);
 c.chwyt('r',V(g.x-.12,g.y-.42,g.z+.36),V(1,.15,.3),V(0,-1,.25),V(-.6,-1,-.4),1.1);const rg=(o.ryt||RY0).g;c.na('neck_01',2+2*rg-u*20,0).na('head',2.5*rg-u*14,u*12);return o}

// wsiada na konia: wysokość z siodła mierzona promieniem w dół, spódnice kaftana schowane, bo wisiałyby pod koniem
const wys=new WeakMap;export function wsiadz(o,kon){o.o.traverse(m=>{if(/poly_kaftana|obszycie|pola_lamelki|pola_habitu|pochwa/.test(m.name))m.visible=false});let kf;o.o.traverse(m=>{if(m.isMesh&&/kaftan/.test(m.material.name)&&!kf)kf=m.material});if(kf)o.o.add(poly(o.c.p0,kf));if(o.bron.kolczan){o.bron.kolczan.position.set(0,.17,.16);o.bron.kolczan.rotation.z=st(35)}
 kon.o.add(o.o);o.kon=kon;o.c.kon=kon.szer||0;kon.graj('Idle',0);kon.o.updateMatrixWorld(true);kon.m.traverse(m=>{if(m.isSkinnedMesh){m.computeBoundingSphere();m.computeBoundingBox()}});const w=kon.o.getWorldPosition(V(0,0,0)),r=new T.Raycaster(w.clone().add(V(0,3,o.siodloZ??-.02)),V(0,-1,0));const h=r.intersectObject(kon.m,true)[0];o.siod=h?h.point.y-w.y:1.35;
 kon.m.traverse(b=>{if(b.isBone&&/^Torso$/i.test(b.name)&&!o.kosc)o.kosc=b});o.kosc0=kon.o.worldToLocal(o.kosc.getWorldPosition(V(0,0,0)));
 // cykl galopu: wysokość i przesunięcie siodła, przechył grzbietu (przód w górę = plus)
 const N=28,D=kon.kl.Gallop.duration,kk=n=>{let r;kon.m.traverse(b=>{if(b.isBone&&b.name===n)r=b});return r},A=kk('Neck1'),B=kk('Tail1'),w1=b=>kon.o.worldToLocal(b.getWorldPosition(V(0,0,0))),S=[];
 for(let i=0;i<N;i++){kon.graj('Gallop',i/N*D);kon.o.updateMatrixWorld(true);const d=w1(o.kosc).sub(o.kosc0),a=w1(A),b=w1(B);S.push([d.y,d.z,Math.atan2(a.y-b.y,a.z-b.z)*180/Math.PI])}
 const G=S.map((_,i)=>[0,1,2].map(e=>{let s=0,W=0;for(let j=-3;j<=3;j++){const g=Math.exp(-j*j/3);s+=g*S[(i+j+N)%N][e];W+=g}return s/W})),sr=[0,1,2].map(e=>G.reduce((s,g)=>s+g[e],0)/N);
 o.galop=f=>{f=((f%1)+1)%1*N;const i=Math.floor(f)%N,k=f-Math.floor(f);return G[i].map((v,e)=>mix(v,G[(i+1)%N][e],k)-sr[e])};o.galop.sr=sr;kon.graj('Idle',0);return o}
// co klatkę: miednica nad siodłem, idzie z grzbietem konia
export function siedz(o){const a=o.kon.ak.Gallop;if(a&&a.weight>0){const F=a.time/a.getClip().duration,n=o.galop(F),m=o.galop(F-.06),q=o.galop(F-.15),h=o.galop(F-.26),sk=o.skok||0,dy=.62*m[0]+.03+sk;o.kon.o.updateMatrixWorld(true);
 o.nogi=n[0]-dy;o.ryt={p:m[2],f:-q[0]/.078,g:-h[0]/.078,b:Math.sin((F-.1)*Math.PI*2)};o.o.position.set(0,o.siod+.13-o.c.p0.pelvis.y+o.galop.sr[0]+dy,(o.siodloZ??-.02)-o.c.p0.pelvis.z+.5*m[1]);return o}
 o.ryt=null;o.nogi=0;o.kon.o.updateMatrixWorld(true);const d=o.kon.o.worldToLocal(o.kosc.getWorldPosition(V(0,0,0))).sub(o.kosc0);o.o.position.set(0,o.siod+.13-o.c.p0.pelvis.y+cl(d.y,-.3,.5),(o.siodloZ??-.02)-o.c.p0.pelvis.z);return o}

// punkt w postawie spoczynkowej przyczepiony do kości: pozycja i kierunek w świecie
export function kotwica(o,kosc,p,k){o.c.baza();o.o.updateMatrixWorld(true);const b=o.k[kosc],a=b.worldToLocal(o.o.localToWorld(p.clone())),e=b.worldToLocal(o.o.localToWorld(p.clone().add(k)));return()=>{b.updateWorldMatrix(true,false);const x=b.localToWorld(a.clone());return[x,b.localToWorld(e.clone()).sub(x).normalize()]}}
// trafiony spada z konia do tyłu; u 0..1.. = czas zwolniony w sekundach
export function trafiony(o,t,u){const przed={};for(const n in o.c.b)przed[n]=o.c.k[n].quaternion.clone();const c=siodlo(o,t),p0=o.o.position.clone(),e=sm(u,0,.16),f=sm(u,.06,1.0),w=(a,b)=>a.map((v,i)=>mix(v,b[i],e));// skulenie po ciosie, potem wiotkie odchylenie; tułów zostaje bokiem, więc bełt nie odwraca się za plecy
 const ku=Math.sin(cl(u/.34)*Math.PI),wi=sm(u,.2,.62),dy=(a,b,q)=>mix(a,b,q),br=(K)=>{let q=K[0][1];for(let n=1;n<K.length;n++)q=w3(q,K[n][1],sm(u,K[n-1][0],K[n][0]));return q},w3=(a,b,q)=>a.map((v,n)=>mix(v,b[n],q));
 c.skret('spine_01',12*ku-12*wi+5*sm(u,.6,.95),-8*(1-e)-4*e,3*wi).skret('spine_02',14*ku-13*wi+4*sm(u,.62,1),mix(-20,-10,e),7*ku+4*wi).skret('spine_03',12*ku-15*wi,mix(-20,-8,e),5*ku);
 // lewa puszcza łuk i zostaje za tułowiem, prawa sięga do rany, dopiero w locie obie wiotczeją
 c.reka('l',br([[0,[.35,-.1,1]],[.22,[.75,-.25,.75]],[.6,[.8,.35,.75]],[1,[.7,.75,.35]]]),br([[0,[.1,.05,1]],[.26,[.55,-.65,.75]],[.66,[.5,.1,1]],[1.05,[.35,.95,.4]]]),mix(.8,.3,e),0);
 c.reka('r',br([[0,[-.9,-.1,.4]],[.24,[-.62,-.72,.45]],[.56,[-.72,-.45,.6]],[1,[-.95,.3,.35]]]),br([[0,[.9,.15,.5]],[.22,[.95,-.05,.62]],[.52,[.8,.1,.8]],[1.02,[-.35,.55,.95]]]),mix(.8,.45,e),0);
 c.na('neck_01',4+20*ku-20*wi,6*e).na('head',2+16*ku-24*sm(u,.28,.72),-10*e,12*e);
 for(const n in przed){const q=c.k[n].quaternion;q.copy(przed[n].slerp(q,e))}
 // odrzut: bełt pcha pierś i bark w tył, głowa zostaje w miejscu i dopiero dogania
 const ud=sm(u,0,.03)*Math.exp(-Math.max(0,u-.03)*9);c.skret('spine_01',-5*ud,5*ud,0).skret('spine_02',-9*ud,9*ud,0).skret('spine_03',-7*ud,8*ud,0).skret('neck_01',14*ud,-9*ud,0).skret('head',12*ud,-8*ud,0);p0.z-=.10*sm(u,0,.09)*(1-.4*sm(u,.12,.4));o.o.position.copy(p0);o.b.userData.naciag(1-sm(u,0,.04));const b=o.b;const bp=b.position.clone().add(p0).add(V(.55*u,.9*u-3.0*u*u,.5*u)),bq=b.quaternion.clone();const p=c.pc('pelvis'),a=-.92*f-.26*sm(u,.6,1),q=new T.Quaternion().setFromAxisAngle(V(1,0,0),a);o.o.quaternion.copy(q);o.o.position.add(p).sub(p.clone().applyQuaternion(q)).add(V(-.12*f,.16*Math.sin(Math.min(1,f)*Math.PI*.8),-.75*f-.35*sm(u,.6,1)));b.position.copy(bp.sub(o.o.position).applyQuaternion(q.clone().invert()));b.quaternion.copy(q.clone().invert().multiply(bq));b.rotateX(-u*2.2);b.rotateZ(u*1.5);return o}
// leży na plecach
// h: 1 = ręce i głowa jeszcze w górze przy uderzeniu o ziemię, 0 = spoczynek
export function lezy(o,h=0){const c=o.c;c.baza();c.skret('spine_02',4,6,3).skret('spine_03',-6,8,0);c.noga('l',.26,.16,.24+.30*h,24,V(.6,.1,1),20).noga('r',-.2,.0+.05*h,.02+.36*h,-34,V(-.3,.1,1),30);c.reka('l',[1,-.12,-.02+.8*h],[.85,.42,.10+1.1*h],.35,20).reka('r',[-1,-1.3,-.04+.8*h],[-.75,-.75,.05+1.1*h],.4,-20);c.na('neck_01',-4+14*h,16).na('head',-8+16*h,34,8);return o}

export {siodlo,broL,loc,kier};
