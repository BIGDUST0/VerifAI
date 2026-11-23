// Map<string> lookup cost: equal-content distinct strings, and same-length long strings sharing a prefix.
function fresh(s) { return (" " + s).slice(1).split("").join(""); } // distinct flat copy
function t(label, fn) { const t0 = process.hrtime.bigint(); fn(); console.log(label, Number(process.hrtime.bigint() - t0) / 1e6, "ms"); }
const L = 1000000, X = "a".repeat(L), Y = fresh(X);
console.log("distinct objects equal:", X === Y);
let m = new Map([[X, 1]]);
t("10000 get same object", () => { for (let i = 0; i < 10000; i++) m.get(X); });
t("10000 get equal distinct object", () => { for (let i = 0; i < 10000; i++) m.get(Y); });
for (const len of [16000, 16383, 16384, 17000]) {
  const keys = Array.from({ length: 150 }, (_, i) => "a".repeat(len - 6) + String(i).padStart(6, "0"));
  const mm = new Map(); for (const k of keys) mm.set(k, 1);
  t(`len ${len}: 10000 get oldest of 150`, () => { for (let i = 0; i < 10000; i++) mm.get(keys[0]); });
}
