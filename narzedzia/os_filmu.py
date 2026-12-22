"""Wspólna oś czasu: czyta filmy/<film>/os.json i liczy, od której klatki zaczyna się każde ujęcie."""
import json,pathlib
KAT=pathlib.Path(__file__).resolve().parent.parent
def wczytaj(film):
    o=json.loads((KAT/'filmy'/film/'os.json').read_text(encoding='utf-8')); a=0; k=[]
    for u,d in o['ujecia']: k.append((u,round(a*o['fps']),round((a+d)*o['fps']))); a+=d
    o['klatki']=k; o['start']={u:p/o['fps'] for u,p,_ in k}; o['ile']=k[-1][2]; o['out']=KAT/'out'/film
    for n in list(o.get('napisy',{}))+[d[0] for d in o.get('dzwieki',[])]: assert n in o['start'],f'os.json: nie ma ujęcia {n}'
    return o
