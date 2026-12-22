// Liczy obrazy w Chrome bez okna. Działa na Linuksie, macOS i Windows.
//   node narzedzia/render.mjs kadry  <film> lot@0.5,galop@1.2   szybki podgląd: out/<film>/podglad-*.jpg
//   node narzedzia/render.mjs kamera <film>                     tor kamery do narzedzia/kamera.py
//   node narzedzia/render.mjs film   <film> [ujęcie ...]        brakujące klatki całości: out/<film>/klatki/
// Opcje: --w 1080  --n 8 (próbki, 16-24 na gotowo)  --okna 2 (ile ujęć naraz)   Zmienne: CHROME, ANGLE
import http from 'node:http';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawn,spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const KAT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),OUT=path.join(KAT,'out');
const arg=process.argv.slice(2),op={};for(let i=arg.length-1;i>=0;i--)if(arg[i].startsWith('--')){op[arg[i].slice(2)]=+arg[i+1];arg.splice(i,2)}
const[tryb,film,...reszta]=arg,plikOsi=path.join(KAT,'filmy',film||'','os.json');
if(!['kadry','kamera','film'].includes(tryb)||!film||!fs.existsSync(plikOsi)){console.error('Użycie: node narzedzia/render.mjs kadry|kamera|film <folder z filmy/> [...]');process.exit(1)}
const os_=JSON.parse(fs.readFileSync(plikOsi)),fps=os_.fps,kadry=tryb==='kadry',W=op.w||(kadry?360:os_.szer),H=Math.round(W*os_.wys/os_.szer/2)*2,N=op.n||8;
// klatki ujęć liczone od sumy czasów, żeby zaokrąglenia się nie zbierały
let a=0;const UJ=os_.ujecia.map(([u,d])=>{const p=Math.round(a*fps);a+=d;return[u,Math.round(a*fps)-p]});
const nvidia=process.platform==='linux'&&fs.existsSync('/proc/driver/nvidia/version'),ANGLE=process.env.ANGLE||{linux:'gl-egl',darwin:'metal',win32:'d3d11'}[process.platform];
const CHROME=process.env.CHROME||['/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>fs.existsSync(p));
if(!CHROME){console.error('Nie widzę Chrome. Podaj ścieżkę: CHROME=/sciezka/do/chrome');process.exit(1)}
const TYP={'.js':'text/javascript','.html':'text/html','.json':'application/json','.png':'image/png'};
const wewn=(baza,u)=>{const f=path.join(baza,path.normalize(decodeURIComponent(u)));if(!f.startsWith(baza+path.sep))throw Error('poza katalogiem');return f};

// jedno okno: własny serwer (pliki + zapis klatek) i własny Chrome
function okno(par){return new Promise((ok,zle)=>{let chrome,cisza,koniec=false;const prof=fs.mkdtempSync(path.join(os.tmpdir(),'short-'));
 const stop=e=>{if(koniec)return;koniec=true;clearTimeout(cisza);chrome?.kill();srv.close();srv.closeAllConnections();setTimeout(()=>fs.rmSync(prof,{recursive:true,force:true,maxRetries:5,retryDelay:200}),500);e?zle(Error(e)):ok()};
 const zyje=()=>{clearTimeout(cisza);cisza=setTimeout(()=>stop('cisza przez 4 minuty, przeglądarka nie oddaje klatek'),240e3)};
 const srv=http.createServer((q,r)=>{zyje();try{const u=new URL(q.url,'http://x').pathname;
  if(q.method==='POST'){const b=[];q.on('data',d=>b.push(d));q.on('end',()=>{const d=Buffer.concat(b);if(u==='/log'){const m=d.toString();r.end();if(m==='KONIEC')stop();else if(/^BŁĄD/.test(m))stop(m);else if(/^GPU.*(SwiftShader|llvmpipe)/i.test(m))console.log('UWAGA: liczy procesor, nie karta. Spróbuj ANGLE=vulkan albo ANGLE=gl.\n'+m);else if(!/^GPU/.test(m))console.log(m);return}
   const f=wewn(OUT,u);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f+'.tmp',d);fs.renameSync(f+'.tmp',f);r.end()});return}
  fs.readFile(wewn(KAT,u),(e,d)=>{r.writeHead(e?404:200,{'content-type':TYP[path.extname(u)]||'application/octet-stream'});r.end(e?'':d)})}catch{r.writeHead(400);r.end()}});
 srv.listen(0,'127.0.0.1',()=>{zyje();const url=`http://127.0.0.1:${srv.address().port}/film.html?`+new URLSearchParams({film,w:W,h:H,n:N,fps,...par});
  chrome=spawn(CHROME,['--headless=new','--user-data-dir='+prof,'--use-gl=angle','--use-angle='+ANGLE,'--ignore-gpu-blocklist','--enable-gpu','--disable-gpu-watchdog','--no-first-run','--hide-scrollbars','--disable-background-timer-throttling','--window-size=400,400',url],{stdio:'ignore',env:{...process.env,...(nvidia?{__NV_PRIME_RENDER_OFFLOAD:'1',__GLX_VENDOR_LIBRARY_NAME:'nvidia',__EGL_VENDOR_LIBRARY_FILENAMES:'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'}:{})}});
  chrome.on('error',e=>stop(e.message));chrome.on('exit',()=>stop('Chrome zamknął się przed końcem'))})})}
async function naraz(l,ile){const k=[...l];await Promise.all([...Array(Math.min(ile,k.length))].map(async()=>{while(k.length)await k.shift()()}))}
const t0=Date.now(),okna=op.okna||2;

if(kadry){const l=(reszta[0]||UJ.map(([u,k])=>`${u}@${(k/fps/2).toFixed(2)}`).join(',')).split(','),kat='kadry-'+Date.now(),gr=new Map;l.forEach(x=>{const u=x.split('@')[0];gr.set(u,[...(gr.get(u)||[]),x])});
 await naraz([...gr.values()].map(g=>()=>okno({kat,kd:g.join(',')})),okna);const wy=path.join(OUT,film,kat.replace('kadry','podglad')+'.jpg'),kol=Math.min(5,l.length),wier=Math.ceil(l.length/kol);
 const we=l.flatMap(x=>['-i',path.join(OUT,film,kat,x+'.jpg')]),f=l.length>1?l.map((_,i)=>`[${i}]`).join('')+`concat=n=${l.length}:v=1,tile=${kol}x${wier}`:'null';
 const r=spawnSync('ffmpeg',['-v','error','-y',...we,'-filter_complex',f,'-frames:v','1',wy],{stdio:'inherit'});if(r.status!==0)throw Error('ffmpeg nie złożył arkusza');console.log(wy)}
else{const wyb=UJ.filter(([u])=>!reszta.length||reszta.includes(u));
 await naraz(wyb.map(([u,k])=>async()=>{
  if(tryb==='kamera'){await okno({u,do:k,kam:1,w:64,h:114});return}
  // wznawianie: liczymy tylko brakujące klatki, ciągłymi kawałkami
  const jest=f=>fs.existsSync(path.join(OUT,film,'klatki',u,String(f).padStart(5,'0')+'.jpg'));for(let od=0;od<k;){if(jest(od)){od++;continue}let d=od;while(d<k&&!jest(d))d++;await okno({u,od,do:d});od=d}
  console.log(u,k,'klatek',Math.round((Date.now()-t0)/1000)+' s')}),okna)}
console.log('GOTOWE');
