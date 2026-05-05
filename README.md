# Bayesiánus modellezés beadandó

Ide raktam a beadandó feladatokat és a megoldásaimat.

## Tartalom

```text
FELADATOK.md              eredeti feladatkiírás
MEGOLDAS.md               táblázatok és rövid értelmezések
OSSZES_MEGOLDAS.wppl      minden megoldás egy WebPPL fájlban
megoldasok/               a 7 feladat külön fájlban
ellenorzes/exact_check.js számok ellenőrzése Node.js alatt
```

## Futtatás

A megoldásokat WebPPL-ben lehet futtatni. Külön fájlok:

```text
megoldasok/feladat1_diszkalkulias_iteletmodell.wppl
megoldasok/feladat2_kettos_torzitasu_agens.wppl
megoldasok/feladat3_csofi_ket_modell.wppl
megoldasok/feladat4_beteg_vagy_hibas_merleg.wppl
megoldasok/feladat5_kartya.wppl
megoldasok/feladat6_monty_hall_kemmel.wppl
megoldasok/feladat7_ket_penzerme.wppl
```

Az `OSSZES_MEGOLDAS.wppl` ugyanaz egyben. Azért vannak benne külön `futtatFeladat` függvények, mert több feladatban is vannak azonos nevű segédfüggvények.

## Ellenőrzés

A táblázatok számait ezzel néztem vissza:

```powershell
node ellenorzes\exact_check.js
```

Ez csak ellenőrzés, a beadandó megoldásai a WebPPL fájlok.
