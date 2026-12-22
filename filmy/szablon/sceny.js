// Pusty film do skopiowania: jedno ujęcie. Jednostka = metr, y w górę, czas t w sekundach od początku ujęcia.
import {T,V,cl,mix,sm,kam,snieg,padaSnieg,klebki,poranek,tlo,okruchy,std,cien,lec,spad} from '../../silnik/rezyser.js';
export const U={};

// kamień spada w śnieg, kamera przelatuje obok
U.pierwsze=async()=>{
 const s=poranek({cien:5,slonce:V(-5,3.4,6)}),c=kam(38);                 // światło i niebo, kamera
 s.add(snieg(240,260,.3));okruchy(s,250,10);await tlo(s);                 // śnieg, grudki, las i wzgórza
 const g=new T.SphereGeometry(.45,64,48),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)),k=1+.10*Math.sin(v.x*9+2)*Math.sin(v.y*8)*Math.sin(v.z*10+1);p.setXYZ(i,v.x*k,v.y*k*.85,v.z*k)}g.computeVertexNormals();
 const kamien=cien(new T.Mesh(g,std({color:0x59657a,roughness:.7})));s.add(kamien);
 const T0=.9,pyl=klebki(s,[...Array(26)].map((_,i)=>{const a=i/26*6.283;return[T0+i%3*.01,Math.cos(a)*.4,.1,Math.sin(a)*.4,Math.cos(a)*1.8,1.1+i%4*.3,Math.sin(a)*1.8,.35,.9]}),{kol:0xf2f6ff,kryc:.5,g:-2.5,ros:2});
 const pada=padaSnieg(s,420,V(9,8,9));
 return{s,c,gest:t=>t>T0-.12&&t<T0+.03,ruch(t){                          // gest: chwile szybkiego ruchu dostają więcej próbek
  kamien.position.y=mix(5,.28,spad(t-.35,T0-.35));kamien.rotation.set(sm(t,.3,T0)*2,.4,.3);
  pyl(t);pada(t,V(0,1.5,0));
  lec(c,t,[[0,-2.2,.7,3.4, 0,1.3,0,42],[.9,-1.0,.8,3.0, 0,.7,0,38],[1.8,.7,1.0,2.6, 0,.4,0,36],[3,2.2,1.4,2.2, 0,.4,0,40]],.015); // [czas, kamera xyz, cel xyz, kąt]
  c.userData.ostr=V(0,.5,.3);c.userData.przesl=.010;c.userData.cienCel=V(0,.5,0)}}};  // punkt ostrości, przesłona, środek cieni
