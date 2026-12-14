// Spike stand-in for the retry in rememberVerdicts (not product code).
import { renameSync, writeFileSync } from "node:fs";
const pause = new Int32Array(new SharedArrayBuffer(4));
export function save(file, text) {
  writeFileSync(file + ".tmp", text);
  for (let attempt = 1; ; attempt++) {
    try { renameSync(file + ".tmp", file); return; } catch (error) {
      if (attempt === 11 || !["EPERM", "EACCES", "EBUSY"].includes(error.code)) throw error;
      Atomics.wait(pause, 0, 0, 50);
    }
  }
}
