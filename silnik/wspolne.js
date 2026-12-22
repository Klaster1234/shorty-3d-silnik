import * as T from 'three';
export {T};
export const R=(s)=>{let a=s*1664525+1013904223|0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,k)=>a+(b-a)*k;
export const sm=(x,a=0,b=1)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)}, eo=(x,a=0,b=1)=>1-Math.pow(1-cl((x-a)/(b-a)),3);
export const V=(x,y,z)=>new T.Vector3(x,y,z), vmix=(a,b,k)=>a.clone().lerp(b,k);
const n2=(()=>{const r=R(7),p=[...Array(4096)].map(r);return(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,h=(a,b)=>p[((a*73+b*179)%4096+4096)%4096],u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(h(i,j),h(i+1,j),u),mix(h(i,j+1),h(i+1,j+1),u),v)}})();
export const szum=n2;
export function plotno(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
