# /// script
# dependencies = ["numpy"]
# ///
"""uv run narzedzia/kamera.py <film>: czy kamera nie staje i nie szarpie (najpierw: render.mjs kamera <film>)."""
import sys,numpy as np; from os_filmu import wczytaj
o=wczytaj(sys.argv[1]); F=o['fps']; zle=0
for u,p,k in o['klatki']:
    a=np.loadtxt(o['out']/'kamera'/f'{u}.txt',ndmin=2); assert len(a)==k-p and np.isfinite(a).all(),f'{u}: policz tor jeszcze raz'
    P=a[:,1:4]; d=a[:,4:7]-P; q=np.linalg.norm(d,axis=1)[:,None]; d/=q
    # ruch obrazu w stopniach na sekundę: obrót kamery i jej przesunięcie względem celu
    kat=np.degrees(np.arccos(np.clip((d[1:]*d[:-1]).sum(1),-1,1)))*F; v=np.linalg.norm(np.diff(P,axis=0),axis=1)*F; r=np.hypot(kat,np.degrees(v/np.maximum(q[1:,0],.3))); z=np.abs(np.diff(r))
    stop=[round(i/F,2) for i in range(len(r)-6) if r[i:i+6].max()<.8]; sz=[(round((i+1)/F,2),round(float(z[i]),1)) for i in range(2,len(z)-2) if z[i]>12 and z[i]>3*np.median(z[max(0,i-6):i+7])]
    zle+=bool(stop or sz); print(f'{u:12} maks {kat.max():.0f}°/s', f'STAJE od {stop[0]} s' if stop else '', f'SZARPIE {sz[:5]}' if sz else '', '' if stop or sz else 'ok')
sys.exit(zle>0)
