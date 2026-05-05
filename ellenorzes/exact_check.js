function fmt(x) {
  return (x + 1e-12).toFixed(4)
}

function section(title) {
  console.log('\n' + title)
}

function logChoose(n, k) {
  var s = 0
  for (var i = 1; i <= k; i += 1) {
    s += Math.log(n - k + i) - Math.log(i)
  }
  return s
}

function lgamma(z) {
  var g = 7
  var p = [
    0.99999999999980993,
    676.5203681218851,
    -1259.1392167224028,
    771.32342877765313,
    -176.61502916214059,
    12.507343278686905,
    -0.13857109526572012,
    9.9843695780195716e-6,
    1.5056327351493116e-7
  ]

  if (z < 0.5) {
    return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - lgamma(1 - z)
  }

  z -= 1
  var x = p[0]
  for (var i = 1; i < p.length; i += 1) {
    x += p[i] / (z + i)
  }
  var t = z + g + 0.5
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x)
}

function logBeta(a, b) {
  return lgamma(a) + lgamma(b) - lgamma(a + b)
}

function logBetaBinomial(n, k, a, b) {
  return logChoose(n, k) + logBeta(k + a, n - k + b) - logBeta(a, b)
}

function betaBinomAtLeast(n, threshold, a, b) {
  var s = 0
  for (var k = threshold; k <= n; k += 1) {
    s += Math.exp(logBetaBinomial(n, k, a, b))
  }
  return s
}

function logEvidenceNormal(mu0) {
  var x = [19, 18, 18]
  var n = x.length
  var sigma2 = 1
  var tau2 = 1
  var det = Math.pow(sigma2, n - 1) * (sigma2 + n * tau2)
  var sumz = 0
  var sumz2 = 0

  x.forEach(function(v) {
    var z = v - mu0
    sumz += z
    sumz2 += z * z
  })

  var quad = sumz2 / sigma2 - (tau2 / (sigma2 * (sigma2 + n * tau2))) * sumz * sumz
  return -0.5 * (n * Math.log(2 * Math.PI) + Math.log(det) + quad)
}

function logEvidenceShared(mean, sharedVariance) {
  var x = [19, 18, 18]
  var n = x.length
  var sigma2 = 1
  var det = Math.pow(sigma2, n - 1) * (sigma2 + n * sharedVariance)
  var sumz = 0
  var sumz2 = 0

  x.forEach(function(v) {
    var z = v - mean
    sumz += z
    sumz2 += z * z
  })

  var quad = sumz2 / sigma2 - (sharedVariance / (sigma2 * (sigma2 + n * sharedVariance))) * sumz * sumz
  return -0.5 * (n * Math.log(2 * Math.PI) + Math.log(det) + quad)
}

function normalizeLogWeights(logWeights) {
  var maxLog = Math.max.apply(null, logWeights)
  var weights = logWeights.map(function(x) { return Math.exp(x - maxLog) })
  var sumWeights = weights.reduce(function(a, b) { return a + b }, 0)
  return weights.map(function(x) { return x / sumWeights })
}

function inv2(a) {
  var det = a[0][0] * a[1][1] - a[0][1] * a[1][0]
  return [
    [a[1][1] / det, -a[0][1] / det],
    [-a[1][0] / det, a[0][0] / det]
  ]
}

function matVec(a, v) {
  return a.map(function(row) {
    return row.reduce(function(s, x, i) { return s + x * v[i] }, 0)
  })
}

function task1() {
  section('1. Diszkalkuliás ítéletmodell')
  ;[0, 0.1, 0.2, 0.3, 0.4, 0.5].forEach(function(q) {
    var es = 1 - 2 * q + 2 * q * q
    var vagy = 1
    var teljes = 0.5 * es + 0.5 * vagy
    console.log(q.toFixed(1), fmt(teljes), fmt(es), fmt(vagy))
  })
}

function task2() {
  section('2. Kettős torzítású ágens')
  ;[0, 0.1, 0.2, 0.3, 0.4, 0.5].forEach(function(q) {
    var es = 0.975 - 0.95 * q + 0.95 * q * q
    var vagy = 0.6
    var teljes = 0.5 * es + 0.5 * vagy
    var egyszeru = 1 - 0.5 * q + 0.5 * q * q
    console.log(q.toFixed(1), fmt(teljes), fmt(es), fmt(vagy), fmt(egyszeru))
  })
}

function task3() {
  section('3. Csofi két modell')
  var probs = normalizeLogWeights([logEvidenceNormal(22), logEvidenceNormal(17)])
  var meanHealthy = (22 + 55) / 4
  var meanSick = (17 + 55) / 4
  var mixedMean = probs[0] * meanHealthy + probs[1] * meanSick
  console.log('pEgeszseges', fmt(probs[0]))
  console.log('pBeteg', fmt(probs[1]))
  console.log('atlagosSuly', fmt(mixedMean))
}

function task4() {
  section('4. Beteg hörcsög vagy hibás mérleg')
  var probs = normalizeLogWeights([
    logEvidenceShared(22, 1),
    logEvidenceShared(17, 1),
    logEvidenceShared(19, 1.25)
  ])
  var precision = [[4, 3], [3, 7]]
  var covariance = inv2(precision)
  var rhs = [77, 43]
  var model3Mean = matVec(covariance, rhs)
  var meansSuly = [(22 + 55) / 4, (17 + 55) / 4, model3Mean[0]]
  var meansEltolas = [0, 0, model3Mean[1]]
  var mixedSuly = probs.reduce(function(s, p, i) { return s + p * meansSuly[i] }, 0)
  var mixedEltolas = probs.reduce(function(s, p, i) { return s + p * meansEltolas[i] }, 0)

  console.log('pEgeszsegesJol', fmt(probs[0]))
  console.log('pBetegJol', fmt(probs[1]))
  console.log('pHibasMerleg', fmt(probs[2]))
  console.log('atlagosSuly', fmt(mixedSuly))
  console.log('atlagosEltolas', fmt(mixedEltolas))
}

function task5() {
  section('5. Kártya')
  console.log('32/221 =', fmt(32 / 221))
}

function task6() {
  section('6. Monty Hall kémmel')
  ;[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].forEach(function(p) {
    var own = p / (2 - p)
    var other = (2 * p) / (1 + p)
    console.log(p.toFixed(1), fmt(1 / 3), fmt(2 / 3), fmt(p), fmt(own), fmt(other))
  })
}

function task7() {
  section('7. Két pénzérme')
  var aDobas = 10
  var aFej = 8
  var bDobas = 20
  var bFej = 16
  var leCommon = logChoose(aDobas, aFej) + logChoose(bDobas, bFej) +
    logBeta(1 + aFej + bFej, 1 + (aDobas - aFej) + (bDobas - bFej)) - logBeta(1, 1)
  var leSeparate = logBetaBinomial(aDobas, aFej, 1, 1) + logBetaBinomial(bDobas, bFej, 1, 1)
  var probs = normalizeLogWeights([leCommon, leSeparate])

  console.log('pKozosModell', fmt(probs[0]))
  console.log('pKulonModell', fmt(probs[1]))
  console.log('atlagKozoSP', fmt((1 + aFej + bFej) / (2 + aDobas + bDobas)))
  console.log('atlagPA', fmt((1 + aFej) / (2 + aDobas)))
  console.log('atlagPB', fmt((1 + bFej) / (2 + bDobas)))
  console.log('pAlegalabb4FejKozoS', fmt(betaBinomAtLeast(5, 4, 1 + aFej + bFej, 1 + (aDobas - aFej) + (bDobas - bFej))))
  console.log('pBlegalabb4FejKulon', fmt(betaBinomAtLeast(5, 4, 1 + bFej, 1 + bDobas - bFej)))
}

task1()
task2()
task3()
task4()
task5()
task6()
task7()
