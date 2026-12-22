/**
 * Browser model of LegacyGuard's decision for a remote setpoint request.
 * Limits: config/plasma.conf. Order and wording: guard/lg_guard.c and guard/envelope.c.
 * It leaves out the QNX parts (processes, serial link, audit log, watchdog).
 */
export const PLASMA = {
  min: -40,
  max: -25,
  maxStep: 5,
  minIntervalMs: 5_000,
  budget: 3,
  budgetWindowMs: 86_400_000,
  confirmAbove: -28,
  confirmTimeoutMs: 120_000,
} as const;

export const START_SETPOINT = -30;

export type RuleId = 'range' | 'step' | 'interval' | 'budget' | 'waiting' | 'confirm';

/** Checked in this order; the first rule that objects decides. */
export const RULES: ReadonlyArray<{ id: RuleId; label: string }> = [
  { id: 'range', label: 'Inside the safe range, −40 to −25 °C' },
  { id: 'step', label: 'Moves at most 5 °C at a time' },
  { id: 'interval', label: 'At least 5 seconds after the last change' },
  { id: 'budget', label: 'Within 3 remote changes in 24 hours' },
  { id: 'waiting', label: 'No other change is waiting for confirmation' },
  { id: 'confirm', label: 'Warmer than −28 °C needs someone at the freezer' },
];

export interface GuardState {
  setpoint: number;
  lastChangeAt: number | null;
  changes: readonly number[];
  pending: { value: number; since: number } | null;
}

export interface Verdict {
  result: 'accepted' | 'held' | 'rejected';
  /** The rule that stopped or held the request; null when every rule passed. */
  rule: RuleId | null;
  reason: string;
}

export interface Decision {
  state: GuardState;
  verdict: Verdict;
}

export const initialGuardState: GuardState = {
  setpoint: START_SETPOINT,
  lastChangeAt: null,
  changes: [],
  pending: null,
};

export const formatC = (value: number) => `${value.toFixed(1).replace('-', '−')} °C`;

export function changesInWindow(state: GuardState, now: number): number {
  return state.changes.filter((at) => now - at < PLASMA.budgetWindowMs).length;
}

function checkPhysics(state: GuardState, value: number, now: number): Verdict | null {
  if (value < PLASMA.min || value > PLASMA.max) {
    return {
      result: 'rejected',
      rule: 'range',
      reason: `${formatC(value)} is outside the safe range, ${formatC(PLASMA.min)} to ${formatC(PLASMA.max)}.`,
    };
  }
  const step = Math.abs(value - state.setpoint);
  if (step > PLASMA.maxStep) {
    return {
      result: 'rejected',
      rule: 'step',
      reason: `A change of ${formatC(step)} in one command is more than the maximum step of ${formatC(PLASMA.maxStep)}.`,
    };
  }
  if (state.lastChangeAt !== null && now - state.lastChangeAt < PLASMA.minIntervalMs) {
    return { result: 'rejected', rule: 'interval', reason: 'Too soon: changes must be at least 5 seconds apart.' };
  }
  return null;
}

function apply(state: GuardState, value: number, now: number): GuardState {
  const recent = state.changes.filter((at) => now - at < PLASMA.budgetWindowMs);
  return { setpoint: value, lastChangeAt: now, changes: [...recent, now], pending: null };
}

export function requestSetpoint(state: GuardState, value: number, now: number): Decision {
  const unsafe = checkPhysics(state, value, now);
  if (unsafe) return { state, verdict: unsafe };

  if (changesInWindow(state, now) >= PLASMA.budget) {
    return {
      state,
      verdict: {
        result: 'rejected',
        rule: 'budget',
        reason: 'The budget of 3 remote changes is used up. Further changes must be made at the freezer.',
      },
    };
  }
  if (state.pending) {
    return {
      state,
      verdict: {
        result: 'rejected',
        rule: 'waiting',
        reason: `A change to ${formatC(state.pending.value)} is already waiting. Confirm it, cancel it or let it expire first.`,
      },
    };
  }
  if (value > PLASMA.confirmAbove) {
    return {
      state: { ...state, pending: { value, since: now } },
      verdict: {
        result: 'held',
        rule: 'confirm',
        reason: `${formatC(value)} is close to the limit. Nothing has changed yet: someone at the freezer has 120 seconds to confirm it.`,
      },
    };
  }
  return {
    state: apply(state, value, now),
    verdict: { result: 'accepted', rule: null, reason: `Safe. The freezer is now set to ${formatC(value)}.` },
  };
}

/** Someone at the device confirms the held change. Physics is checked again first. */
export function confirmOnSite(state: GuardState, now: number): Decision {
  if (!state.pending) {
    return { state, verdict: { result: 'rejected', rule: 'confirm', reason: 'Nothing is waiting for confirmation.' } };
  }
  const { value } = state.pending;
  const unsafe = checkPhysics(state, value, now);
  if (unsafe) return { state, verdict: unsafe };
  return {
    state: apply(state, value, now),
    verdict: { result: 'accepted', rule: null, reason: `${formatC(value)} was confirmed at the freezer and applied.` },
  };
}

/** An unconfirmed change expires. Nothing was applied, so there is nothing to undo. */
export function expirePending(state: GuardState, now: number): GuardState {
  if (!state.pending || now - state.pending.since < PLASMA.confirmTimeoutMs) return state;
  return { ...state, pending: null };
}
