# /// script
# dependencies = ["numpy"]
# ///
"""uv run narzedzia/dzwiek.py <film>: miks do out/<film>/dzwiek.wav.
os.json: "dzwieki": [[ujęcie, sekunda, nazwa, dB], ...], "muzyka": "plik.mp3" albo null.
Nazwa to wbudowany dźwięk (niżej) albo plik z filmy/<film>/, np. "kon.wav". Własne nagrania brzmią lepiej niż wbudowane."""
import sys,subprocess,wave,numpy as np; from os_filmu import wczytaj,KAT
SR=48000; R=np.random.default_rng(3); os_=lambda d:np.arange(round(d*SR))/SR
def pasmo(d,a,b): # szum przycięty do pasma a-b Hz
    n=round(d*SR); X=np.fft.rfft(R.standard_normal(n)); f=np.fft.rfftfreq(n,1/SR); X*=1/(1+(a/np.maximum(f,1))**4)/(1+(f/b)**4); x=np.fft.irfft(X,n); return x/np.abs(x).max()
ton=lambda f,d,s:np.sin(2*np.pi*f*os_(d))*np.exp(-os_(d)*s)
opad=lambda a,b,d,s:np.sin(2*np.pi*np.cumsum(b+(a-b)*np.exp(-os_(d)*25))/SR)*np.exp(-os_(d)*s)
garb=lambda d,w:np.interp(os_(d)/d,[0,w,1],[0,1,0])**2
def dodaj(*l): # [(początek, dźwięk)]
    x=np.zeros(max(round(t*SR)+len(y) for t,y in l))
    for t,y in l: x[round(t*SR):round(t*SR)+len(y)]+=y
    return x
def tetent(d=3.0): # galop: trzy uderzenia i pauza
    l=[]
    for i in np.arange(0,d-.4,.583):
        for j,g in((0,.7),(.11,.8),(.22,1)): l.append((i+j,g*(opad(130,52,.16,22)+.35*pasmo(.16,300,2500)*np.exp(-os_(.16)*45))))
    return dodaj(*l)
Z={'uderzenie':lambda:opad(160,42,.9,5)+.5*pasmo(.9,60,1800)*np.exp(-os_(.9)*14),'stuk':lambda:opad(420,170,.2,28)+.5*pasmo(.2,400,4000)*np.exp(-os_(.2)*60),
'metal':lambda:sum(ton(f,1.3,3+i) for i,f in enumerate((523,1310,2090,3300)))/3,'swist':lambda:pasmo(.7,900,6000)*garb(.7,.3),'wiatr':lambda:pasmo(3,150,900)*garb(3,.4),
'cieciwa':lambda:dodaj((0,sum(ton(98*k,.7,6+k*2)/k for k in(1,2,3,5))),(0,.8*pasmo(.1,800,7000)*np.exp(-os_(.1)*55))),'naciag':lambda:pasmo(.9,300,2200)*garb(.9,.8)*(np.sin(2*np.pi*np.cumsum(18+30*os_(.9))/SR)>.3)*.8,'tetent':tetent}
def plik(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',str(p),'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True); assert r.returncode==0,(p,r.stderr.decode()); return np.frombuffer(r.stdout,np.float32).astype(float)
def main(film):
    o=wczytaj(film); N=round(o['ile']/o['fps']*SR); fx=np.zeros(N); mu=np.zeros(N)
    for u,t,n,db in o['dzwieki']:
        assert n in Z or '.' in n,f'nie znam dźwięku {n}; wbudowane: {", ".join(Z)}'
        x=Z[n]() if n in Z else plik(KAT/'filmy'/film/n); x=x/np.abs(x).max()*10**(db/20)*.8; i=round((o['start'][u]+t)*SR); e=min(N-i,len(x)); fx[i:i+e]+=x[:e]
    if o.get('muzyka'): x=plik(KAT/'filmy'/film/o['muzyka'])[:N]; mu[:len(x)]=x*.6
    # muzyka cichnie pod mocnymi efektami, na końcu krótkie wyciszenie
    s=round(.08*SR); ob=np.sqrt(np.convolve(fx**2,np.ones(s)/s,'same')); x=np.tanh(fx+mu/(1+2.5*np.clip(ob,0,.4))); q=round(.3*SR); x[-q:]*=np.linspace(1,0,q); assert np.abs(x).max()>.01,'cisza: dodaj dźwięki w os.json'
    o['out'].mkdir(parents=True,exist_ok=True)
    with wave.open(str(o['out']/'dzwiek.wav'),'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x/np.abs(x).max()*.9*32767).astype('<i2').tobytes())
    print(o['out']/'dzwiek.wav',round(N/SR,2),'s')
main(sys.argv[1])
