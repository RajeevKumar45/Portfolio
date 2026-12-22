import { useEffect, useState, type FormEvent } from 'react';
import { Check, Minus, Pause, RotateCcw, X } from 'lucide-react';
import {
  changesInWindow,
  confirmOnSite,
  expirePending,
  formatC,
  initialGuardState,
  PLASMA,
  requestSetpoint,
  RULES,
  type Decision,
  type GuardState,
  type Verdict,
} from '../../demos/guard';
import { cn } from '../../lib/cn';
import { DemoPanel } from './DemoPanel';

const PRESETS = [
  { value: 110, label: 'Set 110 °C, the real attack' },
  { value: -36, label: 'Jump to −36 °C' },
  { value: -27.5, label: 'Edge up to −27.5 °C' },
  { value: -32, label: 'Set −32 °C' },
];

type Outcome = Verdict | { result: 'unguarded' | 'cancelled'; rule: null; reason: string };

const OUTCOME_STYLE: Record<Outcome['result'], { word: string; tone: string }> = {
  accepted: { word: 'Accepted', tone: 'text-go' },
  held: { word: 'Waiting for a person', tone: 'text-hold' },
  rejected: { word: 'Rejected', tone: 'text-stop' },
  unguarded: { word: 'Obeyed', tone: 'text-stop' },
  cancelled: { word: 'Cancelled', tone: 'text-panel-fg' },
};

export function GuardDemo() {
  const [state, setState] = useState<GuardState>(initialGuardState);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [guarded, setGuarded] = useState(true);
  const [custom, setCustom] = useState('-33');
  const [now, setNow] = useState(0);
  const pending = state.pending;

  // Counts down while a change waits for confirmation, then lets it expire.
  useEffect(() => {
    if (!pending) return;
    const timer = window.setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time - pending.since >= PLASMA.confirmTimeoutMs) {
        setState((current) => expirePending(current, time));
        setOutcome({ result: 'cancelled', rule: null, reason: 'Nobody confirmed the change in time, so it was discarded.' });
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pending]);

  const show = ({ state: next, verdict }: Decision) => {
    setState(next);
    setOutcome(verdict);
  };

  const send = (value: number) => {
    // oxlint-disable-next-line react/purity -- called from event handlers only
    const time = Date.now();
    setNow(time);
    if (guarded) {
      show(requestSetpoint(state, value, time));
      return;
    }
    setState({ ...state, setpoint: value });
    setOutcome({
      result: 'unguarded',
      rule: null,
      reason:
        value > PLASMA.max
          ? `Nothing checked the command. The freezer is now heading for ${formatC(value)}, and the plasma is ruined.`
          : `Nothing checked the command. The freezer is now set to ${formatC(value)}.`,
    });
  };

  const confirm = () => show(confirmOnSite(state, Date.now()));

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = Number(custom);
    if (custom.trim() !== '' && Number.isFinite(value)) send(Math.round(value * 10) / 10);
  };

  const reset = (nextGuarded: boolean) => {
    setGuarded(nextGuarded);
    setState(initialGuardState);
    setOutcome(null);
  };

  const secondsLeft = pending ? Math.max(0, Math.ceil((pending.since + PLASMA.confirmTimeoutMs - now) / 1000)) : 0;

  return (
    <DemoPanel
      title="Attack the freezer"
      intro="You have a stolen login. Send a temperature and see whether the guard lets it reach the plasma."
      source="Uses the limits from the repository’s plasma.conf and the same order of checks. The real guard is a C program on QNX that also watches the device and its serial link."
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <p>
          <span className="block text-sm text-panel-muted">Freezer is set to</span>
          <span className="display mt-1 block text-[2.5rem] tabular-nums sm:text-[3rem]">{formatC(state.setpoint)}</span>
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={guarded}
          onClick={() => reset(!guarded)}
          className="flex min-h-11 items-center gap-3 rounded-lg text-[0.9375rem] font-medium"
        >
          <span
            aria-hidden="true"
            className={cn('relative h-7 w-12 rounded-full transition-colors', guarded ? 'bg-go' : 'bg-panel-raised ring-1 ring-white/30')}
          >
            <span
              className={cn(
                'absolute top-1 left-1 size-5 rounded-full transition-transform',
                guarded ? 'translate-x-5 bg-panel' : 'bg-panel-muted',
              )}
            />
          </span>
          {guarded ? 'Guard is on' : 'Guard is off'}
        </button>
      </div>

      <TemperatureScale setpoint={state.setpoint} pending={pending?.value ?? null} />

      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        {PRESETS.map((preset) => (
          <button key={preset.value} type="button" className="panel-button" onClick={() => send(preset.value)}>
            {preset.label}
          </button>
        ))}
      </div>
      <form onSubmit={onSubmit} className="mt-2 flex gap-2">
        <label className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-panel-line px-3.5 text-[0.9375rem] focus-within:border-iris">
          <span className="shrink-0 text-panel-muted">Your own, in °C</span>
          <input
            type="number"
            step="0.5"
            inputMode="decimal"
            value={custom}
            onChange={(event) => setCustom(event.target.value)}
            className="h-11 w-full min-w-0 bg-transparent text-right text-base tabular-nums outline-none"
          />
        </label>
        <button type="submit" className="panel-button px-6">
          Send
        </button>
      </form>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div aria-live="polite" data-guard-outcome={outcome?.result ?? 'none'} className="min-h-[7rem]">
          {outcome ? (
            <div key={`${outcome.result}-${outcome.reason}`} className="settle">
              <p className={cn('text-xl font-semibold', OUTCOME_STYLE[outcome.result].tone)}>
                {OUTCOME_STYLE[outcome.result].word}
              </p>
              <p className="mt-1.5 text-[0.9375rem]">{outcome.reason}</p>
            </div>
          ) : (
            <p className="text-[0.9375rem] text-panel-muted">Pick a command above. The result appears here.</p>
          )}
          {pending ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button type="button" className="panel-button" onClick={confirm}>
                Confirm at the freezer
              </button>
              <button
                type="button"
                className="panel-button"
                onClick={() => {
                  setState({ ...state, pending: null });
                  setOutcome({ result: 'cancelled', rule: null, reason: 'The person at the freezer said no. Nothing changed.' });
                }}
              >
                Cancel
              </button>
              <span aria-hidden="true" className="text-sm text-panel-muted tabular-nums">
                {secondsLeft} s left
              </span>
            </div>
          ) : null}
        </div>
        {guarded ? (
          <RuleList outcome={outcome} />
        ) : (
          <p className="text-[0.9375rem] text-panel-muted">
            With the guard off, the old controller does what any connected tool tells it to. Turn the guard back on and send
            the same command.
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-panel-muted">
        <span className="tabular-nums">
          {guarded ? `${changesInWindow(state, now)} of ${PLASMA.budget} remote changes used today` : 'No limit on remote changes'}
        </span>
        <button type="button" onClick={() => reset(true)} className="inline-flex min-h-11 items-center gap-2 hover:text-panel-fg">
          <RotateCcw aria-hidden="true" className="size-4" />
          Start over
        </button>
      </div>
    </DemoPanel>
  );
}

const SCALE = { min: -44, max: -20 };
const toPercent = (value: number) => {
  const clamped = Math.min(Math.max(value, SCALE.min), SCALE.max);
  return `${((clamped - SCALE.min) / (SCALE.max - SCALE.min)) * 100}%`;
};

function TemperatureScale({ setpoint, pending }: { setpoint: number; pending: number | null }) {
  const unsafe = setpoint > PLASMA.max || setpoint < PLASMA.min;
  return (
    <div aria-hidden="true" className="mt-5">
      <div className="relative h-9 rounded-md bg-stop/25">
        <div
          className="absolute inset-y-0 bg-go/45"
          style={{ left: toPercent(PLASMA.min), width: `calc(${toPercent(PLASMA.confirmAbove)} - ${toPercent(PLASMA.min)})` }}
        />
        <div
          className="absolute inset-y-0 bg-hold/60"
          style={{ left: toPercent(PLASMA.confirmAbove), width: `calc(${toPercent(PLASMA.max)} - ${toPercent(PLASMA.confirmAbove)})` }}
        />
        {pending === null ? null : (
          <div className="absolute -inset-y-1 w-0.5 -translate-x-1/2 border-l-2 border-dashed border-hold" style={{ left: toPercent(pending) }} />
        )}
        <div
          className={cn(
            'absolute -inset-y-1.5 w-1 -translate-x-1/2 rounded-full transition-[left] duration-500 ease-out-quart',
            unsafe ? 'bg-stop' : 'bg-panel-fg',
          )}
          style={{ left: toPercent(setpoint) }}
        />
      </div>
      <div className="relative mt-2 h-5 text-[0.8125rem] text-panel-muted tabular-nums">
        {[PLASMA.min, PLASMA.confirmAbove, PLASMA.max].map((value) => (
          <span key={value} className="absolute -translate-x-1/2" style={{ left: toPercent(value) }}>
            {String(value).replace('-', '−')}°
          </span>
        ))}
      </div>
    </div>
  );
}

type RuleState = 'passed' | 'stopped' | 'held' | 'unchecked';

function ruleStates(outcome: Outcome | null): RuleState[] {
  if (!outcome || outcome.result === 'unguarded' || outcome.result === 'cancelled') return RULES.map(() => 'unchecked');
  if (outcome.rule === null) return RULES.map(() => 'passed');
  const stoppedAt = RULES.findIndex((rule) => rule.id === outcome.rule);
  return RULES.map((_, index) => {
    if (index < stoppedAt) return 'passed';
    if (index > stoppedAt) return 'unchecked';
    return outcome.result === 'held' ? 'held' : 'stopped';
  });
}

const RULE_MARK = {
  passed: { Icon: Check, tone: 'text-go', label: 'Passed: ' },
  stopped: { Icon: X, tone: 'text-stop', label: 'Stopped here: ' },
  held: { Icon: Pause, tone: 'text-hold', label: 'Held here: ' },
  unchecked: { Icon: Minus, tone: 'text-panel-muted', label: 'Not checked: ' },
} as const;

function RuleList({ outcome }: { outcome: Outcome | null }) {
  const states = ruleStates(outcome);
  return (
    <ol aria-label="Checks, in order" className="space-y-2 text-[0.9375rem] leading-snug">
      {RULES.map((rule, index) => {
        const state = states[index] ?? 'unchecked';
        const { Icon, tone, label } = RULE_MARK[state];
        return (
          <li key={rule.id} className={cn('flex gap-2.5', state === 'unchecked' && 'text-panel-muted')}>
            <Icon aria-hidden="true" className={cn('mt-0.5 size-4 shrink-0', tone)} />
            <span>
              <span className="sr-only">{label}</span>
              {rule.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
