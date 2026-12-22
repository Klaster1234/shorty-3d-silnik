# /// script
# dependencies = ["numpy","pillow"]
# ///
"""uv run narzedzia/klatki.py <film>: brakujące i czarne klatki oraz skoki obrazu wewnątrz ujęć."""
import sys,numpy as np; from PIL import Image; from os_filmu import wczytaj
o=wczytaj(sys.argv[1]); F=o['fps']; zle=0
for u,p,k in o['klatki']:
    f=[o['out']/'klatki'/u/f'{i:05d}.jpg' for i in range(k-p)]; brak=[x.name for x in f if not x.exists()]
    if brak: print(u,'BRAKUJE',len(brak),brak[:3]); zle+=1; continue
    a=np.stack([np.asarray(Image.open(x).convert('L').resize((90,160)),float) for x in f]); d=np.abs(np.diff(a,axis=0)).mean((1,2))
    t=[(round((i+1)/F,2),round(d[i])) for i in range(1,len(d)-1) if d[i]>14 and d[i]>2.2*max(d[i-1],d[i+1],1)]; c=[round(i/F,2) for i in range(len(a)) if a[i].mean()<4]
    zle+=bool(c); print(f'{u:12} {len(f)} klatek', f'SKOK {t} (obejrzyj: błąd czy szybki przedmiot?)' if t else '', f'CZARNE od {c[0]} s' if c else '', '' if t or c else 'ok')
sys.exit(zle>0)
