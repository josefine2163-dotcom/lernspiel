// ---------- Extra-Übungsaufgaben: Rechnen nach Schema ----------
// Die Aufgaben werden mit Zufallszahlen erzeugt, damit man das Schema lernt und nicht die Zahlen.
// Jede Aufgabe: { text, tabelle?: { titel?, kopf, zeilen }, schritte: [{ frage, wert, stellen, toleranz?, erklaerung } | { frage, optionen, loesung, erklaerung }] }
// Formeln und Schreibweisen stammen aus den Statistik-2-Sitzungen 1–8 (siehe daten/statistik2-sitzung-*.json).

import { h, fmt, fuelle, mische } from "./util.js";

// ---------- Zahlen ----------

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const wahl = arr => arr[Math.floor(Math.random() * arr.length)];
const runde = (x, s) => Math.round((x + Number.EPSILON) * 10 ** s) / 10 ** s;

// Deutsche Schreibweise, ohne überflüssige Nullen
export function zahl(x, stellen = 3) {
  const r = runde(x, stellen);
  return (Object.is(r, -0) ? 0 : r).toLocaleString("de-DE", { maximumFractionDigits: stellen, useGrouping: false }).replace("-", "−");
}

// Liest „0,25“, „0.25“, „−3“, „1/4“ und „6/30“
export function leseZahl(s) {
  const t = String(s ?? "").trim().replace(/[−–]/g, "-").replace(/\s+/g, "").replace(/,/g, ".");
  if (!t) return NaN;
  if (t.includes("/")) {
    const [a, b, ...rest] = t.split("/");
    if (rest.length) return NaN;
    const x = leseZahl(a), y = leseZahl(b);
    return y ? x / y : NaN;
  }
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN;
}

// Wahrscheinlichkeiten als Vielfache von 0,05, jede mindestens 0,05, Summe 1
function wkeiten(k, einheiten = 20) {
  const schnitte = mische(Array.from({ length: einheiten - 1 }, (_, i) => i + 1)).slice(0, k - 1).sort((a, b) => a - b);
  const grenzen = [0, ...schnitte, einheiten];
  return grenzen.slice(1).map((g, i) => (g - grenzen[i]) / einheiten);
}

function realisationen(k, von, bis) {
  return mische(Array.from({ length: bis - von + 1 }, (_, i) => von + i)).slice(0, k).sort((a, b) => a - b);
}

const p = x => zahl(x, 4);
const summe = arr => arr.reduce((s, x) => s + x, 0);
const minus = x => (x < 0 ? `(${zahl(x)})` : zahl(x));

// Tabelle der Standardnormalverteilung aus der Vorlesung: Zeile = Einer und Zehntel (0,0 … 3,5), Spalte = Hundertstel, Werte = 0,xxxx
const PHI_TABELLE = [
  "5000 5040 5080 5120 5160 5199 5239 5279 5319 5359",
  "5398 5438 5478 5517 5557 5596 5636 5675 5714 5753",
  "5793 5832 5871 5910 5948 5987 6026 6064 6103 6141",
  "6179 6217 6255 6293 6331 6368 6406 6443 6480 6517",
  "6554 6591 6628 6664 6700 6736 6772 6808 6844 6879",
  "6915 6950 6985 7019 7054 7088 7123 7157 7190 7224",
  "7257 7291 7324 7357 7389 7422 7454 7486 7517 7549",
  "7580 7611 7642 7673 7704 7734 7764 7794 7823 7852",
  "7881 7910 7939 7967 7995 8023 8051 8078 8106 8133",
  "8159 8186 8212 8238 8264 8289 8315 8340 8365 8389",
  "8413 8438 8461 8485 8508 8531 8554 8577 8599 8621",
  "8643 8665 8686 8708 8729 8749 8770 8790 8810 8830",
  "8849 8869 8888 8907 8925 8944 8962 8980 8997 9015",
  "9032 9049 9066 9082 9099 9115 9131 9147 9162 9177",
  "9192 9207 9222 9236 9251 9265 9279 9292 9306 9319",
  "9332 9345 9357 9370 9382 9394 9406 9418 9429 9441",
  "9452 9463 9474 9484 9495 9505 9515 9525 9535 9545",
  "9554 9564 9573 9582 9591 9599 9608 9616 9625 9633",
  "9641 9649 9656 9664 9671 9678 9686 9693 9699 9706",
  "9713 9719 9726 9732 9738 9744 9750 9756 9761 9767",
  "9772 9778 9783 9788 9793 9798 9803 9808 9812 9817",
  "9821 9826 9830 9834 9838 9842 9846 9850 9854 9857",
  "9861 9864 9868 9871 9875 9878 9881 9884 9887 9890",
  "9893 9896 9898 9901 9904 9906 9909 9911 9913 9916",
  "9918 9920 9922 9925 9927 9929 9931 9932 9934 9936",
  "9938 9940 9941 9943 9945 9946 9948 9949 9951 9952",
  "9953 9955 9956 9957 9959 9960 9961 9962 9963 9964",
  "9965 9966 9967 9968 9969 9970 9971 9972 9973 9974",
  "9974 9975 9976 9977 9977 9978 9979 9979 9980 9981",
  "9981 9982 9982 9983 9984 9984 9985 9985 9986 9986",
  "9987 9987 9987 9988 9988 9989 9989 9989 9990 9990",
  "9990 9991 9991 9991 9992 9992 9992 9992 9993 9993",
  "9993 9993 9994 9994 9994 9994 9994 9995 9995 9995",
  "9995 9995 9995 9996 9996 9996 9996 9996 9996 9997",
  "9997 9997 9997 9997 9997 9997 9997 9997 9997 9998",
  "9998 9998 9998 9998 9998 9998 9998 9998 9998 9998"
].map(z => z.split(" ").map(v => Number("0." + v)));
const hundertstel = z => Math.round(Math.abs(z) * 100);
const phiPos = z => { const i = hundertstel(z); return PHI_TABELLE[Math.floor(i / 10)][i % 10]; };
const phi = z => (z < 0 ? runde(1 - phiPos(z), 4) : phiPos(z));

// Feste Stellenzahl wie in der Tabelle: 1,50 und 0,9750
const fest = (x, s) => { const r = runde(x, s); return (r < 0 ? "−" : "") + Math.abs(r).toFixed(s).replace(".", ","); };
const z2 = z => fest(z, 2);
const p4 = x => fest(x, 4);
const phiWeg = z => z < 0 ? `Φ(${z2(z)}) = 1 − Φ(${z2(-z)}) = 1 − ${p4(phiPos(z))} = ${p4(phi(z))}` : `Φ(${z2(z)}) = ${p4(phi(z))}`;

// Tabellenausschnitt mit allen gebrauchten Zeilen und ein paar Nachbarzeilen zum Suchen
function phiAusschnitt(zs, extra = 2) {
  const zeilen = new Set(zs.map(z => Math.floor(hundertstel(z) / 10)));
  const nachbarn = mische([...zeilen].flatMap(i => [i - 1, i + 1]).filter(i => i >= 0 && i < PHI_TABELLE.length && !zeilen.has(i)));
  nachbarn.slice(0, extra).forEach(i => zeilen.add(i));
  return {
    titel: "Ausschnitt aus der N(0, 1)-Tabelle: Φ(z)",
    kopf: ["z", ...Array.from({ length: 10 }, (_, j) => fest(j / 100, 2))],
    zeilen: [...zeilen].sort((a, b) => a - b).map(i => [fest(i / 10, 1), ...PHI_TABELLE[i].map(p4)])
  };
}

// „= 5,8“ bei glatten, „≈ 2,667“ bei gerundeten Ergebnissen (oder gerundeten Zwischenwerten)
const gl = (x, s, ...ein) => ([x, ...ein].every(v => Math.abs(v - runde(v, s)) < 1e-9) ? "= " : "≈ ") + zahl(x, s);
const hoch = n => String(n).split("").map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("");
const ueber = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
const binP = (n, q, y) => ueber(n, y) * q ** y * (1 - q) ** (n - y);
// Wahrscheinlichkeiten: kleine Rundungsfehler aus Zwischenschritten zulassen, sehr kleine Werte trotzdem genau prüfen
const tolP = w => Math.max(0.0001, Math.min(0.001, 0.02 * Math.abs(w)));
const tolV = w => Math.max(0.006, 0.003 * Math.abs(w));
const binWeg = (n, q, y) => `${ueber(n, y)} · ${zahl(q, 4)}${hoch(y)} · ${zahl(1 - q, 4)}${hoch(n - y)} ≈ ${p4(binP(n, q, y))}`;

// Situationen für die Binomialverteilung: Y = Anzahl der Zielereignisse
function binomSituation(nVon, nBis) {
  const n = rnd(nVon, nBis);
  const q = rnd(2, 16) / 20;
  return wahl([
    () => ({ n, q, text: `Ein Glücksrad zeigt mit Wahrscheinlichkeit **${zahl(q, 2)}** die Farbe Rot. Es wird **${n}-mal** gedreht. Y = Anzahl der Drehungen mit Rot.` }),
    () => ({ n, q, text: `Auf dem Weg zum Café liegen **${n} Straßen**. Auf jeder ist mit Wahrscheinlichkeit **${zahl(q, 2)}** Stau, unabhängig von den anderen. Y = Anzahl der Straßen mit Stau.` }),
    () => ({ n, q: 0.25, text: `Ein Test hat **${n} Fragen** mit je **vier Antworten**, von denen genau eine richtig ist. Jemand rät bei jeder Frage. Y = Anzahl der richtig geratenen Fragen.` }),
    () => ({ n, q: 0.5, text: `Eine faire Münze wird **${n}-mal** geworfen. Y = Anzahl der Würfe mit Kopf.` }),
    () => ({ n, q: 1 / 6, text: `Ein fairer Würfel wird **${n}-mal** geworfen. Y = Anzahl der Sechsen.` })
  ])();
}

// ---------- Themen ----------

const THEMEN = [
  {
    id: "mengen", sitzung: 1, icon: "🔵", titel: "Mengen: Schnitt, Vereinigung, Teilmengen",
    schema: [
      "**A ∩ B**: Elemente, die in **beiden** Mengen stehen.",
      "**A ∪ B**: alle Elemente aus **mindestens einer** Menge, gemeinsame nur einmal zählen.",
      "**Disjunkt**, wenn A ∩ B = { }.",
      "Eine Menge mit n Elementen hat **2ⁿ Teilmengen** (mit leerer Menge und der Menge selbst).",
      "Grenze: **n(A ∩ B) ≤ min(n(A), n(B))**."
    ],
    neu() {
      const disjunkt = Math.random() < 0.25;
      const pool = mische(Array.from({ length: 12 }, (_, i) => i + 1));
      const nA = rnd(3, 5), nB = rnd(2, 5);
      const A = pool.slice(0, nA).sort((a, b) => a - b);
      const B = disjunkt ? pool.slice(nA, nA + nB).sort((a, b) => a - b)
        : [...pool.slice(0, rnd(1, Math.min(2, nA))), ...pool.slice(nA, nA + nB - 1)].sort((a, b) => a - b);
      const schnitt = A.filter(x => B.includes(x));
      const verein = [...new Set([...A, ...B])].sort((a, b) => a - b);
      const menge = m => m.length ? `{${m.join(", ")}}` : "{ }";
      return {
        text: `Gegeben sind **A = ${menge(A)}** und **B = ${menge(B)}**.`,
        schritte: [
          { frage: "n(A ∩ B) = ?", wert: schnitt.length, stellen: 0, erklaerung: `A ∩ B = ${menge(schnitt)}, also n(A ∩ B) = ${schnitt.length}.` },
          { frage: "n(A ∪ B) = ?", wert: verein.length, stellen: 0, erklaerung: `A ∪ B = ${menge(verein)}, also n(A ∪ B) = ${verein.length}. Gemeinsame Elemente zählen nur einmal.` },
          { frage: "Sind A und B disjunkt?", optionen: ["ja", "nein"], loesung: schnitt.length ? "nein" : "ja", erklaerung: schnitt.length ? `Nein, beide enthalten ${schnitt.join(" und ")}.` : "Ja, sie haben kein gemeinsames Element: A ∩ B = { }." },
          { frage: "Wie viele Teilmengen hat A?", wert: 2 ** A.length, stellen: 0, erklaerung: `n(A) = ${A.length} → 2^${A.length} = ${2 ** A.length} Teilmengen.` },
          { frage: "Wie groß kann n(A ∩ B) höchstens sein, wenn man nur n(A) und n(B) kennt?", wert: Math.min(A.length, B.length), stellen: 0, erklaerung: `n(A ∩ B) ≤ min(n(A), n(B)) = min(${A.length}, ${B.length}) = ${Math.min(A.length, B.length)}.` }
        ]
      };
    }
  },
  {
    id: "axiome", sitzung: 2, icon: "📐", titel: "Kolmogorov-Axiome prüfen",
    schema: [
      "**1. Positivität:** Ist jeder zugeordnete Wert ≥ 0?",
      "**2. Normiertheit:** Ist P(Ω) = 1?",
      "**3. Additivität:** Für disjunkte Ereignisse Summe der Einzelwerte mit dem Wert der Vereinigung vergleichen.",
      "Dazu gehören auch Paare wie **{a} und {b, c}**, deren Vereinigung Ω ist.",
      "Zum **Widerlegen** reicht ein Gegenbeispiel.",
      "**Fazit:** Nur wenn **alle drei** erfüllt sind, ist es ein Wahrscheinlichkeitsmaß."
    ],
    neu() {
      const [n1, n2, n3] = mische([["Schoko", "Rosinen", "Haselnuss"], ["rot", "gelb", "blau"], ["Kartenspiel", "Würfel", "Murmel"], ["Kopf", "Zahl", "Rand"]])[0];
      const [a, b, c] = wkeiten(3);
      const werte = { [n1]: a, [n2]: b, [n3]: c, [`${n1}, ${n2}`]: a + b, [`${n1}, ${n3}`]: a + c, [`${n2}, ${n3}`]: b + c, [`${n1}, ${n2}, ${n3}`]: 1 };
      const fehler = wahl(["keiner", "additiv", "additiv", "normiert", "positiv"]);
      const paare = [[n1, n2], [n1, n3], [n2, n3]];
      const kaputt = wahl(paare);
      const kaputtKey = kaputt.join(", ");
      if (fehler === "additiv") werte[kaputtKey] = runde(werte[kaputtKey] + wahl([0.1, 0.15, 0.2]) * (werte[kaputtKey] > 0.5 ? -1 : 1), 2);
      if (fehler === "normiert") werte[`${n1}, ${n2}, ${n3}`] = wahl([0.9, 0.95, 1.1]);
      let neg = null;
      if (fehler === "positiv") { neg = wahl([n1, n2, n3]); werte[neg] = -werte[neg]; }
      const pruefPaar = fehler === "additiv" ? kaputt : wahl(paare);
      const pk = pruefPaar.join(", ");
      const s = werte[pruefPaar[0]] + werte[pruefPaar[1]];
      const posOk = fehler !== "positiv";
      const normOk = fehler !== "normiert";
      const addOk = fehler === "keiner";
      const omega = `${n1}, ${n2}, ${n3}`;
      const checks = [...paare.map(([x, y]) => [`{${x}}`, `{${y}}`, werte[x], werte[y], werte[`${x}, ${y}`]]),
        ...[n1, n2, n3].map(x => { const rest = [n1, n2, n3].filter(y => y !== x).join(", "); return [`{${x}}`, `{${rest}}`, werte[x], werte[rest], werte[omega]]; })]
        .map(([ta, tb, va, vb, vu]) => ({ ok: Math.abs(va + vb - vu) < 1e-9, text: `P(${ta}) + P(${tb}) = ${zahl(va, 2)} + ${minus(runde(vb, 2))} = ${zahl(va + vb, 2)} ${Math.abs(va + vb - vu) < 1e-9 ? "=" : "≠"} ${zahl(vu, 2)}` }));
      const schlecht = checks.filter(c => !c.ok);
      const zeilen = [["{ }", "0"], ...Object.entries(werte).map(([k, v]) => [`{${k}}`, zahl(v, 2)])];
      return {
        text: "Jemand ordnet den Zufallsereignissen diese Zahlen zu. Prüfe mit den Axiomen von Kolmogorov, ob es ein Wahrscheinlichkeitsmaß ist.",
        tabelle: { kopf: ["Zufallsereignis", "zugeordnete Zahl"], zeilen },
        schritte: [
          { frage: "Axiom 1, Positivität: erfüllt?", optionen: ["erfüllt", "verletzt"], loesung: posOk ? "erfüllt" : "verletzt", erklaerung: posOk ? "Alle Werte sind ≥ 0." : `Verletzt: {${neg}} bekommt ${zahl(werte[neg], 2)}, es gibt aber keine negativen Wahrscheinlichkeiten.` },
          { frage: "Axiom 2, Normiertheit: Welcher Wert steht bei Ω?", wert: werte[`${n1}, ${n2}, ${n3}`], stellen: 2, erklaerung: `P(Ω) = P({${n1}, ${n2}, ${n3}}) = ${zahl(werte[`${n1}, ${n2}, ${n3}`], 2)}.` },
          { frage: "Ist die Normiertheit erfüllt?", optionen: ["erfüllt", "verletzt"], loesung: normOk ? "erfüllt" : "verletzt", erklaerung: normOk ? "Ja, P(Ω) = 1." : "Verletzt: P(Ω) muss genau 1 sein." },
          { frage: `Axiom 3, Additivität: P({${pruefPaar[0]}}) + P({${pruefPaar[1]}}) = ?`, wert: s, stellen: 2, erklaerung: `${zahl(werte[pruefPaar[0]], 2)} + ${minus(runde(werte[pruefPaar[1]], 2))} = ${zahl(s, 2)}. Zugeordnet ist P({${pk}}) = ${zahl(werte[pk], 2)}.` },
          {
            frage: "Ist die Additivität für alle disjunkten Ereignisse erfüllt?", optionen: ["erfüllt", "verletzt"], loesung: addOk ? "erfüllt" : "verletzt",
            erklaerung: addOk ? "Erfüllt, alle disjunkten Paare passen: " + checks.map(c => c.text).join("; ") + "." : "Verletzt: " + schlecht.map(c => c.text).join("; ") + "."
          },
          { frage: "Fazit: Ist die Zuordnung ein Wahrscheinlichkeitsmaß?", optionen: ["ja", "nein"], loesung: fehler === "keiner" ? "ja" : "nein", erklaerung: fehler === "keiner" ? "Ja, alle drei Axiome sind erfüllt." : "Nein, mindestens ein Axiom ist verletzt; zwei von drei reichen nicht." }
        ].filter(st => !(fehler === "positiv" && st.frage.startsWith("Ist die Additivität")))
      };
    }
  },
  {
    id: "laplace", sitzung: 3, icon: "🎲", titel: "Laplace-Regel und Gegenwahrscheinlichkeit",
    schema: [
      "Gilt nur bei **gleichwahrscheinlichen** Elementarereignissen: jedes einzelne Stück (Kugel, Kaugummi) ist ein Elementarereignis.",
      "**n(Ω)** = Anzahl aller Stücke.",
      "**P(A) = n(A) / n(Ω)** – günstige durch mögliche Fälle.",
      "„oder“: günstige Fälle zusammenzählen.",
      "**P(nicht A) = 1 − P(A)**."
    ],
    neu() {
      const ding = wahl([["Im Kaugummiautomaten", "Kaugummis"], ["In der Urne", "Kugeln"], ["In der Tüte", "Bonbons"]]);
      const farben = mische(["rot", "blau", "gelb", "grün", "weiß"]).slice(0, 4);
      const anz = farben.map(() => rnd(2, 12));
      const N = summe(anz);
      const [i, j, k] = mische([0, 1, 2, 3]);
      const pA = anz[i] / N, pOder = (anz[i] + anz[j]) / N, pK = anz[k] / N;
      return {
        text: `${ding[0]} sind ${farben.map((f, x) => `**${anz[x]} ${f}e**`).join(", ")} ${ding[1]}. Eins wird zufällig gezogen.`,
        schritte: [
          { frage: "n(Ω) = ?", wert: N, stellen: 0, erklaerung: `${anz.join(" + ")} = ${N}. Jedes einzelne Stück ist ein Elementarereignis.` },
          { frage: `P(${farben[i]}) = ?`, wert: pA, stellen: 3, erklaerung: `n(A)/n(Ω) = ${anz[i]}/${N} ≈ ${zahl(pA)}.` },
          { frage: `P(${farben[i]} oder ${farben[j]}) = ?`, wert: pOder, stellen: 3, erklaerung: `(${anz[i]} + ${anz[j]})/${N} = ${anz[i] + anz[j]}/${N} ≈ ${zahl(pOder)}.` },
          { frage: `P(nicht ${farben[k]}) = ?`, wert: 1 - pK, stellen: 3, erklaerung: `1 − ${anz[k]}/${N} = ${N - anz[k]}/${N} ≈ ${zahl(1 - pK)}.` }
        ]
      };
    }
  },
  {
    id: "verteilung", sitzung: 3, icon: "📶", titel: "Verteilungsfunktion F(x) und Tabellen",
    schema: [
      "**Summe aller P(X = xᵢ) = 1** → fehlende Wahrscheinlichkeit = 1 − Summe der anderen.",
      "**F(xₖ) = F(xₖ₋₁) + P(X = xₖ)** – aufsummieren, beim größten Wert ist F = 1.",
      "Rückwärts: **P(X = xₖ) = F(xₖ) − F(xₖ₋₁)**.",
      "**P(X ≤ x) = F(x)**, **P(X > xₖ) = 1 − F(xₖ)**."
    ],
    neu() {
      const k = rnd(4, 5);
      const x = realisationen(k, -5, 20);
      const pw = wkeiten(k);
      const F = pw.map((_, i) => summe(pw.slice(0, i + 1)));
      const rueck = Math.random() < 0.4;
      const loch = rnd(0, k - 1);
      const zeilen = x.map((xi, i) => [zahl(xi), rueck ? "?" : i === loch ? "?" : zahl(pw[i], 2), rueck ? zahl(F[i], 2) : "?"]);
      const j = rnd(0, k - 2);
      const schritte = rueck
        ? [
            ...x.map((xi, i) => ({ frage: `P(X = ${zahl(xi)}) = ?`, wert: pw[i], stellen: 2, erklaerung: i ? `F(${zahl(xi)}) − F(${zahl(x[i - 1])}) = ${zahl(F[i], 2)} − ${zahl(F[i - 1], 2)} = ${zahl(pw[i], 2)}.` : `Beim kleinsten Wert ist P(X = ${zahl(xi)}) = F(${zahl(xi)}) = ${zahl(pw[0], 2)}.` })),
            { frage: `P(X > ${zahl(x[j])}) = ?`, wert: 1 - F[j], stellen: 2, erklaerung: `1 − F(${zahl(x[j])}) = 1 − ${zahl(F[j], 2)} = ${zahl(1 - F[j], 2)}.` }
          ]
        : [
            { frage: `Fehlende Wahrscheinlichkeit P(X = ${zahl(x[loch])}) = ?`, wert: pw[loch], stellen: 2, erklaerung: `1 − (${pw.filter((_, i) => i !== loch).map(v => zahl(v, 2)).join(" + ")}) = ${zahl(pw[loch], 2)}.` },
            ...x.map((xi, i) => ({ frage: `F(${zahl(xi)}) = P(X ≤ ${zahl(xi)}) = ?`, wert: F[i], stellen: 2, erklaerung: i ? `F(${zahl(x[i - 1])}) + P(X = ${zahl(xi)}) = ${zahl(F[i - 1], 2)} + ${zahl(pw[i], 2)} = ${zahl(F[i], 2)}.` : `F(${zahl(xi)}) = P(X = ${zahl(xi)}) = ${zahl(pw[0], 2)}.` })),
            { frage: `P(X > ${zahl(x[j])}) = ?`, wert: 1 - F[j], stellen: 2, erklaerung: `1 − F(${zahl(x[j])}) = 1 − ${zahl(F[j], 2)} = ${zahl(1 - F[j], 2)}.` }
          ];
      return {
        text: rueck ? "Gegeben ist die Verteilungsfunktion. Rechne die Wahrscheinlichkeiten zurück." : "Vervollständige die Tabelle: zuerst die fehlende Wahrscheinlichkeit, dann die Verteilungsfunktion.",
        tabelle: { kopf: ["x", "P(X = x)", "F(x)"], zeilen },
        schritte
      };
    }
  },
  {
    id: "erwartung", sitzung: 3, icon: "⚖️", titel: "Erwartungswert E(X)",
    schema: [
      "**(1)** Tabelle mit xᵢ und P(X = xᵢ) aufstellen (Summe = 1).",
      "**(2)** Für jede Zeile **pᵢ · xᵢ** bilden.",
      "**(3)** Alle Produkte addieren: **E(X) = Σ pᵢ · xᵢ**.",
      "Deutung: Wert, den man **auf lange Sicht im Mittel** erwartet (nur bei metrischen ZV sinnvoll)."
    ],
    neu() {
      const spiel = Math.random() < 0.5;
      const k = spiel ? 5 : rnd(4, 5);
      const x = spiel ? [-2, -1, 0, 1, 2] : realisationen(k, -3, 12);
      const pw = wkeiten(k);
      const prod = x.map((xi, i) => xi * pw[i]);
      const E = summe(prod);
      const schritte = [
        ...x.map((xi, i) => ({ frage: `p · x für x = ${zahl(xi)}`, wert: prod[i], stellen: 2, erklaerung: `${zahl(pw[i], 2)} · ${minus(xi)} = ${zahl(prod[i], 2)}` })),
        { frage: "E(X) = ?", wert: E, stellen: 2, toleranz: 0.011, erklaerung: `Summe der Produkte: ${prod.map(v => zahl(v, 2)).join(" + ")} = ${zahl(E, 2)}.` }
      ];
      if (spiel) schritte.push({
        frage: "Lohnt sich das Mitspielen auf lange Sicht?", optionen: ["ja", "nein", "weder noch"], loesung: E > 0 ? "ja" : E < 0 ? "nein" : "weder noch",
        erklaerung: E > 0 ? `Ja: Im Mittel gewinnt man ${zahl(E, 2)} Bonbons pro Runde.` : E < 0 ? `Nein: Im Mittel verliert man ${zahl(-E, 2)} Bonbons pro Runde.` : "Im Mittel gewinnt und verliert man nichts."
      });
      return {
        text: spiel ? "Glücksrad mit Bonbons: X = Anzahl gewonnener (+) bzw. abzugebender (−) Bonbons pro Runde." : "Gegeben ist die Wahrscheinlichkeitsverteilung einer metrischen Zufallsvariable X.",
        tabelle: { kopf: ["x", "P(X = x)"], zeilen: x.map((xi, i) => [zahl(xi), zahl(pw[i], 2)]) },
        schritte
      };
    }
  },
  {
    id: "varianz", sitzung: 3, icon: "📏", titel: "Varianz und Standardabweichung",
    schema: [
      "**(1)** Erst **μ = E(X) = Σ pᵢ · xᵢ** berechnen.",
      "**(2)** Abweichungen **(xᵢ − μ)**, **(3)** quadrieren, **(4)** mit **pᵢ** gewichten.",
      "**(5)** Addieren: **Var(X) = Σ pᵢ · (xᵢ − μ)²**.",
      "**σ = √Var(X)**."
    ],
    neu() {
      const k = rnd(3, 4);
      const x = realisationen(k, 0, 10);
      const pw = wkeiten(k, 10);
      const E = summe(x.map((xi, i) => xi * pw[i]));
      const terme = x.map((xi, i) => pw[i] * (xi - E) ** 2);
      const V = summe(terme);
      return {
        text: "Gegeben ist die Wahrscheinlichkeitsverteilung von X. Berechne Erwartungswert, Varianz und Standardabweichung.",
        tabelle: { kopf: ["x", "P(X = x)"], zeilen: x.map((xi, i) => [String(xi), zahl(pw[i], 1)]) },
        schritte: [
          { frage: "μ = E(X) = ?", wert: E, stellen: 2, erklaerung: `${x.map((xi, i) => `${zahl(pw[i], 1)} · ${zahl(xi)}`).join(" + ")} = ${zahl(E, 2)}` },
          ...x.map((xi, i) => ({ frage: `p · (x − μ)² für x = ${zahl(xi)}`, wert: terme[i], stellen: 3, toleranz: 0.006, erklaerung: `${zahl(pw[i], 1)} · (${zahl(xi)} − ${zahl(E, 2)})² = ${zahl(pw[i], 1)} · ${zahl((xi - E) ** 2, 4)} = ${zahl(terme[i], 4)}` })),
          { frage: "Var(X) = ?", wert: V, stellen: 3, toleranz: 0.015, erklaerung: `Summe: ${terme.map(v => zahl(v, 3)).join(" + ")} ≈ ${zahl(V, 3)}.` },
          { frage: "σ = ?", wert: Math.sqrt(V), stellen: 3, toleranz: 0.006, erklaerung: `σ = √${zahl(V, 3)} ≈ ${zahl(Math.sqrt(V), 3)}.` }
        ]
      };
    }
  },
  {
    id: "gleich", sitzung: 4, icon: "🟰", titel: "Gleichverteilung U(m)",
    schema: [
      "m mögliche Realisationen, alle mit **P(X = xᵢ) = 1/m** → **X ~ U(m)**.",
      "Nur wenn die Realisationen **genau 1, 2, …, m** sind: **E(X) = (m + 1)/2**, **Var(X) = (m² − 1)/12**.",
      "Andere Realisationen (z. B. 10, 20, …): über eine **Transformation** (E(b·X) = b·E(X), Var(b·X) = b²·Var(X)) oder die allgemeine Formel."
    ],
    neu() {
      const m = rnd(3, 12);
      const b = Math.random() < 0.3 ? wahl([2, 5, 10]) : 1;
      const E = b * (m + 1) / 2, V = b * b * (m * m - 1) / 12;
      const real = b === 1 ? `1, 2, …, ${m}` : `${b}, ${2 * b}, …, ${m * b}`;
      const schritte = [
        { frage: "m = ?", wert: m, stellen: 0, erklaerung: `Es gibt ${m} gleich wahrscheinliche Realisationen.` },
        { frage: "P(X = x) für jede Realisation = ?", wert: 1 / m, stellen: 3, erklaerung: `1/m = 1/${m} ≈ ${zahl(1 / m)}.` }
      ];
      if (b === 1) schritte.push(
        { frage: "E(X) = ?", wert: E, stellen: 2, erklaerung: `(m + 1)/2 = (${m} + 1)/2 = ${zahl(E, 2)}.` },
        { frage: "Var(X) = ?", wert: V, stellen: 3, erklaerung: `(m² − 1)/12 = (${m * m} − 1)/12 = ${m * m - 1}/12 ≈ ${zahl(V)}.` });
      else schritte.push(
        { frage: "Welcher Faktor b macht aus 1, 2, …, m diese Realisationen?", wert: b, stellen: 0, erklaerung: `X = ${b} · U mit U ~ U(${m}).` },
        { frage: "E(X) = ?", wert: E, stellen: 2, erklaerung: `E(U) = (${m} + 1)/2 = ${zahl((m + 1) / 2, 2)}; E(X) = ${b} · ${zahl((m + 1) / 2, 2)} = ${zahl(E, 2)}.` },
        { frage: "Var(X) = ?", wert: V, stellen: 3, toleranz: 0.02, erklaerung: `Var(U) = (${m * m} − 1)/12 ≈ ${zahl((m * m - 1) / 12)}; Var(X) = ${b}² · ${zahl((m * m - 1) / 12)} ≈ ${zahl(V)}.` });
      return {
        text: `Ein Glücksrad hat ${m} gleich große Felder mit den Zahlen **${real}**. X = gedrehte Zahl.`,
        schritte
      };
    }
  },
  {
    id: "bernoulli", sitzung: 4, icon: "🪙", titel: "Bernoulli-Verteilung Bin(1, p₁)",
    schema: [
      "**Zielereignis = 1**, alles andere = 0.",
      "**p₁ = P(X = 1)**, P(X = 0) = 1 − p₁ → **X ~ Bin(1, p₁)**.",
      "**E(X) = p₁**, **Var(X) = p₁ · (1 − p₁)**."
    ],
    neu() {
      let text, p1, erk;
      const art = rnd(0, 2);
      if (art === 0) {
        const N = wahl([20, 40, 50, 100, 200]), g = rnd(1, N / 2);
        p1 = g / N; text = `In einer Losbude sind **${g} Gewinne unter ${N} Losen**. X = 1 bei Gewinn, 0 sonst.`; erk = `${g}/${N} = ${zahl(p1, 4)}`;
      } else if (art === 1) {
        const t = rnd(2, 6);
        p1 = (7 - t) / 6; text = `Ein fairer Würfel wird geworfen. Zielereignis: **Augenzahl ${t} oder höher**.`; erk = `${7 - t} günstige von 6 Augenzahlen: ${7 - t}/6 ≈ ${zahl(p1, 4)}`;
      } else {
        const r = rnd(1, 9), n = rnd(1, 9);
        p1 = r / (r + n); text = `In einer Urne liegen **${r} rote und ${n} schwarze Kugeln**. Zielereignis: rot.`; erk = `${r}/${r + n} ≈ ${zahl(p1, 4)}`;
      }
      return {
        text,
        schritte: [
          { frage: "p₁ = ?", wert: p1, stellen: 3, erklaerung: erk + "." },
          { frage: "P(X = 0) = ?", wert: 1 - p1, stellen: 3, erklaerung: `1 − p₁ ≈ ${zahl(1 - p1)}.` },
          { frage: "E(X) = ?", wert: p1, stellen: 3, erklaerung: `E(X) = p₁ ≈ ${zahl(p1)}.` },
          { frage: "Var(X) = ?", wert: p1 * (1 - p1), stellen: 3, toleranz: 0.002, erklaerung: `p₁ · (1 − p₁) ≈ ${zahl(p1)} · ${zahl(1 - p1)} ≈ ${zahl(p1 * (1 - p1), 4)}.` }
        ]
      };
    }
  },
  {
    id: "transformation", sitzung: 4, icon: "↔️", titel: "Transformation: Addition und Multiplikation",
    schema: [
      "**Addition:** E(X + a) = E(X) + a, **Var(X + a) = Var(X)** (Abstände bleiben).",
      "**Multiplikation:** E(b·X) = b·E(X), **Var(b·X) = b²·Var(X)** – nicht b·Var!",
      "**Division:** wie Multiplikation mit 1/c: E(X/c) = E(X)/c, **Var(X/c) = Var(X)/c²**."
    ],
    neu() {
      const E = rnd(-20, 80) / 10, V = rnd(50, 900) / 100;
      const arten = mische(["plus", "minus", "mal", "durch"]).slice(0, 2);
      const schritte = arten.flatMap((art, n) => {
        const Y = `Y${n + 1}`;
        if (art === "plus") { const a = rnd(2, 25); return [
          { frage: `${Y} = X + ${a}: E(${Y}) = ?`, wert: E + a, stellen: 2, erklaerung: `E(X) + ${a} = ${zahl(E, 2)} + ${a} = ${zahl(E + a, 2)}.` },
          { frage: `Var(${Y}) = ?`, wert: V, stellen: 2, erklaerung: `Addition ändert die Varianz nicht: ${zahl(V, 2)}.` }]; }
        if (art === "minus") { const a = rnd(2, 15); return [
          { frage: `${Y} = X − ${a}: E(${Y}) = ?`, wert: E - a, stellen: 2, erklaerung: `${zahl(E, 2)} − ${a} = ${zahl(E - a, 2)}.` },
          { frage: `Var(${Y}) = ?`, wert: V, stellen: 2, erklaerung: `Subtraktion ändert die Varianz nicht: ${zahl(V, 2)}.` }]; }
        if (art === "mal") { const b = wahl([2, 3, 4, 5, 0.5, 1.5]); return [
          { frage: `${Y} = ${zahl(b)} · X: E(${Y}) = ?`, wert: b * E, stellen: 2, erklaerung: `${zahl(b)} · ${minus(E)} = ${zahl(b * E, 2)}.` },
          { frage: `Var(${Y}) = ?`, wert: b * b * V, stellen: 3, toleranz: 0.006, erklaerung: `${zahl(b)}² · ${zahl(V, 2)} = ${zahl(b * b)} · ${zahl(V, 2)} = ${zahl(b * b * V)}.` }]; }
        const c = wahl([2, 3, 4, 5, 10]); return [
          { frage: `${Y} = X / ${c}: E(${Y}) = ?`, wert: E / c, stellen: 3, erklaerung: `${zahl(E, 2)} / ${c} ≈ ${zahl(E / c)}.` },
          { frage: `Var(${Y}) = ?`, wert: V / (c * c), stellen: 3, toleranz: 0.002, erklaerung: `${zahl(V, 2)} / ${c}² = ${zahl(V, 2)} / ${c * c} ≈ ${zahl(V / (c * c))}.` }];
      });
      return { text: `Für X gilt **E(X) = ${zahl(E, 2)}** und **Var(X) = ${zahl(V, 2)}**.`, schritte };
    }
  },
  {
    id: "linear", sitzung: 4, icon: "🔁", titel: "Lineare Transformation b·X + a und b·(X + a)",
    schema: [
      "**Y = b·X + a:** E(Y) = b·E(X) + a, Var(Y) = b²·Var(X).",
      "**Y = b·(X + a):** E(Y) = b·E(X) + b·a, Var(Y) = b²·Var(X).",
      "**Rückwärts arbeiten:** die äußerste Operation zuerst auflösen.",
      "Die Addition ändert die Varianz nie."
    ],
    neu() {
      const kontext = Math.random() < 0.3;
      if (kontext) {
        const max = wahl([40, 50, 60, 80, 120]), E = rnd(Math.round(max * 0.4), Math.round(max * 0.8)), sd = rnd(3, 12);
        const b = 100 / max;
        return {
          text: `Punkte X in einer Klausur (Höchstpunktzahl ${max}): **E(X) = ${E}**, **Var(X) = ${sd * sd}**. Die Punkte werden in Prozent umgerechnet: **Y = X / ${max} · 100**.`,
          schritte: [
            { frage: "Mit welchem Faktor b wird X multipliziert?", wert: b, stellen: 3, erklaerung: `100 / ${max} ≈ ${zahl(b)}, also Y = ${zahl(b)} · X.` },
            { frage: "E(Y) = ?", wert: b * E, stellen: 2, toleranz: Math.max(0.02, 0.002 * b * E), erklaerung: `${zahl(b)} · ${E} ≈ ${zahl(b * E, 2)} %.` },
            { frage: "Var(Y) = ?", wert: b * b * sd * sd, stellen: 2, toleranz: Math.max(0.05, 0.004 * b * b * sd * sd), erklaerung: `${zahl(b)}² · ${sd * sd} ≈ ${zahl(b * b)} · ${sd * sd} ≈ ${zahl(b * b * sd * sd, 2)}.` }
          ]
        };
      }
      const E = rnd(10, 60) / 10, V = rnd(100, 600) / 100;
      const b = wahl([2, 3, 4, 0.5]), a = rnd(1, 12) * wahl([1, 1, -1]);
      const klammer = Math.random() < 0.5;
      const aT = a < 0 ? `− ${-a}` : `+ ${a}`;
      const formel = klammer ? `Y = ${zahl(b)} · (X ${aT})` : `Y = ${zahl(b)} · X ${aT}`;
      const EY = klammer ? b * (E + a) : b * E + a;
      return {
        text: `Für X gilt **E(X) = ${zahl(E, 2)}** und **Var(X) = ${zahl(V, 2)}**. Es wird transformiert: **${formel}**.`,
        schritte: [
          { frage: "Welche Operation wird beim Berechnen zuerst aufgelöst?", optionen: ["die Multiplikation", "die Addition/Subtraktion"], loesung: klammer ? "die Multiplikation" : "die Addition/Subtraktion", erklaerung: klammer ? "Äußerste Operation ist ·b: E(Y) = b · E(X + a)." : "Äußerste Operation ist ±a: E(Y) = E(b·X) + a." },
          { frage: "E(Y) = ?", wert: EY, stellen: 2, erklaerung: klammer ? `${zahl(b)} · (${zahl(E, 2)} ${aT}) = ${zahl(b)} · ${minus(E + a)} = ${zahl(EY, 2)}` : `${zahl(b)} · ${zahl(E, 2)} ${aT} = ${zahl(b * E, 2)} ${aT} = ${zahl(EY, 2)}` },
          { frage: "Var(Y) = ?", wert: b * b * V, stellen: 3, toleranz: 0.006, erklaerung: `b² · Var(X) = ${zahl(b * b)} · ${zahl(V, 2)} = ${zahl(b * b * V)}; die Addition ändert nichts.` }
        ]
      };
    }
  },
  {
    id: "z", sitzung: 4, icon: "🎯", titel: "z-Transformation",
    schema: [
      "**Z = (X − μ) / σ**: (1) Erwartungswert abziehen, (2) durch die Standardabweichung teilen.",
      "Erst **σ = √Var(X)** bestimmen, wenn nur die Varianz gegeben ist.",
      "Immer gilt **E(Z) = 0** und **Var(Z) = 1**."
    ],
    neu() {
      const sigma = wahl([1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12]);
      const mu = rnd(5, 60) + wahl([0, 0.5]);
      const xs = [mu + rnd(-25, 25) / 10 * sigma, mu + rnd(-25, 25) / 10 * sigma].map(x => runde(x, 1));
      const schritte = [
        { frage: "σ = ?", wert: sigma, stellen: 2, erklaerung: `σ = √${zahl(sigma * sigma, 2)} = ${zahl(sigma, 2)}.` },
        ...xs.map(x => ({ frage: `z-Wert für x = ${zahl(x, 1)}`, wert: (x - mu) / sigma, stellen: 3, toleranz: 0.006, erklaerung: `(${zahl(x, 1)} − ${zahl(mu, 1)}) / ${zahl(sigma, 2)} = ${zahl(x - mu, 2)} / ${zahl(sigma, 2)} ≈ ${zahl((x - mu) / sigma)}` })),
        wahl([
          { frage: "E(Z) = ?", wert: 0, stellen: 0, erklaerung: "Jede z-transformierte Variable hat E(Z) = 0." },
          { frage: "Var(Z) = ?", wert: 1, stellen: 0, erklaerung: "Jede z-transformierte Variable hat Var(Z) = 1." }
        ])
      ];
      return { text: `Für X gilt **E(X) = ${zahl(mu, 1)}** und **Var(X) = ${zahl(sigma * sigma, 2)}**. Berechne die z-Werte.`, schritte };
    }
  },
  {
    id: "pfade", sitzung: 5, icon: "🌳", titel: "Mehrstufige Zufallsprozesse: Pfadregeln",
    schema: [
      "**Pfadmultiplikationsregel:** Wahrscheinlichkeiten entlang eines Pfades **multiplizieren**.",
      "**Ohne Zurücklegen** ändern sich die Wahrscheinlichkeiten nach jedem Zug.",
      "**Pfadadditionsregel:** Wahrscheinlichkeiten aller Ergebnisfolgen, die zum Zufallsereignis gehören, **addieren**.",
      "Bei „mindestens ein“ hilft oft das **Gegenereignis**: 1 − P(keins)."
    ],
    neu() {
      if (Math.random() < 0.4) {
        const felder = wahl([8, 10]);
        const anz = wkeiten(3, felder).map(x => Math.round(x * felder));
        const x = realisationen(3, 1, 9);
        const [i, j] = mische([0, 1, 2]);
        const gleich = summe(anz.map(a => (a / felder) ** 2));
        const br = a => `${a}/${felder}`;
        return {
          text: `Ein Glücksrad mit **${felder} gleich großen Feldern** wird **zweimal hintereinander** gedreht.`,
          tabelle: { kopf: ["Zahl", "Anzahl der Felder"], zeilen: x.map((v, n) => [String(v), String(anz[n])]) },
          schritte: [
            { frage: `P(erst ${x[i]}, dann ${x[j]}) = ?`, wert: anz[i] * anz[j] / felder ** 2, stellen: 4, toleranz: tolP(anz[i] * anz[j] / felder ** 2), erklaerung: `Entlang des Pfades multiplizieren: ${br(anz[i])} · ${br(anz[j])} = ${anz[i] * anz[j]}/${felder ** 2} ${gl(anz[i] * anz[j] / felder ** 2, 4)}.` },
            { frage: "Wie viele Ergebnisfolgen gehören zu „zweimal die gleiche Zahl“?", wert: 3, stellen: 0, erklaerung: `${x.map(v => `(${v}, ${v})`).join(", ")}: 3 Ergebnisfolgen.` },
            { frage: "P(zweimal die gleiche Zahl) = ?", wert: gleich, stellen: 4, toleranz: tolP(gleich), erklaerung: `Pfade addieren: ${anz.map(a => `${br(a)} · ${br(a)}`).join(" + ")} = ${summe(anz.map(a => a * a))}/${felder ** 2} ${gl(gleich, 4)}.` },
            { frage: "P(zwei verschiedene Zahlen) = ?", wert: 1 - gleich, stellen: 4, toleranz: tolP(1 - gleich), erklaerung: `Gegenereignis: 1 − ${zahl(gleich, 4)} = ${zahl(1 - gleich, 4)}.` }
          ]
        };
      }
      const ohne = Math.random() < 0.6;
      const r = rnd(3, 6), s = rnd(3, 6), N = r + s;
      const folge = wahl([["rot", "rot", "schwarz"], ["rot", "schwarz", "rot"], ["schwarz", "rot", "rot"]]);
      const pfad = f => {
        let a = r, b = s, n = N, w = 1; const teile = [];
        for (const farbe of f) {
          const g = farbe === "rot" ? a : b;
          teile.push(`${g}/${n}`); w *= g / n;
          if (ohne) { if (farbe === "rot") a--; else b--; n--; }
        }
        return { w, weg: teile.join(" · ") };
      };
      const eins = pfad(folge), keine = pfad(["schwarz", "schwarz", "schwarz"]);
      return {
        text: `In einer Urne liegen **${r} rote und ${s} schwarze Kugeln**. Es wird **dreimal ${ohne ? "ohne" : "mit"} Zurücklegen** gezogen.`,
        schritte: [
          { frage: `P(${folge.join(", ")}) in genau dieser Reihenfolge = ?`, wert: eins.w, stellen: 4, toleranz: tolP(eins.w), erklaerung: `${eins.weg} ${gl(eins.w, 4)}.${ohne ? " Nach jedem Zug liegt eine Kugel weniger in der Urne." : " Die Kugel kommt zurück, die Wahrscheinlichkeiten bleiben gleich."}` },
          { frage: "Wie viele Ergebnisfolgen enthalten genau zweimal rot?", wert: 3, stellen: 0, erklaerung: "(r r s), (r s r), (s r r): 3 Ergebnisfolgen." },
          { frage: "P(genau zweimal rot) = ?", wert: 3 * eins.w, stellen: 4, toleranz: tolP(3 * eins.w), erklaerung: `Alle drei Pfade sind gleich wahrscheinlich: 3 · ${zahl(eins.w, 4)} ${gl(3 * eins.w, 4)}.` },
          { frage: "P(keine rote Kugel) = ?", wert: keine.w, stellen: 4, toleranz: tolP(keine.w), erklaerung: `${keine.weg} ${gl(keine.w, 4)}.` },
          { frage: "P(mindestens eine rote Kugel) = ?", wert: 1 - keine.w, stellen: 4, toleranz: tolP(1 - keine.w), erklaerung: `Gegenereignis von „keine rote Kugel“: 1 − ${zahl(keine.w, 4)} = ${zahl(1 - keine.w, 4)}.` }
        ]
      };
    }
  },
  {
    id: "zusammengesetzt", sitzung: 5, icon: "🧩", titel: "Zusammengesetzte Zufallsvariablen: Verteilung bestimmen",
    schema: [
      "Alle **Realisationsfolgen (x₁, x₂)** aufschreiben.",
      "Auf jede Folge die **Funktion** anwenden (z. B. Summe oder Maximum) → Realisationen von Y.",
      "P(x₁, x₂) = P(X₁ = x₁) · P(X₂ = x₂).",
      "**P(Y = y)**: Wahrscheinlichkeiten aller Folgen addieren, die zu y führen."
    ],
    neu() {
      const m = rnd(3, 4);
      const gleich = Math.random() < 0.5;
      const pw = gleich ? Array(m).fill(1 / m) : wkeiten(m, 10);
      const max = Math.random() < 0.35;
      const f = (a, b) => (max ? Math.max(a, b) : a + b);
      const folgen = [];
      for (let a = 1; a <= m; a++) for (let b = 1; b <= m; b++) folgen.push({ a, b, y: f(a, b), w: pw[a - 1] * pw[b - 1] });
      const ys = [...new Set(folgen.map(x => x.y))].sort((a, b) => a - b);
      const [y1, y2] = mische(ys).slice(0, 2).sort((a, b) => a - b);
      const von = y => folgen.filter(x => x.y === y);
      const P = y => summe(von(y).map(x => x.w));
      const liste = y => von(y).map(x => `(${x.a}, ${x.b})`).join(", ");
      const weg = y => gleich ? `${von(y).length}/${m * m} ${gl(P(y), 4)}` : `${von(y).map(x => `${zahl(pw[x.a - 1], 1)} · ${zahl(pw[x.b - 1], 1)}`).join(" + ")} = ${zahl(P(y), 4)}`;
      return {
        text: (gleich ? `Ein Glücksrad hat **${m} gleich große Felder** mit den Zahlen 1 bis ${m}.` : "Ein Glücksrad zeigt die Zahlen mit den Wahrscheinlichkeiten in der Tabelle.")
          + ` Es wird **zweimal** gedreht (X₁ und X₂). **Y = ${max ? "die größere der beiden Zahlen (Maximum; bei gleichen Zahlen diese Zahl)" : "Summe der beiden Zahlen"}**.`,
        tabelle: gleich ? null : { kopf: ["x", "P(X = x)"], zeilen: pw.map((w, i) => [String(i + 1), zahl(w, 1)]) },
        schritte: [
          { frage: "Wie viele Realisationsfolgen (x₁, x₂) gibt es?", wert: m * m, stellen: 0, erklaerung: `${m} · ${m} = ${m * m}.` },
          { frage: "Wie viele verschiedene Realisationen hat Y?", wert: ys.length, stellen: 0, erklaerung: `Y kann ${ys.join(", ")} sein, also ${ys.length} Realisationen.` },
          { frage: `Wie viele Realisationsfolgen führen zu Y = ${y2}?`, wert: von(y2).length, stellen: 0, erklaerung: `${liste(y2)}.` },
          { frage: `P(Y = ${y2}) = ?`, wert: P(y2), stellen: 4, toleranz: tolP(P(y2)), erklaerung: `${weg(y2)}.` },
          { frage: `P(Y = ${y1}) = ?`, wert: P(y1), stellen: 4, toleranz: tolP(P(y1)), erklaerung: `${liste(y1)}: ${weg(y1)}.` }
        ]
      };
    }
  },
  {
    id: "summen", sitzung: 5, icon: "➕", titel: "n · X oder X₁ + … + Xₙ? E und Var vergleichen",
    schema: [
      "**n · X** (eine ZV vervielfachen): E = n · μ, **Var = n² · σ²**.",
      "**X₁ + … + Xₙ** (n unabhängige, identische ZVen addieren): E = n · μ, **Var = n · σ²**.",
      "Der Erwartungswert ist gleich, die Varianz nicht.",
      "Ist X ~ U(m) mit den Werten 1 bis m: erst E(X) = (m + 1)/2 und Var(X) = (m² − 1)/12."
    ],
    neu() {
      const n = rnd(2, 6);
      const rad = Math.random() < 0.5;
      const m = rnd(3, 10);
      const E = rad ? (m + 1) / 2 : rnd(10, 150) / 10;
      const V = rad ? (m * m - 1) / 12 : rnd(10, 120) / 10;
      const vT = zahl(V, 3);
      const fragen = [
        { was: "n", E: `E(Y₁) = ?`, V: `Var(Y₁) = ?` },
        { was: "s", E: `E(Y₂) = ?`, V: `Var(Y₂) = ?` }
      ];
      return {
        text: rad
          ? `Ein Glücksrad hat ${m} gleich große Felder mit den Zahlen 1 bis ${m}, X = gedrehte Zahl = Gewinn in Euro. **Dienstags** dreht man einmal und bekommt das **${n}-Fache** ausgezahlt (Y₁). **Mittwochs** dreht man **${n}-mal** und bekommt die **Summe** (Y₂).`
          : `Für X gilt **E(X) = ${zahl(E, 1)}** und **Var(X) = ${zahl(V, 1)}**. Verglichen werden **Y₁ = ${n} · X** und **Y₂ = ${n === 2 ? "X₁ + X₂" : `X₁ + … + X${"₀₁₂₃₄₅₆"[n]}`}** (unabhängig, alle wie X verteilt).`,
        schritte: [
          ...(rad ? [
            { frage: "E(X) = ?", wert: E, stellen: 2, erklaerung: `(m + 1)/2 = (${m} + 1)/2 = ${zahl(E, 2)}.` },
            { frage: "Var(X) = ?", wert: V, stellen: 3, erklaerung: `(m² − 1)/12 = ${m * m - 1}/12 ${gl(V, 3)}.` }
          ] : []),
          { frage: fragen[0].E, wert: n * E, stellen: 2, erklaerung: `${n} · ${zahl(E, 2)} = ${zahl(n * E, 2)}.` },
          { frage: fragen[0].V, wert: n * n * V, stellen: 2, toleranz: tolV(n * n * V), erklaerung: `Eine Variable wird vervielfacht: ${n}² · ${vT} = ${n * n} · ${vT} ${gl(n * n * V, 2, V)}.` },
          { frage: fragen[1].E, wert: n * E, stellen: 2, erklaerung: `${Array(n).fill(zahl(E, 2)).join(" + ")} = ${zahl(n * E, 2)}. Gleich wie bei Y₁.` },
          { frage: fragen[1].V, wert: n * V, stellen: 2, toleranz: tolV(n * V), erklaerung: `${n} unabhängige Variablen, die Varianzen werden addiert: ${n} · ${vT} ${gl(n * V, 2, V)}.` },
          { frage: "Welche Zufallsvariable streut stärker?", optionen: ["Y₁", "Y₂", "beide gleich"], loesung: "Y₁", erklaerung: `Var(Y₁) ${gl(n * n * V, 2)} ist ${n}-mal so groß wie Var(Y₂) ${gl(n * V, 2)}.` }
        ]
      };
    }
  },
  {
    id: "mittelwert", sitzung: 6, icon: "📊", titel: "Mittelwert X̄ von n Zufallsvariablen",
    schema: [
      "X̄ = 1/n · (X₁ + … + Xₙ) mit unabhängigen, identischen ZVen.",
      "**E(X̄) = μ**: gleich wie bei der einzelnen Variable.",
      "**Var(X̄) = σ²/n**: je größer n, desto kleiner die Varianz.",
      "Standardabweichung: √Var(X̄)."
    ],
    neu() {
      const n = wahl([2, 3, 4, 5, 8, 9, 10, 16, 20, 25]);
      const rad = Math.random() < 0.4;
      const m = rnd(4, 10);
      const E = rad ? (m + 1) / 2 : rnd(20, 500) / 10;
      const V = rad ? (m * m - 1) / 12 : rnd(4, 120);
      const f = wahl([2, 4]);
      const vT = zahl(V, 3);
      return {
        text: rad
          ? `Ein Glücksrad hat ${m} gleich große Felder mit den Zahlen 1 bis ${m}. Es wird **${n}-mal** gedreht, ausgezahlt wird der **Mittelwert X̄** der gedrehten Zahlen.`
          : `${n} unabhängige, identische Zufallsvariablen haben jeweils **E(X) = ${zahl(E, 1)}** und **Var(X) = ${zahl(V)}**. **X̄** ist ihr Mittelwert.`,
        schritte: [
          ...(rad ? [{ frage: "Var(X) einer einzelnen Drehung = ?", wert: V, stellen: 3, erklaerung: `(m² − 1)/12 = ${m * m - 1}/12 ${gl(V, 3)}.` }] : []),
          { frage: "E(X̄) = ?", wert: E, stellen: 2, erklaerung: `Wie bei der einzelnen Variable: ${rad ? `(${m} + 1)/2 = ` : ""}${zahl(E, 2)}.` },
          { frage: "Var(X̄) = ?", wert: V / n, stellen: 3, toleranz: Math.max(0.0015, 0.003 * V / n), erklaerung: `σ²/n = ${vT}/${n} ${gl(V / n, 3, V)}.` },
          { frage: "Standardabweichung von X̄ = ?", wert: Math.sqrt(V / n), stellen: 3, toleranz: Math.max(0.0015, 0.003 * Math.sqrt(V / n)), erklaerung: `√${zahl(V / n)} ${gl(Math.sqrt(V / n), 3)}.` },
          { frage: `Var(X̄), wenn man statt ${n} nun ${f * n} Variablen mittelt?`, wert: V / (f * n), stellen: 3, toleranz: Math.max(0.0015, 0.003 * V / (f * n)), erklaerung: `${vT}/${f * n} ${gl(V / (f * n), 3, V)}, also ${f === 2 ? "die Hälfte" : "ein Viertel"}.` }
        ]
      };
    }
  },
  {
    id: "binomial", sitzung: 6, icon: "🎰", titel: "Binomialverteilung: P(Y = y), E und Var",
    schema: [
      "**Y ~ Bin(n, p₁)**: n = Anzahl der Durchgänge, p₁ = Wahrscheinlichkeit für das Zielereignis.",
      "**Binomialkoeffizient** „n über y“ = n! / (y! · (n − y)!).",
      "**P(Y = y) = (n über y) · p₁ʸ · (1 − p₁)ⁿ⁻ʸ**.",
      "**E(Y) = n · p₁**, **Var(Y) = n · p₁ · (1 − p₁)**."
    ],
    neu() {
      const { n, q, text } = binomSituation(4, 8);
      const moeglich = Array.from({ length: n - 1 }, (_, i) => i + 1).filter(y => binP(n, q, y) >= 0.01);
      const y = wahl(moeglich);
      const k = ueber(n, y), w = binP(n, q, y), V = n * q * (1 - q);
      const kurz = Math.min(y, n - y);
      const oben = Array.from({ length: kurz }, (_, i) => n - i), unten = Array.from({ length: kurz }, (_, i) => kurz - i);
      return {
        text,
        schritte: [
          { frage: "p₁ = ?", wert: q, stellen: 4, toleranz: 0.0004, erklaerung: `Wahrscheinlichkeit für das Zielereignis in einem Durchgang: ${Math.abs(q - 1 / 6) < 1e-9 ? "1/6 ≈ " : ""}${zahl(q, 4)}. Also Y ~ Bin(${n}; ${zahl(q, 4)}).` },
          { frage: `Binomialkoeffizient „${n} über ${y}“ = ?`, wert: k, stellen: 0, erklaerung: `${n}! / (${y}! · ${n - y}!) = (${oben.join(" · ")}) / (${unten.join(" · ")}) = ${k}.` },
          { frage: `P(Y = ${y}) = ?`, wert: w, stellen: 4, toleranz: tolP(w), erklaerung: `${binWeg(n, q, y)}.` },
          { frage: "E(Y) = ?", wert: n * q, stellen: 3, toleranz: 0.006, erklaerung: `${n} · ${zahl(q, 4)} ${gl(n * q, 3, q)}.` },
          { frage: "Var(Y) = ?", wert: V, stellen: 3, toleranz: 0.006, erklaerung: `${n} · ${zahl(q, 4)} · ${zahl(1 - q, 4)} ${gl(V, 3, q)}.` }
        ]
      };
    }
  },
  {
    id: "binomkum", sitzung: 6, icon: "🪜", titel: "Binomialverteilung: höchstens, mindestens, mehr als",
    schema: [
      "**Höchstens k:** P(Y ≤ k) = P(Y = 0) + … + P(Y = k).",
      "**Weniger als k:** ohne k selbst. **Mehr als k:** ohne k selbst. **Mindestens k:** mit k.",
      "Viele Summanden? Über das **Gegenereignis**: P(Y ≥ k) = 1 − P(Y ≤ k − 1)."
    ],
    neu() {
      let s;
      do s = binomSituation(4, 7); while (s.q > 0.7);
      const { n, q, text } = s;
      const k = rnd(1, 2);
      const ps = Array.from({ length: k + 1 }, (_, y) => binP(n, q, y));
      const F = summe(ps);
      const menge = (a, b) => `{${Array.from({ length: b - a + 1 }, (_, i) => a + i).join(", ")}}`;
      const mehr = Math.random() < 0.5;
      const ereignis = mehr ? `mehr als ${k}` : `mindestens ${k + 1}`;
      const unten = Math.random() < 0.5 ? `höchstens ${k}` : `weniger als ${k + 1}`;
      return {
        text: `${text} Es gilt Y ~ Bin(${n}; ${zahl(q, 4)}).`,
        schritte: [
          { frage: `Welche Realisationen gehören zu „${ereignis}“?`, optionen: [menge(k, n), menge(k + 1, n), menge(k + 2, n)], loesung: menge(k + 1, n), erklaerung: mehr ? `„Mehr als ${k}“ schließt ${k} nicht ein: ${menge(k + 1, n)}.` : `„Mindestens ${k + 1}“ schließt ${k + 1} ein: ${menge(k + 1, n)}.` },
          ...ps.map((w, y) => ({ frage: `P(Y = ${y}) = ?`, wert: w, stellen: 4, toleranz: tolP(w), erklaerung: `${binWeg(n, q, y)}.` })),
          { frage: `P(${unten}) = ?`, wert: F, stellen: 4, toleranz: tolP(F), erklaerung: `${menge(0, k)}: ${ps.map(p4).join(" + ")} ≈ ${p4(F)}.` },
          { frage: `P(${ereignis}) = ?`, wert: 1 - F, stellen: 4, toleranz: tolP(1 - F), erklaerung: `Gegenereignis von „höchstens ${k}“: 1 − ${p4(F)} = ${p4(1 - F)}.` }
        ]
      };
    }
  },
  {
    id: "dichte", sitzung: 7, icon: "▭", titel: "Dichtefunktion: Fläche = Wahrscheinlichkeit",
    schema: [
      "Die **Gesamtfläche** unter der Dichtefunktion ist **1**.",
      "Sind gleich lange Teilintervalle gleich wahrscheinlich, ist die Dichte ein **Rechteck**: Breite · Höhe = 1.",
      "**Intervallwahrscheinlichkeit = Fläche** unter der Dichte über dem Intervall.",
      "Bei stetigen Zufallsvariablen ist **P(X = x) = 0** für jeden einzelnen Wert."
    ],
    neu() {
      const { a, b, was, text } = wahl([
        () => { const b = wahl([10, 20, 25, 40, 50]); return { a: 0, b, was: "Minuten", text: `Die Wartezeit X auf einen Bus liegt zwischen **0 und ${b} Minuten**.` }; },
        () => { const b = wahl([130, 150, 175]); return { a: 50, b, was: "cm", text: `Ein Kind wächst gleichmäßig von **50 cm auf ${b} cm**. X ist die Größe zu einem zufälligen Zeitpunkt.` }; },
        () => { const b = wahl([100, 200, 250]); return { a: 0, b, was: "", text: `Ein Glücksrad hat keine Felder, sondern eine **stufenlose Skala von 0 bis ${b}**. X = angezeigter Wert.` }; }
      ])();
      const breite = b - a, hoehe = 1 / breite;
      const teil = () => a + rnd(1, 9) * breite / 10;
      const e = was ? " " + was : "";
      const x = teil();
      let u = teil(), o = teil();
      while (u === o) o = teil();
      if (u > o) [u, o] = [o, u];
      const punkt = teil();
      return {
        text: `${text} Gleich lange Teilintervalle sind immer gleich wahrscheinlich.`,
        schritte: [
          { frage: "Wie hoch ist die Dichtefunktion f(x) in diesem Bereich?", wert: hoehe, stellen: 4, erklaerung: `Die Fläche muss 1 sein: Höhe = 1/${breite} = ${zahl(hoehe, 4)}.` },
          { frage: `P(X ≤ ${zahl(x, 1)}${e}) = ?`, wert: (x - a) * hoehe, stellen: 3, erklaerung: `Fläche von ${a} bis ${zahl(x, 1)}: ${zahl(x - a, 1)} · ${zahl(hoehe, 4)} = ${zahl((x - a) * hoehe)}.` },
          { frage: `P(${zahl(u, 1)} ≤ X ≤ ${zahl(o, 1)}${e}) = ?`, wert: (o - u) * hoehe, stellen: 3, erklaerung: `(${zahl(o, 1)} − ${zahl(u, 1)}) · ${zahl(hoehe, 4)} = ${zahl(o - u, 1)} · ${zahl(hoehe, 4)} = ${zahl((o - u) * hoehe)}.` },
          { frage: `P(X = ${zahl(punkt, 1)}${e}) = ?`, wert: 0, stellen: 0, erklaerung: "Punktwahrscheinlichkeiten sind bei stetigen Zufallsvariablen immer 0. Der Wert der Dichte ist keine Wahrscheinlichkeit." }
        ]
      };
    }
  },
  {
    id: "phi", sitzung: 7, icon: "🔔", titel: "N(0, 1)-Tabelle ablesen: Wahrscheinlichkeiten",
    schema: [
      "**P(Z ≤ z) = Φ(z)**: Randspalte (Einer und Zehntel) + Randzeile (Hundertstel) = z.",
      "**P(Z ≥ z) = 1 − Φ(z)**.",
      "Negative Werte über die Symmetrie: **P(Z ≤ −z) = 1 − Φ(z)**, **P(Z ≥ −z) = Φ(z)**.",
      "Intervall: **Φ(zₒ) − Φ(zᵤ)**. Außerhalb: **Φ(zᵤ) + (1 − Φ(zₒ))**."
    ],
    neu() {
      const z = () => rnd(5, 290) / 100;
      const [a, b, c] = [z(), z(), z()];
      let u = z() * wahl([1, -1]), o = z();
      while (Math.abs(u - o) < 0.2) o = z();
      if (u > o) [u, o] = [o, u];
      const zwischen = runde(phi(o) - phi(u), 4);
      const aussen = runde(1 - zwischen, 4);
      const grenzen = [u, o].filter(x => x < 0).map(phiWeg).map(t => t + "; ").join("");
      return {
        text: "Z ist standardnormalverteilt: **Z ~ N(0, 1)**. Lies die Wahrscheinlichkeiten mit der Tabelle ab (4 Nachkommastellen).",
        tabelle: phiAusschnitt([a, b, c, u, o], 1),
        schritte: [
          { frage: `P(Z ≤ ${z2(a)}) = ?`, wert: phi(a), stellen: 4, erklaerung: `Direkt ablesen: ${phiWeg(a)}.` },
          { frage: `P(Z ≥ ${z2(b)}) = ?`, wert: runde(1 - phi(b), 4), stellen: 4, erklaerung: `1 − Φ(${z2(b)}) = 1 − ${p4(phi(b))} = ${p4(1 - phi(b))}.` },
          wahl([
            { frage: `P(Z ≤ ${z2(-c)}) = ?`, wert: phi(-c), stellen: 4, erklaerung: `Symmetrie: ${phiWeg(-c)}.` },
            { frage: `P(Z ≥ ${z2(-c)}) = ?`, wert: phi(c), stellen: 4, erklaerung: `Symmetrie: P(Z ≥ ${z2(-c)}) = P(Z ≤ ${z2(c)}) = ${phiWeg(c)}.` }
          ]),
          Math.random() < 0.65
            ? { frage: `P(${z2(u)} ≤ Z ≤ ${z2(o)}) = ?`, wert: zwischen, stellen: 4, erklaerung: `${grenzen}Φ(${z2(o)}) − Φ(${z2(u)}) = ${p4(phi(o))} − ${p4(phi(u))} = ${p4(zwischen)}.` }
            : { frage: `P(Z ≤ ${z2(u)} oder Z ≥ ${z2(o)}) = ?`, wert: aussen, stellen: 4, erklaerung: `${grenzen}Φ(${z2(u)}) + (1 − Φ(${z2(o)})) = ${p4(phi(u))} + ${p4(1 - phi(o))} = ${p4(aussen)}.` }
        ]
      };
    }
  },
  {
    id: "perzentil", sitzung: 8, icon: "🔎", titel: "Perzentile und Realisationsbereiche von N(0, 1)",
    schema: [
      "**p-Perzentil:** p **in den Zellen** der Tabelle suchen, das Perzentil an den **Rändern** ablesen.",
      "**p < 0,5:** 1 − p suchen und das Vorzeichen umdrehen (z̃ₚ = −z̃₁₋ₚ).",
      "**Symmetrisches Intervall** mit Wahrscheinlichkeit p: α = 1 − p liegt außerhalb, je **α/2** unten und oben.",
      "Obere Grenze = (1 − α/2)-Perzentil, untere Grenze = dasselbe mit Minus."
    ],
    neu() {
      const z = () => {
        for (;;) { const x = rnd(10, 240) / 100; if (PHI_TABELLE.flat().filter(v => v === phi(x)).length === 1) return x; }
      };
      const a = z(); let b = z(); while (b === a) b = z();
      const [P, g, warum] = wahl([
        [0.8, 1.28, "am nächsten liegt Φ(1,28) = 0,8997"],
        [0.9, 1.65, "0,95 liegt zwischen Φ(1,64) = 0,9495 und Φ(1,65) = 0,9505, die Vorlesung nimmt 1,65"],
        [0.95, 1.96, "Φ(1,96) = 0,9750"],
        [0.98, 2.33, "am nächsten liegt Φ(2,33) = 0,9901"],
        [0.99, 2.58, "0,995 liegt zwischen Φ(2,57) = 0,9949 und Φ(2,58) = 0,9951, die Vorlesung nimmt 2,58"]
      ]);
      const alpha = runde(1 - P, 4);
      return {
        text: "Z ist standardnormalverteilt: **Z ~ N(0, 1)**. Bestimme die Werte mit der Tabelle (2 Nachkommastellen).",
        tabelle: phiAusschnitt([a, b, g], 3),
        schritte: [
          { frage: `${p4(phi(a))}-Perzentil = ?`, wert: a, stellen: 2, erklaerung: `${p4(phi(a))} steht in der Zeile ${fest(Math.floor(hundertstel(a) / 10) / 10, 1)} und der Spalte ${fest(hundertstel(a) % 10 / 100, 2)}, also ${z2(a)}.` },
          { frage: `${p4(phi(-b))}-Perzentil = ?`, wert: -b, stellen: 2, erklaerung: `p < 0,5, also 1 − ${p4(phi(-b))} = ${p4(phi(b))} suchen: ${z2(b)}. Vorzeichen umdrehen: ${z2(-b)}.` },
          { frage: `Z soll mit Wahrscheinlichkeit ${zahl(P, 2)} in einem um 0 symmetrischen Intervall liegen. Wie groß ist dann die Wahrscheinlichkeit unterhalb der unteren Grenze?`, wert: alpha / 2, stellen: 3, erklaerung: `α = 1 − ${zahl(P, 2)} = ${zahl(alpha, 2)} liegt außerhalb, davon die Hälfte unten: ${zahl(alpha / 2)}.` },
          { frage: "Obere Grenze dieses Intervalls = ?", wert: g, stellen: 2, toleranz: 0.0101, erklaerung: `${zahl(1 - alpha / 2)}-Perzentil suchen: ${warum}. Intervall: [${z2(-g)}; ${z2(g)}].` }
        ]
      };
    }
  },
  {
    id: "normal", sitzung: 8, icon: "⛰️", titel: "Normalverteilung N(μ, σ²): mit z-Transformation rechnen",
    schema: [
      "In N(μ, σ²) steht die **Varianz**: erst **σ = √σ²**.",
      "Grenze transformieren: **z = (x − μ) / σ**, auf 2 Nachkommastellen runden.",
      "Wahrscheinlichkeit mit der **N(0, 1)-Tabelle** bestimmen: P(X ≤ x) = Φ(z), P(X ≥ x) = 1 − Φ(z).",
      "Intervall: **beide Grenzen** transformieren, dann Φ(zₒ) − Φ(zᵤ)."
    ],
    neu() {
      const { mu, sigma, was } = wahl([
        () => ({ mu: 100, sigma: 15, was: "Die IQ-Werte in der Bevölkerung" }),
        () => ({ mu: rnd(40, 70), sigma: wahl([8, 10, 12]), was: "Die Punktzahlen in einem Test" }),
        () => ({ mu: rnd(-20, 60), sigma: wahl([2, 3, 4, 5, 6]), was: "" }),
        () => ({ mu: 100 * rnd(5, 12), sigma: wahl([50, 100, 200]), was: "" })
      ])();
      const runder = sigma < 8 ? 1 : 0;
      const ziehe = () => {
        for (;;) {
          const x = runde(mu + rnd(-280, 280) / 100 * sigma, runder), z = (x - mu) / sigma;
          const rest = Math.abs(z * 100) % 1; // keine Werte direkt an der Rundungsgrenze
          if (Math.abs(z) >= 0.05 && (rest < 0.45 || rest > 0.55)) return { x, z, r: runde(Math.abs(z), 2) * Math.sign(z) };
        }
      };
      let A = ziehe(), B = ziehe();
      while (Math.abs(A.z - B.z) < 0.3) B = ziehe();
      if (A.x > B.x) [A, B] = [B, A];
      const X = v => zahl(v, runder);
      const zWeg = v => `(${X(v.x)} − ${minus(mu)}) / ${sigma} = ${zahl(v.x - mu, 1)} / ${sigma} ${Math.abs(v.z - v.r) < 1e-9 ? "=" : "≈"} ${z2(v.r)}.`;
      const zw = runde(phi(B.r) - phi(A.r), 4);
      return {
        text: `${was ? `${was} sind normalverteilt: ` : "Gegeben ist die Normalverteilung "}**X ~ N(${zahl(mu)}; ${sigma * sigma})**.`,
        tabelle: phiAusschnitt([A.r, B.r], 3),
        schritte: [
          { frage: "σ = ?", wert: sigma, stellen: 0, erklaerung: `√${sigma * sigma} = ${sigma}.` },
          { frage: `z-Wert für x = ${X(A.x)}`, wert: A.z, stellen: 2, erklaerung: zWeg(A) },
          { frage: `P(X ≤ ${X(A.x)}) = ?`, wert: phi(A.r), stellen: 4, erklaerung: `${phiWeg(A.r)}.` },
          { frage: `z-Wert für x = ${X(B.x)}`, wert: B.z, stellen: 2, erklaerung: zWeg(B) },
          { frage: `P(X ≥ ${X(B.x)}) = ?`, wert: runde(1 - phi(B.r), 4), stellen: 4, erklaerung: B.r < 0 ? `P(Z ≥ ${z2(B.r)}) = Φ(${z2(-B.r)}) = ${p4(phi(-B.r))}.` : `1 − Φ(${z2(B.r)}) = 1 − ${p4(phi(B.r))} = ${p4(1 - phi(B.r))}.` },
          { frage: `P(${X(A.x)} ≤ X ≤ ${X(B.x)}) = ?`, wert: zw, stellen: 4, erklaerung: `Φ(${z2(B.r)}) − Φ(${z2(A.r)}) = ${p4(phi(B.r))} − ${p4(phi(A.r))} = ${p4(zw)}.` }
        ]
      };
    }
  },
  {
    id: "sigma", sitzung: 8, icon: "🎚️", titel: "Sigma-Umgebungen der Normalverteilung",
    schema: [
      "Erst **σ = √σ²**, dann Grenzen **μ − kσ** und **μ + kσ**.",
      "Für jede Normalverteilung: **±1σ → 0,683**, **±2σ → 0,954**, **±3σ → 0,997**.",
      "Der Rest liegt wegen der Symmetrie **je zur Hälfte** unterhalb und oberhalb."
    ],
    neu() {
      const mu = rnd(0, 40) * 5, sigma = wahl([2, 3, 4, 5, 6, 8, 10, 12, 15]);
      const k = rnd(1, 3), innen = [0, 0.683, 0.954, 0.997][k];
      const rand = (1 - innen) / 2;
      const u = mu - k * sigma, o = mu + k * sigma;
      const oben = Math.random() < 0.5;
      return {
        text: `Ein Merkmal ist normalverteilt: **X ~ N(${mu}; ${sigma * sigma})**. Betrachtet wird die **${k}σ-Umgebung** um den Erwartungswert.`,
        schritte: [
          { frage: "σ = ?", wert: sigma, stellen: 0, erklaerung: `√${sigma * sigma} = ${sigma}.` },
          { frage: "Untere Grenze = ?", wert: u, stellen: 0, erklaerung: `${mu} − ${k} · ${sigma} = ${zahl(u)}.` },
          { frage: "Obere Grenze = ?", wert: o, stellen: 0, erklaerung: `${mu} + ${k} · ${sigma} = ${zahl(o)}.` },
          { frage: `P(${zahl(u)} < X < ${zahl(o)}) = ? (3 Nachkommastellen)`, wert: innen, stellen: 3, toleranz: 0.0011, erklaerung: `Für jede Normalverteilung liegen in der ${k}σ-Umgebung ${zahl(innen * 100, 1)} %: ${zahl(innen)}.` },
          { frage: oben ? `P(X ≥ ${zahl(o)}) = ?` : `P(X ≤ ${zahl(u)}) = ?`, wert: rand, stellen: 4, toleranz: 0.0006, erklaerung: `Außerhalb liegen 1 − ${zahl(innen)} = ${zahl(1 - innen)}, wegen der Symmetrie die Hälfte auf jeder Seite: ${zahl(rand, 4)}.` }
        ]
      };
    }
  }
];

export const RECHEN_FAECHER = { "Statistik 2": THEMEN };
export const hatRechnen = fach => !!RECHEN_FAECHER[fach];

// ---------- Kleiner Zähler pro Gerät ----------

const SCHLUESSEL = "la-rechnen";
function stand() { try { return JSON.parse(localStorage.getItem(SCHLUESSEL)) || {}; } catch { return {}; } }
function merke(thema, richtig, schritte) {
  const s = stand();
  const t = s[thema] || { aufgaben: 0, richtig: 0, schritte: 0 };
  t.aufgaben++; t.richtig += richtig; t.schritte += schritte;
  s[thema] = t;
  try { localStorage.setItem(SCHLUESSEL, JSON.stringify(s)); } catch {}
}

// ---------- Seiten ----------

const link = (fach, thema) => `#/rechnen/${encodeURIComponent(fach)}` + (thema ? `/${thema}` : "");

export function rechnenKachel(fach) {
  const n = THEMEN_VON(fach).length;
  return h("a", { class: "kachel rechnen-kachel", href: link(fach), title: "Rechenaufgaben mit immer neuen Zahlen" },
    h("span", { class: "kachel-icon", "aria-hidden": "true" }, "🧮"),
    h("span", { class: "kachel-text" }, h("strong", {}, "Extra-Übungsaufgaben"), h("small", {}, `Rechnen nach Schema · ${n} Themen · Zahlen immer neu`)));
}

const THEMEN_VON = fach => RECHEN_FAECHER[fach] || [];

export function rechnenUebersicht(fach) {
  const s = stand();
  const themen = THEMEN_VON(fach);
  const sitzungen = [...new Set(themen.map(t => t.sitzung))];
  return [
    h("a", { class: "zurueck", href: "#/" }, "← Übersicht"),
    h("h1", {}, "🧮 Extra-Übungsaufgaben ", h("small", { class: "klein" }, fach)),
    h("p", { class: "hinweis" }, "Hier rechnest du Schritt für Schritt nach dem Schema aus der Vorlesung. Die Zahlen sind bei jeder Aufgabe neu, damit du den Rechenweg lernst und nicht die Ergebnisse. Kommazahlen mit Komma oder Punkt, Brüche wie 6/30 gehen auch. Diese Übungen zählen nicht in „Kann ich“ und XP."),
    h("div", { class: "kacheln" }, h("a", { class: "kachel", href: link(fach, "mix") },
      h("span", { class: "kachel-icon", "aria-hidden": "true" }, "🔀"),
      h("span", { class: "kachel-text" }, h("strong", {}, "Gemischt"), h("small", {}, "Jede Aufgabe aus einem anderen Thema")))),
    sitzungen.map(nr => h("section", { class: "rechnen-gruppe" },
      h("h2", {}, `Sitzung ${nr}`),
      h("div", { class: "kacheln" }, themen.filter(t => t.sitzung === nr).map(t => {
        const st = s[t.id];
        const info = st ? `${st.aufgaben} gerechnet · ${Math.round((st.richtig / Math.max(1, st.schritte)) * 100)} % der Schritte richtig` : "Noch nicht geübt";
        return h("a", { class: "kachel", href: link(fach, t.id) },
          h("span", { class: "kachel-icon", "aria-hidden": "true" }, t.icon),
          h("span", { class: "kachel-text" }, h("strong", {}, t.titel), h("small", {}, info)));
      }))))
  ];
}

export function rechnenUeben(ziel, fach, themaId) {
  const themen = THEMEN_VON(fach);
  const mix = themaId === "mix";
  if (!themen.length || (!mix && !themen.some(t => t.id === themaId))) return false;
  const bilanz = { aufgaben: 0, richtig: 0, schritte: 0 };
  let letztes = null;

  const kopf = h("div", { class: "rechnen-kopf" });
  const buehne = h("div", {});
  fuelle(ziel, h("a", { class: "zurueck", href: link(fach) }, "← Alle Themen"), kopf, buehne);

  function zeichneKopf(thema) {
    fuelle(kopf,
      h("h1", {}, thema.icon, " ", thema.titel),
      h("p", { class: "hinweis" }, mix ? "Gemischt · " : "", `Sitzung ${thema.sitzung}`,
        bilanz.aufgaben ? ` · In dieser Runde: ${bilanz.aufgaben} Aufgaben, ${bilanz.richtig} von ${bilanz.schritte} Schritten richtig` : ""));
  }

  function neueAufgabe() {
    const thema = mix ? wahl(themen.filter(t => t !== letztes)) : themen.find(t => t.id === themaId);
    letztes = thema;
    zeichneKopf(thema);
    const a = thema.neu();
    let i = 0, richtig = 0;
    const liste = h("ol", { class: "rechen-schritte" });
    const fuss = h("div", { class: "rechen-fuss" });

    function zeigeSchritt() {
      const st = a.schritte[i];
      const zeile = h("li", { class: "rechen-schritt aktiv" });
      const ergebnis = h("div", { class: "rechen-ergebnis" });
      const gerundet = st.wert != null && Math.abs(st.wert - runde(st.wert, st.stellen)) > 1e-9;
      const frage = h("div", { class: "rechen-frage" }, fmt(st.frage), gerundet ? h("small", { class: "hinweis" }, ` (auf ${st.stellen} Nachkommastellen runden)`) : null);

      const fertig = (ok, deine) => {
        zeile.classList.remove("aktiv");
        zeile.classList.add(ok ? "ok" : "nok");
        if (ok) richtig++;
        fuelle(ergebnis,
          h("strong", { class: ok ? "gut" : "fehlerliste" }, ok ? "✓ Richtig" : `✗ Lösung: ${st.optionen ? st.loesung : zahl(st.wert, st.stellen)}`),
          !ok && deine != null ? h("span", { class: "hinweis" }, ` (deine Antwort: ${deine})`) : null,
          fmt(st.erklaerung, "div", "rechen-weg"));
        i++;
        if (i < a.schritte.length) zeigeSchritt();
        else abschliessen();
      };

      if (st.optionen) {
        const knoepfe = st.optionen.map(o => h("button", {
          type: "button", class: "chip", onclick: () => {
            knoepfe.forEach(k => { k.disabled = true; if (k.textContent === st.loesung) k.classList.add("richtig"); });
            if (o !== st.loesung) knoepfe.find(k => k.textContent === o).classList.add("falsch");
            fertig(o === st.loesung);
          }
        }, o));
        zeile.append(frage, h("div", { class: "rechen-wahl" }, knoepfe), ergebnis);
        liste.append(zeile);
        knoepfe[0].focus({ preventScroll: true });
      } else {
        const feld = h("input", { type: "text", inputmode: "decimal", autocomplete: "off", class: "text-feld rechen-feld", "aria-label": st.frage, placeholder: "Ergebnis" });
        const pruefen = () => {
          const v = leseZahl(feld.value);
          if (Number.isNaN(v)) { fuelle(ergebnis, h("span", { class: "hinweis" }, "Bitte eine Zahl eingeben, z. B. 0,35 oder 7/20.")); feld.focus(); return; }
          const tol = st.toleranz ?? (0.5 * 10 ** -st.stellen + 1e-9);
          const ok = Math.abs(v - st.wert) <= tol;
          feld.disabled = true; knopf.disabled = true;
          feld.classList.add(ok ? "richtig" : "falsch");
          fertig(ok, feld.value.trim());
        };
        const knopf = h("button", { type: "button", class: "knopf haupt", onclick: pruefen }, "Prüfen");
        feld.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); pruefen(); } });
        zeile.append(frage, h("div", { class: "rechen-eingabe" }, feld, knopf), ergebnis);
        liste.append(zeile);
        feld.focus({ preventScroll: true });
      }
      zeile.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    function abschliessen() {
      bilanz.aufgaben++; bilanz.richtig += richtig; bilanz.schritte += a.schritte.length;
      merke(thema.id, richtig, a.schritte.length);
      zeichneKopf(thema);
      const weiter = h("button", { type: "button", class: "knopf haupt gross", onclick: neueAufgabe }, "Nächste Aufgabe ▶");
      fuelle(fuss,
        h("div", { class: "ergebnis-zeile " + (richtig === a.schritte.length ? "voll" : richtig ? "teil" : "null") },
          `${richtig} von ${a.schritte.length} Schritten richtig`),
        weiter);
      weiter.focus({ preventScroll: true });
      fuss.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    fuelle(buehne,
      h("section", { class: "panel rechen-aufgabe" },
        fmt(a.text, "p", "rechen-text"),
        a.tabelle ? h("div", { class: "tabelle-rahmen" }, h("table", { class: "tabelle rechen-tabelle" + (a.tabelle.kopf.length > 6 ? " breit" : "") },
          a.tabelle.titel ? h("caption", {}, a.tabelle.titel) : null,
          h("thead", {}, h("tr", {}, a.tabelle.kopf.map(k => h("th", {}, k)))),
          h("tbody", {}, a.tabelle.zeilen.map(z => h("tr", {}, z.map(c => h("td", {}, c))))))) : null,
        h("details", { class: "rechen-schema" }, h("summary", {}, "📋 Schema anzeigen"),
          h("ol", {}, thema.schema.map(s => fmt(s, "li")))),
        liste, fuss));
    zeigeSchritt();
    window.scrollTo(0, 0);
  }

  neueAufgabe();
  return true;
}

// Für den Selbsttest: jede Aufgabe muss erzeugbar sein und stimmige Schritte haben
export function testeRechnen(durchlaeufe = 200) {
  const fehler = [];
  for (const [fach, themen] of Object.entries(RECHEN_FAECHER)) for (const t of themen) for (let n = 0; n < durchlaeufe; n++) {
    try {
      const a = t.neu();
      if (!a.text || !a.schritte?.length) throw new Error("leer");
      for (const st of a.schritte) {
        if (st.optionen ? !st.optionen.includes(st.loesung) : !Number.isFinite(st.wert)) throw new Error("Schritt kaputt: " + st.frage);
        if (!st.erklaerung || /NaN|undefined|Infinity/.test(st.erklaerung + st.frage + a.text)) throw new Error("Text kaputt: " + st.frage + " / " + st.erklaerung);
      }
    } catch (e) { fehler.push(`${fach}/${t.id}: ${e.message}`); if (fehler.length > 20) return fehler; }
  }
  return fehler;
}
