import type { ReleaseLedger } from "../core/types.js";

export function renderJson(ledger: ReleaseLedger): string {
  return `${JSON.stringify(ledger, null, 2)}\n`;
}
