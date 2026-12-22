# Shorty 3D: silnik i skill do Claude'a

Pionowe filmy 3D na Shorts, Reels i TikTok, robione kodem w three.js. Bez Blendera, bez płatnych generatorów wideo. Komputer liczy klatki w Chrome bez okna, a skrypt składa je w MP4 z napisami i dźwiękiem.

## Co jest w środku

- `silnik/`: światło, kamera, postacie, koń, śnieg, las, łuk, cząstki
- `filmy/przyklad/`: gotowy film z trzech ujęć (9,5 s)
- `filmy/szablon/`: pusty film do skopiowania
- `narzedzia/`: liczenie klatek, kontrola kamery i klatek, dźwięk, montaż
- `SKILL.md`: instrukcja dla Claude'a

## Co musisz mieć

Google Chrome, [Node 20+](https://nodejs.org), [ffmpeg](https://ffmpeg.org), [uv](https://docs.astral.sh/uv/) i kartę graficzną. Sprawdzone na Ubuntu z kartą NVIDIA. macOS i Windows są obsłużone w kodzie, ale nie były sprawdzone.

## Z Claude'em

Pobierz repo jako skill:

```bash
git clone https://github.com/Klaster1234/shorty-3d-silnik ~/.claude/skills/shorty-3d
```

Potem w Claude Code napisz na przykład: „Zrób short 3D o tym, dlaczego koła pociągu nie spadają z szyn”.

## Ręcznie

```bash
node narzedzia/render.mjs kadry przyklad
```

```bash
node narzedzia/render.mjs film przyklad --w 720
```

```bash
uv run narzedzia/dzwiek.py przyklad && uv run narzedzia/montaz.py przyklad
```

Film leży w `out/przyklad/przyklad.mp4`. Na laptopie z kartą NVIDIA RTX PRO 500 przykład w 720p policzył się w niecałą minutę.

Własny film: `cp -r filmy/szablon filmy/moj`, potem edytuj `os.json` (czas, napisy, dźwięki) i `sceny.js` (obraz).

## Licencje

Kod: MIT. Modele, animacje i czcionki: [LICENCJE.md](LICENCJE.md).
