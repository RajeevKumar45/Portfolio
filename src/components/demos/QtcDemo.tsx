import { useId, useState } from 'react';
import { ecgBeat } from '../../demos/ecgBeat';
import { EXAMPLE_ECG, isEligible, qtc, QTC_FORMULAS } from '../../demos/qtc';
import { cn } from '../../lib/cn';
import { DemoPanel } from './DemoPanel';
import { Slider } from './Slider';

const LIMITS = [450, 470, 480];
const SCALE = { min: 340, max: 560 };
const toPercent = (ms: number) => `${((Math.min(Math.max(ms, SCALE.min), SCALE.max) - SCALE.min) / (SCALE.max - SCALE.min)) * 100}%`;

export function QtcDemo() {
  const [qt, setQt] = useState<number>(EXAMPLE_ECG.qtMs);
  const [heartRate, setHeartRate] = useState<number>(EXAMPLE_ECG.heartRate);
  const [limit, setLimit] = useState(450);
  const ids = { qt: useId(), rate: useId() };

  const rows = QTC_FORMULAS.map((formula) => {
    const value = Math.round(qtc(qt, heartRate, formula));
    return { formula, value, eligible: isEligible(value, limit) };
  });
  const eligible = rows.filter((row) => row.eligible);
  const excluded = rows.filter((row) => !row.eligible);
  const split = eligible.length > 0 && excluded.length > 0;
  const isExample = qt === EXAMPLE_ECG.qtMs && heartRate === EXAMPLE_ECG.heartRate;

  return (
    <DemoPanel
      title="One heartbeat, two answers"
      intro="Start with a real patient’s heartbeat, then move the sliders. Watch the formulas disagree about who may join."
      source="Same formulas as the repository’s formulas.py. Heartbeat: ECG #248 from PTB-XL+ v1.0.1, PhysioNet, CC BY 4.0. Not medical advice."
    >
      <figure>
        <svg
          viewBox={`0 0 ${ecgBeat.width} ${ecgBeat.height}`}
          aria-hidden="true"
          className="block w-full"
        >
          <rect x={ecgBeat.qtStart} y="0" width={ecgBeat.qtEnd - ecgBeat.qtStart} height={ecgBeat.height} fill="var(--color-iris)" opacity="0.2" />
          <path d={ecgBeat.path} fill="none" stroke="var(--color-panel-fg)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <figcaption className="mt-2 text-sm text-panel-muted">
          ECG #248. The shaded part is the QT interval: 364 ms at 96 beats per minute.
        </figcaption>
      </figure>

      <div className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
        <Slider id={ids.qt} label="QT interval" value={qt} unit="ms" min={300} max={480} onChange={setQt} />
        <Slider id={ids.rate} label="Heart rate" value={heartRate} unit="beats/min" min={45} max={140} onChange={setHeartRate} />
      </div>
      <fieldset className="mt-3 flex flex-wrap items-center gap-2">
        <legend className="mb-2 text-[0.9375rem] text-panel-muted sm:float-left sm:mr-3 sm:mb-0">The trial’s limit</legend>
        {LIMITS.map((value) => (
          <button key={value} type="button" className="panel-button tabular-nums" aria-pressed={limit === value} onClick={() => setLimit(value)}>
            {value} ms
          </button>
        ))}
      </fieldset>

      <p aria-live="polite" data-qtc-outcome={split ? 'split' : 'agree'} className="mt-7 min-h-[3.25rem] text-xl leading-snug font-semibold">
        {split ? (
          <>
            <span className="text-stop">{excluded.map((row) => row.formula).join(' and ')} would refuse this patient.</span>{' '}
            <span className="text-go">{eligible.map((row) => row.formula).join(', ')} would accept.</span>
          </>
        ) : eligible.length > 0 ? (
          <span className="text-go">All four formulas accept this patient.</span>
        ) : (
          <span className="text-stop">All four formulas refuse this patient.</span>
        )}
      </p>

      <table className="mt-3 w-full text-left text-[0.9375rem]">
        <caption className="sr-only">Corrected QT by formula, against a limit of {limit} ms</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Formula</th>
            <th scope="col">Position against the limit</th>
            <th scope="col">Corrected QT</th>
            <th scope="col">Result</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.formula} className="border-t border-panel-line">
              <th scope="row" className="py-2.5 pr-3 font-medium">
                {row.formula}
              </th>
              <td className="hidden w-[45%] py-2.5 sm:table-cell" aria-hidden="true">
                <div className="relative h-2 rounded-full bg-panel-raised">
                  <span className="absolute -inset-y-1.5 w-0.5 bg-panel-muted" style={{ left: toPercent(limit) }} />
                  <span
                    className={cn('absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full', row.eligible ? 'bg-go' : 'bg-stop')}
                    style={{ left: toPercent(row.value) }}
                  />
                </div>
              </td>
              <td className="py-2.5 pl-4 text-right whitespace-nowrap tabular-nums">{row.value} ms</td>
              <td className={cn('py-2.5 pl-4 text-right font-medium', row.eligible ? 'text-go' : 'text-stop')}>
                {row.eligible ? 'Accepted' : 'Refused'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        type="button"
        disabled={isExample && limit === 450}
        onClick={() => {
          setQt(EXAMPLE_ECG.qtMs);
          setHeartRate(EXAMPLE_ECG.heartRate);
          setLimit(450);
        }}
        className="panel-button mt-5"
      >
        Back to the real patient
      </button>
    </DemoPanel>
  );
}
