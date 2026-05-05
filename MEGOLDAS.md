# Beadandó megoldás

Az alábbi megoldások a README-ben megadott WebPPL alapprogramokhoz írandó kiegészítéseket és az ellenőrzött numerikus eredményeket tartalmazzák. A mintavételes WebPPL futásoknál az SMC/MCMC miatt kis eltérés lehet, az itt megadott táblázatok analitikus ellenőrzésből származnak.

## Repo-struktúra

```text
alkalmak/Beadando/
  README.md                         eredeti feladatkiírás
  MEGOLDAS.md                       összefoglaló dokumentáció és táblázatok
  OSSZES_MEGOLDAS.wppl              összes WebPPL megoldás egy fájlban
  megoldasok/
    feladat1_diszkalkulias_iteletmodell.wppl
    feladat2_kettos_torzitasu_agens.wppl
    feladat3_csofi_ket_modell.wppl
    feladat4_beteg_vagy_hibas_merleg.wppl
    feladat5_kartya.wppl
    feladat6_monty_hall_kemmel.wppl
    feladat7_ket_penzerme.wppl
  ellenorzes/
    exact_check.js                  opcionális numerikus ellenőrzés
```

A `megoldasok` mappában minden feladat külön WebPPL fájlban szerepel. A fájlok önállóan futtathatók WebPPL-ben, és a végén kiírják a kért eredményeket, illetve a rövid értelmezést. Az `OSSZES_MEGOLDAS.wppl` ugyanennek az egyfájlos változata. Az `ellenorzes/exact_check.js` nem a beadandó fő megoldása, hanem egy segédfájl, amellyel a táblázatok pontos értékei Node.js alatt ellenőrizhetők.

## 1. Diszkalkuliás ítéletmodell

```javascript
var pontossagEs = function(q) {
  var eloszlas = Infer({
    method: 'enumerate',
    model: function() {
      var f = sorsolFeladat()
      condition(f.kapcsolat === 'és')
      return logikaSzerint(f) === agensSzerint(f, q)
    }
  })

  return igazValoszinuseg(eloszlas)
}

var pontossagVagy = function(q) {
  var eloszlas = Infer({
    method: 'enumerate',
    model: function() {
      var f = sorsolFeladat()
      condition(f.kapcsolat === 'vagy')
      return logikaSzerint(f) === agensSzerint(f, q)
    }
  })

  return igazValoszinuseg(eloszlas)
}

var qErtekek = [0, 0.1, 0.2, 0.3, 0.4, 0.5]

map(function(q) {
  print('q = ' + q)
  print('pontossag: ' + pontossag(q))
  print('pontossagEs: ' + pontossagEs(q))
  print('pontossagVagy: ' + pontossagVagy(q))
}, qErtekek)
```

| q | pontossag(q) | pontossagEs(q) | pontossagVagy(q) |
|---:|---:|---:|---:|
| 0.0 | 1.0000 | 1.0000 | 1.0000 |
| 0.1 | 0.9100 | 0.8200 | 1.0000 |
| 0.2 | 0.8400 | 0.6800 | 1.0000 |
| 0.3 | 0.7900 | 0.5800 | 1.0000 |
| 0.4 | 0.7600 | 0.5200 | 1.0000 |
| 0.5 | 0.7500 | 0.5000 | 1.0000 |

Értékelése: a `vagy` esetekben az ágens mindig ugyanúgy `nem érvényes` ítéletet ad, mint a klasszikus logika, ezért ott a pontosság 1. Az `és` esetek romlanak, mert a két tulajdonságszó független felcserélése megváltoztathatja, hogy a premissza és a konklúzió egyezik-e.

## 2. Kettős torzítású ágens

```javascript
var pontossagEs = function(q) {
  var eloszlas = Infer({
    method: 'enumerate',
    model: function() {
      var f = sorsolFeladat()
      condition(f.kapcsolat === 'és')
      return logikaSzerint(f) === agensSzerintTeljes(f, q)
    }
  })

  return igazValoszinuseg(eloszlas)
}

var pontossagVagy = function(q) {
  var eloszlas = Infer({
    method: 'enumerate',
    model: function() {
      var f = sorsolFeladat()
      condition(f.kapcsolat === 'vagy')
      return logikaSzerint(f) === agensSzerintTeljes(f, q)
    }
  })

  return igazValoszinuseg(eloszlas)
}

var qErtekek = [0, 0.1, 0.2, 0.3, 0.4, 0.5]

map(function(q) {
  print('q = ' + q)
  print('pontossagTeljes: ' + pontossagTeljes(q))
  print('pontossagEs: ' + pontossagEs(q))
  print('pontossagVagy: ' + pontossagVagy(q))
  print('pontossagEgyszeru: ' + pontossagEgyszeru(q))
}, qErtekek)
```

| q | pontossagTeljes(q) | pontossagEs(q) | pontossagVagy(q) | pontossagEgyszeru(q) |
|---:|---:|---:|---:|---:|
| 0.0 | 0.7875 | 0.9750 | 0.6000 | 1.0000 |
| 0.1 | 0.7448 | 0.8895 | 0.6000 | 0.9550 |
| 0.2 | 0.7115 | 0.8230 | 0.6000 | 0.9200 |
| 0.3 | 0.6878 | 0.7755 | 0.6000 | 0.8950 |
| 0.4 | 0.6735 | 0.7470 | 0.6000 | 0.8800 |
| 0.5 | 0.6688 | 0.7375 | 0.6000 | 0.8750 |

Értékelése: az operátorhiba ront többet, mert már `q = 0` mellett is 1.0000-ról 0.7875-re esik a teljes pontosság. A romlás főleg a `vagy` feladatoknál nagy: a `vagy` kapcsolatot az ágens 0.80 valószínűséggel `és`-nek olvassa, és emiatt gyakran érvényesnek ítél olyan következtetést, amelyet a klasszikus logika itt mindig érvénytelennek tekint.

## 3. Bayes-féle modellezés Csofival

```javascript
var modellPoszterior = Infer({
  method: 'SMC',
  particles: 3000,
  rejuvSteps: 5,
  model: function() {
    return teljesModell().modell
  }
})

var sulyPoszterior = Infer({
  method: 'SMC',
  particles: 3000,
  rejuvSteps: 5,
  model: function() {
    return teljesModell().suly
  }
})

var atlagEloszlas = function(eloszlas) {
  return expectation(eloszlas, function(x) { return x })
}

var pEgeszseges = function() {
  return valoszinuseg(modellPoszterior, 'egészséges')
}

var pBeteg = function() {
  return valoszinuseg(modellPoszterior, 'beteg')
}

var atlagosSuly = function() {
  return atlagEloszlas(sulyPoszterior)
}

print('Egészséges modell poszterior valószínűsége:')
print(pEgeszseges())
print('Beteg modell poszterior valószínűsége:')
print(pBeteg())
print('A valódi súly becsült poszterior átlaga:')
print(atlagosSuly())
```

Analitikus ellenőrzés:

| mennyiség | érték |
|---|---:|
| pEgeszseges() | 0.0124 |
| pBeteg() | 0.9876 |
| atlagosSuly() | 18.0155 |

Értékelése: a beteg modell nyer nagyon egyértelműen, mert a 19, 18, 18 grammos mérések sokkal közelebb vannak a 17 gramm körüli beteg priorhoz, mint a 22 grammos egészséges priorhoz. A becsült valódi súly kb. 18.02 g, vagyis a beteg modell tartományához húz.

## 4. Beteg hörcsög vagy hibás mérleg?

```javascript
var pEgeszsegesJol = function() {
  return valoszinuseg(modellPoszterior, 'egeszseges_es_jol_mer')
}

var pBetegJol = function() {
  return valoszinuseg(modellPoszterior, 'beteg_es_jol_mer')
}

var pHibasMerleg = function() {
  return valoszinuseg(modellPoszterior, 'egeszseges_de_hibas_merleg')
}

var atlagosSuly = function() {
  return atlagEloszlas(sulyPoszterior)
}

var atlagosEltolas = function() {
  return atlagEloszlas(eltolasPoszterior)
}

print('Az 1. modell valószínűsége (egészséges és jól mér):')
print(pEgeszsegesJol())
print('A 2. modell valószínűsége (beteg és jól mér):')
print(pBetegJol())
print('A 3. modell valószínűsége (egészséges, de hibás mérleg):')
print(pHibasMerleg())
print('A valódi súly becsült poszterior átlaga:')
print(atlagosSuly())
print('A mérlegeltolás becsült poszterior átlaga:')
print(atlagosEltolas())
```

Analitikus ellenőrzés:

| mennyiség | érték |
|---|---:|
| pEgeszsegesJol() | 0.0049 |
| pBetegJol() | 0.3897 |
| pHibasMerleg() | 0.6054 |
| atlagosSuly() | 20.1727 |
| atlagosEltolas() | -1.8798 |

Értékelése: a három modell közül a hibás mérleg modellje a legvalószínűbb. Az adatok önmagukban a betegséggel is jól összeférnek, de az egészséges, kb. 22 g-os Csofi és egy negatív mérlegeltolás együtt még jobb magyarázatot adnak a 18-19 g körüli mérésekre; annak, hogy Csofi egészséges és a mérleg is jó, alig marad esélye.

## 5. Kártya

```javascript
var egyKartyasorsolas = function() {
  var elsoKiraly = flip(4 / 52)
  var masodikKiraly = elsoKiraly ? flip(3 / 51) : flip(4 / 51)
  return (elsoKiraly && !masodikKiraly) || (!elsoKiraly && masodikKiraly)
}

var eredmeny = Infer({
  method: 'enumerate',
  model: egyKartyasorsolas
})

print('Pontosan az egyik lap király valószínűsége:')
print(Math.exp(eredmeny.score(true)))
```

Eredmény:

```text
32 / 221 = 0.1448
```

## 6. Monty Hall kémmel

```javascript
var pEredetiJoHaKemSajatra = function(p) {
  var eloszlas = Infer({
    method: 'enumerate',
    model: function() {
      var j = egyJatek(p)
      condition(j.kemSajatAjtoraMutat)
      return j.maradNyer
    }
  })

  return igazValoszinuseg(eloszlas)
}

var pMasikJoHaKemMasikra = function(p) {
  var eloszlas = Infer({
    method: 'enumerate',
    model: function() {
      var j = egyJatek(p)
      condition(j.kemMasikAjtoraMutat)
      return j.valtNyer
    }
  })

  return igazValoszinuseg(eloszlas)
}

var pErtekek = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]

map(function(p) {
  print('p = ' + p)
  print('pMarad: ' + pMarad(p))
  print('pValt: ' + pValt(p))
  print('pKemKovet: ' + pKemKovet(p))
  print('pEredetiJoHaKemSajatra: ' + pEredetiJoHaKemSajatra(p))
  print('pMasikJoHaKemMasikra: ' + pMasikJoHaKemMasikra(p))
}, pErtekek)
```

| p | pMarad | pValt | pKemKovet | pEredetiJoHaKemSajatra | pMasikJoHaKemMasikra |
|---:|---:|---:|---:|---:|---:|
| 0.0 | 0.3333 | 0.6667 | 0.0000 | 0.0000 | 0.0000 |
| 0.1 | 0.3333 | 0.6667 | 0.1000 | 0.0526 | 0.1818 |
| 0.2 | 0.3333 | 0.6667 | 0.2000 | 0.1111 | 0.3333 |
| 0.3 | 0.3333 | 0.6667 | 0.3000 | 0.1765 | 0.4615 |
| 0.4 | 0.3333 | 0.6667 | 0.4000 | 0.2500 | 0.5714 |
| 0.5 | 0.3333 | 0.6667 | 0.5000 | 0.3333 | 0.6667 |
| 0.6 | 0.3333 | 0.6667 | 0.6000 | 0.4286 | 0.7500 |
| 0.7 | 0.3333 | 0.6667 | 0.7000 | 0.5385 | 0.8235 |
| 0.8 | 0.3333 | 0.6667 | 0.8000 | 0.6667 | 0.8889 |
| 0.9 | 0.3333 | 0.6667 | 0.9000 | 0.8182 | 0.9474 |
| 1.0 | 0.3333 | 0.6667 | 1.0000 | 1.0000 | 1.0000 |

Értékelése: a kém követése akkor jobb, mint a mindig váltás, ha `p > 2/3`, vagyis a táblázatban `p = 0.7`-től. Ha a kém a saját ajtóra mutat, `p > 2/3` esetén érdemes inkább maradni; ha a másik bent maradó ajtóra mutat, `p > 1/3` esetén érdemes inkább váltani, ami a táblázatban `p = 0.4`-től kezdődik.

## 7. Két pénzérme

```javascript
var pAlegalabb4FejKozoS = function() {
  return expectation(aKov5KozoS, function(k) {
    return k >= 4 ? 1 : 0
  })
}

var pBlegalabb4FejKulon = function() {
  return expectation(bKov5Kulon, function(k) {
    return k >= 4 ? 1 : 0
  })
}

print('A közös modell poszterior valószínűsége:')
print(pKozosModell())
print('A külön modell poszterior valószínűsége:')
print(pKulonModell())
print('A közös p poszterior átlaga:')
print(atlagKozoSP())
print('pA poszterior átlaga:')
print(atlagPA())
print('pB poszterior átlaga:')
print(atlagPB())
print('A érme legalább 4 fej a következő 5 dobásból, közös modell:')
print(pAlegalabb4FejKozoS())
print('B érme legalább 4 fej a következő 5 dobásból, külön modell:')
print(pBlegalabb4FejKulon())
```

Analitikus ellenőrzés:

| mennyiség | érték |
|---|---:|
| pKozosModell() | 0.7323 |
| pKulonModell() | 0.2677 |
| atlagKozoSP() | 0.7813 |
| atlagPA() | 0.7500 |
| atlagPB() | 0.7727 |
| pAlegalabb4FejKozoS() | 0.6952 |
| pBlegalabb4FejKulon() | 0.6776 |

Értékelése: az adatok inkább a közös paramétert támogatják, mert mindkét érménél ugyanaz az arány látszik: A-nál 8/10, B-nél 16/20, vagyis mindkettő 0.8. A `pA` és `pB` poszterior átlagai nagyon közel vannak egymáshoz, ezért a prediktív eloszlásokban sem látszik érdemi különbség.
