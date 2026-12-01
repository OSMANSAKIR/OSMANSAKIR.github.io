// Turkish suffixes after a number follow how the number is *read*:
// %90'ı (doksan-ı), %46'sı (kırk altı-sı), %20'si (yirmi-si), %100'ü (yüz-ü).
const ONES = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
const TENS = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];

function lastWord(n: number): string {
  n = Math.abs(Math.round(n));
  if (n === 0) return "sıfır";
  if (n % 1000 === 0) return n % 1_000_000 === 0 ? "milyon" : "bin";
  if (n % 100 === 0) return "yüz";
  if (n % 10 === 0) return TENS[(n % 100) / 10];
  return ONES[n % 10];
}

const VOWELS = "aıoueiöü";
const lastVowel = (w: string) => [...w].reverse().find((c) => VOWELS.includes(c)) ?? "e";
const endsInVowel = (w: string) => VOWELS.includes(w[w.length - 1]);

/** 3rd-person possessive: 90 → "ı", 46 → "sı", 20 → "si", 100 → "ü". */
export function possessive(n: number): string {
  const w = lastWord(n);
  const v = lastVowel(w);
  const h = "aı".includes(v) ? "ı" : "ei".includes(v) ? "i" : "ou".includes(v) ? "u" : "ü";
  return (endsInVowel(w) ? "s" : "") + h;
}

/** Possessive + ablative: 90 → "ından", 46 → "sından", 20 → "sinden". */
export function possessiveAblative(n: number): string {
  const w = lastWord(n);
  const back = "aıou".includes(lastVowel(w));
  return possessive(n) + "n" + (back ? "dan" : "den");
}
