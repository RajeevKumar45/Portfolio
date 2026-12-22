/** QTc formulas, as in same-heartbeat/sameheartbeat/formulas.py. */
export const QTC_FORMULAS = ['Bazett', 'Fridericia', 'Framingham', 'Hodges'] as const;
export type QtcFormula = (typeof QTC_FORMULAS)[number];

export function qtc(qtMs: number, heartRate: number, formula: QtcFormula): number {
  const rr = 60 / heartRate;
  switch (formula) {
    case 'Bazett':
      return qtMs / Math.sqrt(rr);
    case 'Fridericia':
      return qtMs / rr ** (1 / 3);
    case 'Framingham':
      return qtMs + 154 * (1 - rr);
    case 'Hodges':
      return qtMs + 1.75 * (heartRate - 60);
  }
}

/** Eligible when QTc is at or below the trial's limit. */
export const isEligible = (qtcMs: number, limitMs: number) => qtcMs <= limitMs;

/** ECG #248 in PTB-XL: QT 364 ms at 96.2 bpm. */
export const EXAMPLE_ECG = { id: 248, qtMs: 364, heartRate: 96.2 } as const;
