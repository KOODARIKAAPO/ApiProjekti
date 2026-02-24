import type { Prediction } from "../types/FpResponse";

  //pct = implied probability. 
  // key= paras kerroin marketista
type BestPick = { pct: number; key: string | null };
  // tarkistetaan että arvo on numero
function toPositiveNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) return value;

  if (typeof value === "string") {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  return null;
}
  // laskee implied probabilityn
function impliedPctFromOdds(odds: number): number {
  return Math.round((1 / odds) * 100);
}
  //Palauttaa suurimman implied probabilityn
function bestFromOddsEntries(entries: Array<[string, number]>): BestPick {
  if (entries.length === 0) return { pct: 0, key: null };

  const [bestKey, bestOdds] = entries.reduce((best, cur) =>
    cur[1] < best[1] ? cur : best
  );

  return { pct: impliedPctFromOdds(bestOdds), key: bestKey };
}
  //Ottaa predictions oliosta odds- objektista kelvolliset numerot.
function oddsEntries(p: Prediction): Array<[string, number]> {
  return Object.entries(p.odds ?? {})
    .map(([k, v]) => [k, toPositiveNumber(v)] as const)
    .filter((e): e is [string, number] => typeof e[1] === "number");
}
  //Etsii parhaan vaihtoehdon tietystö avainjoukusoat
function bestForKeys(p: Prediction, keys: readonly string[]): BestPick {
  const entries: Array<[string, number]> = keys
    .map((k) => [k, toPositiveNumber(p.odds?.[k])] as const)
    .filter((e): e is [string, number] => typeof e[1] === "number");

  return bestFromOddsEntries(entries);
}
  //laskee valitun pelin implied probabilityn
function pickImpliedPct(p: Prediction): number {
  const key = p.prediction;
  if (!key) return 0;

  const odds = toPositiveNumber(p.odds?.[key]);
  return odds ? impliedPctFromOdds(odds) : 0;
}
  //palauttaa odds objektista vahvimman vaihtoehdon
function strongestMarket(p: Prediction): BestPick {
  return bestFromOddsEntries(oddsEntries(p));
}
  //Sorttaus funktio, palauttaa vahvimman vaihtoehdon
export function confidencePct(p: Prediction): number {
  return strongestMarket(p).pct;
}
  //Tuo oddsit uihin
export function formatOdds(p: Prediction): string | null {
  const entries = oddsEntries(p);
  if (entries.length === 0) return null;

  return entries
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key} ${value.toFixed(2)}`)
    .join(" • ");
}
  //
export function matchText(p: Prediction): string {
  return `${p.home_team} ${p.away_team} ${p.competition_name ?? ""} ${
    p.federation ?? ""
  }`.toLowerCase();
}

export function getConfidenceMetrics(p: Prediction): {
  pickPct: number;
  classic: BestPick;
  doubleChance: BestPick;
  strongest: BestPick;
} {
  const classic = bestForKeys(p, ["1", "X", "2"]);
  const doubleChance = bestForKeys(p, ["1X", "X2", "12"]);
  const strongest = strongestMarket(p);
  const pickPct = pickImpliedPct(p);

  return { pickPct, classic, doubleChance, strongest };
}