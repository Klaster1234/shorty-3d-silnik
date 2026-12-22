---
name: shorty-3d
description: Robi pionowe filmy 3D (Shorts, Reels, TikTok) w three.js, w stylu krótkich animacji wyjaśniających z latającą kamerą, bez Blendera i bez płatnych generatorów wideo. Użyj, gdy ktoś prosi o short 3D, animację 3D do social mediów, film w stylu Zack D. Films, scenę w three.js do wyrenderowania na MP4 albo poprawki takiego filmu (kamera drga, ucięte przejście, brzydka postać, napisy, dźwięk).
---

# Shorty 3D

Silnik liczy każdą klatkę jako średnią z wielu próbek, więc miękkie cienie, głębia ostrości i rozmycie ruchu są prawdziwe. Wszystko dzieje się w folderze tego pliku. Uruchamiaj polecenia z tego folderu.

## Kolejność pracy

1. **Scenariusz.** Jedno pytanie na film, odpowiedź obrazem. 20-45 s, ujęcie 2-4 s, w każdym jedna rzecz się dzieje. Pierwsza sekunda ma być najmocniejszym obrazem. Fakty i liczby sprawdź w źródle, zanim trafią na ekran.
2. **Folder filmu.** `cp -r filmy/szablon filmy/<nazwa>`. W `os.json` wpisz ujęcia z długością, napisy, dźwięki i tytuł.
3. **Sceny.** `filmy/<nazwa>/sceny.js`: na każde ujęcie funkcja `U.nazwa`. Wzór ruchu, kamery i postaci: `filmy/przyklad/sceny.js`.
4. **Podgląd po każdej zmianie.** `node narzedzia/render.mjs kadry <nazwa> ujecie@0.5,ujecie@1.2`, potem otwórz arkusz z `out/<nazwa>/` i naprawdę go obejrzyj: początek, chwila zdarzenia, koniec.
5. **Kamera.** `node narzedzia/render.mjs kamera <nazwa>` i `uv run narzedzia/kamera.py <nazwa>`. Ma być „ok” przy każdym ujęciu.
6. **Szkic całości.** `node narzedzia/render.mjs film <nazwa> --w 540 --n 6`, dźwięk, montaż. Pokaż człowiekowi szkic, zanim policzysz wersję gotową.
7. **Gotowe.** Usuń klatki szkicu z `out/<nazwa>/klatki` (inaczej zostaną użyte ponownie), potem `--w 1080 --n 16`. Przerwane liczenie wznawia się samo.
8. **Kontrola i montaż.** `uv run narzedzia/klatki.py <nazwa>`, `uv run narzedzia/dzwiek.py <nazwa>`, `uv run narzedzia/montaz.py <nazwa>`. Wynik: `out/<nazwa>/<nazwa>.mp4`. Powiedz wprost, czego nie sprawdzono, np. że nikt nie odsłuchał dźwięku.

## Jak wygląda ujęcie

```js
U.nazwa=async()=>{
 const s=poranek({cien:5}),c=kam(38);          // scena ze światłem, kamera (kąt widzenia)
 s.add(snieg(240,260,.3));await tlo(s);        // podłoże, las i wzgórza
 return{s,c,
  gest:t=>Math.abs(t-1)<.05,                   // chwile bardzo szybkiego ruchu: 3x więcej próbek
  ruch(t){                                     // ustawia WSZYSTKO dla czasu t
   lec(c,t,[[0,-2,1,3, 0,1,0,42],[3,2,1.4,2, 0,1,0,38]],.015); // [czas, kamera xyz, cel xyz, kąt]
   c.userData.ostr=V(0,1,0);c.userData.przesl=.01;c.userData.cienCel=V(0,1,0)}}}; // ostrość, przesłona, środek cieni
```

`ruch(t)` musi dawać ten sam obraz dla tego samego `t`, niezależnie od kolejności wywołań: silnik woła ją wiele razy na klatkę i wznawia liczenie od środka. Nie licz niczego przyrostowo. Zamiast `Math.random` używaj `R(ziarno)`.

## Klocki (`silnik/rezyser.js`)

| Potrzebujesz | Użyj |
|---|---|
| Światło i niebo | `poranek()` plener, `warsztat()` stół z bliska, `scena()` od zera, `swiatlo()` zmiana nieba |
| Kamera | `kam(kąt)`, `lec()` lot po kluczach, `reka()` lekkie pływanie |
| Otoczenie | `snieg`, `padaSnieg`, `okruchy`, `las`, `tlo`, `wzgorza`, `bal`, `wal`, `ptaki` |
| Cząstki | `klebki` pył i dym, `grudki` kawałki, `ogien`, `wyrzut` krew |
| Ludzie | `czl('mieszczanin')`, `lucznik(s)`; ciało `o.c`: `stoj`, `skret`, `noga`, `reka`, `chwyt`, `palce`; gotowe ruchy `o.graj({Running_A:[t,1]})` |
| Wygląd | `Z.zarost`, `Z.wlosy`, `LU.tusza`, `LU.kolor`, `LU.czapka` |
| Koń i jeździec | `jezdziec(s,i,'luk')`, `spodKopyt`, `P.siedz` |
| Broń | `C.luk`, `C.kusza`, `C.miecz`, `C.wlocznia`, `C.tarcza`, `C.strzala`, `L.lukWarstwy` |
| Czas | `cl` obcięcie, `mix`, `sm(t,od,do)` łagodnie, `lag` jeszcze łagodniej, `eo` szybki start, `spad` upadek z odbiciem |
| Własne tekstury | `plotno(w,h,rysuj)` |

Własne modele: plik `.glb` do `modele/`, potem `await sztuka('folder/nazwa',skala)`. Zapisz licencję w `LICENCJE.md`.

## Zasady, które wyszły w praniu

**Kamera**
- Nigdy nie staje w miejscu w środku ujęcia i nie zmienia nagle prędkości. Zatrzymanie po uderzeniu wygląda jak zacięcie: niech dalej wolno płynie.
- Drgania „z ręki” tylko wolne i małe. Szybkie męczą oko.
- Gdy goni szybki przedmiot, idź za torem uśrednionym w czasie, nie za przedmiotem klatka w klatkę.
- Kluczowe zdarzenie wypada w środku kadru, nad napisami (napisy są na 77% wysokości).

**Postacie**
- Dłonie naprawdę trzymają przedmiot, cięciwa dochodzi do palców i nie przechodzi przez ciało. Sprawdź to zbliżeniem w trzech chwilach.
- W biegu i w siodle sprawdź nogi z boku i z tyłu.
- Kilka osób obok siebie różni się tuszą, zarostem, wzrostem i kolorem ubrania, a ruch ma przesunięty w czasie.
- Żeby nie wyglądało jak zabawka: różna szorstkość powierzchni, drobne nierówności, światło boczne, mała głębia ostrości.

**Ruch i przejścia**
- Strzała leci grotem w kierunku lotu, także po wbiciu.
- Następne ujęcie zaczyna się w ruchu. Koniec i początek mają podobny kierunek ruchu albo wyraźnie inną skalę.
- Płatki i pył tuż przed obiektywem robią wielkie białe plamy. `padaSnieg` już je wygasza, przy własnych cząstkach pamiętaj o tym.

**Napisy i dźwięk**
- 2-4 słowa naraz, zmiana razem z tym, co widać.
- Każde widoczne zdarzenie ma dźwięk. Wbudowane dźwięki są proste, na gotowo daj własne nagrania z prawem do użycia.
- Głos lektora i cudza muzyka tylko za zgodą człowieka i z licencją.

**Technika**
- W `onBeforeCompile` po wstawionych deklaracjach GLSL musi być nowa linia, inaczej `#include` przestaje działać.
- „UWAGA: liczy procesor” znaczy, że Chrome nie widzi karty: spróbuj `ANGLE=vulkan` albo `ANGLE=gl`.
- Mało pamięci karty: `--okna 1`.
- `klatki.py` zgłasza SKOK także przy szybkim przedmiocie albo błysku. Obejrzyj trzy sąsiednie klatki, zanim zaczniesz poprawiać.
