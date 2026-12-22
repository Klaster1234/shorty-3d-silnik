# /// script
# dependencies = ["pillow"]
# ///
"""uv run narzedzia/montaz.py <film>: klatki + napisy + tytuł + dźwięk = out/<film>/<film>.mp4 (głośność ok. -15 LUFS)."""
import sys,subprocess; from PIL import Image,ImageDraw,ImageFont,ImageFilter; from os_filmu import wczytaj,KAT
film=sys.argv[1]; o=wczytaj(film); F=o['fps']; W,H=o['szer'],o['wys']; dz=o['out']/'dzwiek.wav'; wy=o['out']/f'{film}.mp4'
plik=lambda u,i:o['out']/'klatki'/u/f'{i:05d}.jpg'; brak=[str(plik(u,i)) for u,p,k in o['klatki'] for i in range(k-p) if not plik(u,i).exists()]; assert not brak,('brak klatek, policz film jeszcze raz',len(brak),brak[:3])
if o.get('dzwieki') or o.get('muzyka'): assert dz.exists(),'najpierw dzwiek.py'
def napis(t,krój,R,kol='#fffaf0',obw=True): # biały napis z ciemną obwódką i miękkim cieniem
    f=ImageFont.truetype(str(KAT/'czcionki'/krój),round(W*R)); g=W*.0042; b=f.getlength(t); assert b<W*.90,('za szeroki napis, podziel go',t)
    w=Image.new('RGBA',(W,round(f.size*1.4+g*8)),(0,0,0,0)); m=Image.new('L',w.size,0); x=(W-b)/2; ImageDraw.Draw(m).text((x,g*4.2),t,255,f,stroke_width=round(g*1.5)); ImageDraw.Draw(w).text((x,g*3),t,kol,f,stroke_width=max(1,round(g*.45)) if obw else 0,stroke_fill='#2a2018')
    c=Image.new('RGBA',w.size,(0,0,0,0)); c.putalpha(m.filter(ImageFilter.GaussianBlur(g*2.4)).point(lambda v:min(255,int(v*1.15)))); c.alpha_composite(w); return c
kon={u:k/F for u,_,k in o['klatki']}; NAP=[]
for u,l in o.get('napisy',{}).items():
    for i,(t,x) in enumerate(l): NAP.append((o['start'][u]+t,o['start'][u]+l[i+1][0] if i+1<len(l) else kon[u]-.03,napis(x,'Inter-ExtraBold.otf',.0716)))
ty=o.get('tytul'); TY=[]
if ty: s=o['start'][ty['ujecie']]+ty['od']; TY=[(s,napis(ty['tekst'],'IMFellDWPica-Cyfry.ttf',.125,'#fbf0d9',False),.17)]+([(s+.35,napis(ty['podpis'],'IMFellDWPica-Cyfry.ttf',.055,'#fbf0d9',False),.245)] if ty.get('podpis') else [])
skok=lambda u:.55+.53*(u/.1) if u<.1 else 1.08-.08*min(1,(u-.1)/.08) # napis wskakuje z lekkim odbiciem
def klej(im,n,y,z=1,al=1):
    if z!=1: n=n.resize((round(n.width*z),round(n.height*z)),Image.LANCZOS)
    if al<1: n=n.copy(); n.putalpha(n.getchannel('A').point(lambda v:int(v*al)))
    im.paste(n,(round((W-n.width)/2),round(H*y-n.height/2)),n)
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(F),'-i','-']+(['-i',str(dz),'-af','loudnorm=I=-14:TP=-1.5:LRA=11','-c:a','aac','-b:a','256k','-ar','48000','-ac','2'] if dz.exists() else [])+['-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,eq=contrast=1.04:saturation=1.08','-c:v','libx264','-preset','medium','-crf','18','-movflags','+faststart','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-t',str(o['ile']/F),str(wy)],stdin=subprocess.PIPE)
for u,a,k in o['klatki']:
    for i in range(k-a):
        im=Image.open(plik(u,i)).convert('RGB'); im=im if im.size==(W,H) else im.resize((W,H),Image.LANCZOS); t=(a+i)/F
        for q,z,n in NAP:
            if q<=t<z: klej(im,n,.77,skok(t-q))
        for q,n,y in TY:
            if t>=q: klej(im,n,y,1,min(1,(t-q)/.35))
        p.stdin.write(im.tobytes())
p.stdin.close(); assert p.wait()==0,'ffmpeg'; print(wy,o['ile'],'klatek',round(o['ile']/F,2),'s')
