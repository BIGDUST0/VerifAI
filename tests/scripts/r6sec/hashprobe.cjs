// Pure V8 probe: Map lookups of K distinct same-length strings differing only at the end.
for (const L of [16000, 16383, 16384, 20000]) {
  const K = Math.floor(10_000_000 / L);
  const base = "a".repeat(L - 6);
  const strs = []; for (let i = 0; i < K; i++) strs.push((base + String(i).padStart(6, "0")).split("").join("")); // flat, distinct
  const m = new Map(); const t0 = performance.now();
  for (const s of strs) { if (m.get(s) === undefined) m.set(s, 1); }
  console.log(`L=${L} K=${K} map fill ${(performance.now() - t0).toFixed(0)} ms`);
}
