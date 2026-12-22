// Pętla klatek. Parametry adresu: film, u=ujęcie, od, do (numery klatek), kd=lot@0.5,galop@1.2 (kadry), kam=1 (sam tor kamery), n=próbki, fps, w, h.
import {V,Q,log,klatka,ren} from './silnik.js';
const film=Q.get('film'),{U}=await import(`../filmy/${film}/sceny.js`),fps=+(Q.get('fps')||60),N=+(Q.get('n')||8),od=+(Q.get('od')||0),u0=Q.get('u'),kam=Q.get('kam');
const lista=Q.get('kd')?Q.get('kd').split(',').map((x,i)=>{const[u,t]=x.split('@');return[u,+t,`${film}/${Q.get('kat')}/${x}`]}):[...Array(+Q.get('do')-od).keys()].map(i=>{const f=od+i;return[u0,f/fps+1e-6,`${film}/klatki/${u0}/${String(f).padStart(5,'0')}`,f]});
let ak,sc;const tor=[];
for(const[u,t,n,f]of lista){
 if(ak!==u){if(!U[u])throw Error(`nie ma ujęcia ${u} w filmy/${film}/sceny.js`);if(sc)sc.s.traverse(m=>{m.shadow?.map?.dispose()});ak=u;sc=await U[u]();sc.ruch(t)}
 if(kam){sc.ruch(t);const c=sc.c;tor.push([f,...c.position.toArray(),...c.userData.cel.toArray(),...(c.userData.gora||V(0,1,0)).toArray(),c.fov].map(v=>+v.toFixed(5)).join(' '));continue}
 // gest: chwila bardzo szybkiego ruchu, trzy razy więcej próbek
 klatka(sc.s,sc.c,sc.ruch,t,sc.gest?.(t)?N*3:N,.34);const b=await new Promise(r=>ren.domElement.toBlob(r,'image/jpeg',.95));await fetch('/'+n+'.jpg',{method:'POST',body:b})}
if(kam)await fetch(`/${film}/kamera/${u0}.txt`,{method:'POST',body:tor.join('\n')});
log('KONIEC');
