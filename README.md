# Bayesiánus modellezés beadandó

Ez a repó a Bayesiánus modellezés beadandó feladatcsomag megoldásait tartalmazza.

## Tartalom

```text
FELADATOK.md              eredeti feladatkiírás
MEGOLDAS.md               összefoglaló dokumentáció, táblázatok, értelmezések
OSSZES_MEGOLDAS.wppl      az összes WebPPL megoldás egy fájlban
megoldasok/               a 7 feladat külön WebPPL fájlban
ellenorzes/exact_check.js opcionális numerikus ellenőrzés Node.js alatt
```

## Futtatás

A fő megoldások WebPPL-ben futtathatók:

```text
megoldasok/feladat1_diszkalkulias_iteletmodell.wppl
megoldasok/feladat2_kettos_torzitasu_agens.wppl
megoldasok/feladat3_csofi_ket_modell.wppl
megoldasok/feladat4_beteg_vagy_hibas_merleg.wppl
megoldasok/feladat5_kartya.wppl
megoldasok/feladat6_monty_hall_kemmel.wppl
megoldasok/feladat7_ket_penzerme.wppl
```

Az `OSSZES_MEGOLDAS.wppl` ugyanazokat a megoldásokat tartalmazza egyetlen fájlban. A feladatok külön függvényekbe vannak szervezve, hogy az azonos nevű segédfüggvények ne ütközzenek.

## Ellenőrzés

Az opcionális ellenőrző fájl a táblázatok pontos numerikus értékeit számolja ki:

```powershell
node ellenorzes\exact_check.js
```

Ez nem helyettesíti a WebPPL megoldásokat, csak a beadandóban szereplő számok ellenőrzésére szolgál.
