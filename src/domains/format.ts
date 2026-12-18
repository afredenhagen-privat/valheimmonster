/** Zahlen ohne Nachkommastellen, wo keine sind: 600 statt 600.0, aber 0.5 bleibt. */
export function zahl(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10)
}
