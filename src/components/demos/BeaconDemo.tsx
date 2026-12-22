import { useId, useState } from 'react';
import { encodeBeacon, scoreUrgency, toHex, type Beacon, type Status } from '../../demos/beacon';
import { cn } from '../../lib/cn';
import { DemoPanel } from './DemoPanel';
import { Slider } from './Slider';

const START: Beacon = {
  sessionId: 0xa3f1,
  battery: 62,
  minutesStill: 0,
  status: 'moving',
  injured: false,
  trapped: false,
  breathing: false,
  fall: false,
  companions: 0,
};

const STATUSES: Array<{ id: Status; label: string }> = [
  { id: 'moving', label: 'Moving' },
  { id: 'still', label: 'Not moving' },
  { id: 'sos', label: 'SOS sent' },
];

const CONDITIONS = [
  { id: 'injured', label: 'Injured' },
  { id: 'trapped', label: 'Trapped' },
  { id: 'breathing', label: 'Hard to breathe' },
  { id: 'fall', label: 'Fall detected' },
] as const;

const BYTE_LABELS = ['Phone ID', 'Phone ID', 'Battery, fall', 'Minutes still', 'Status, injuries, people'];

const TIER_TONE = { Critical: 'text-stop', High: 'text-hold', Stable: 'text-go' } as const;

export function BeaconDemo() {
  const [beacon, setBeacon] = useState<Beacon>(START);
  const ids = { battery: useId(), still: useId() };
  const update = (changes: Partial<Beacon>) => setBeacon((current) => ({ ...current, ...changes }));

  const bytes = encodeBeacon(beacon);
  const urgency = scoreUrgency(beacon);

  return (
    <DemoPanel
      title="Pack a call for help into 5 bytes"
      intro="Describe what happened to the person, then see what their phone sends and what a rescuer gets."
      source="Same packing and scoring as BleProtocol.kt and Urgency.kt in the repository. The app also senses how the phone is lying, which is left out here."
    >
      <div className="grid gap-5">
        <fieldset>
          <legend className="mb-2 text-[0.9375rem] text-panel-muted">The person is</legend>
          <div className="grid grid-cols-3 gap-2">
            {STATUSES.map((status) => (
              <button key={status.id} type="button" className="panel-button px-2" aria-pressed={beacon.status === status.id} onClick={() => update({ status: status.id })}>
                {status.label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-[0.9375rem] text-panel-muted">Tap everything that applies</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CONDITIONS.map((condition) => (
              <button
                key={condition.id}
                type="button"
                className="panel-button"
                aria-pressed={beacon[condition.id]}
                onClick={() => update({ [condition.id]: !beacon[condition.id] })}
              >
                {condition.label}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
          <Slider id={ids.battery} label="Phone battery" value={beacon.battery} unit="%" min={1} max={100} onChange={(battery) => update({ battery })} />
          <Slider id={ids.still} label="Without moving for" value={beacon.minutesStill} unit="min" min={0} max={120} onChange={(minutesStill) => update({ minutesStill })} />
        </div>
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="mb-2 text-[0.9375rem] text-panel-muted sm:float-left sm:mr-3 sm:mb-0">People with them</legend>
          {[0, 1, 2, 3].map((count) => (
            <button
              key={count}
              type="button"
              className="panel-button min-w-11 tabular-nums"
              aria-pressed={beacon.companions === count}
              onClick={() => update({ companions: count })}
            >
              {count === 3 ? '3+' : count}
            </button>
          ))}
        </fieldset>
      </div>

      <div className="mt-7 grid gap-6 border-t border-panel-line pt-6 md:grid-cols-[1.35fr_1fr]">
        <div>
          <h5 className="text-sm text-panel-muted">Sent over Bluetooth</h5>
          <ol className="mt-3 grid grid-cols-5 gap-1.5" aria-label="The five bytes">
            {bytes.map((byte, index) => (
              <li key={BYTE_LABELS[index]! + index} className="min-w-0">
                <span
                  key={byte}
                  className="settle grid h-14 place-items-center rounded-md bg-panel-raised font-mono text-lg sm:text-xl"
                >
                  {toHex(byte)}
                </span>
                <span className="mt-1.5 block text-xs leading-tight text-panel-muted">{BYTE_LABELS[index]}</span>
              </li>
            ))}
          </ol>
        </div>
        <div aria-live="polite" data-beacon-tier={urgency.tier}>
          <h5 className="text-sm text-panel-muted">Seen by the rescuer</h5>
          <p className={cn('display mt-2 text-[2rem]', TIER_TONE[urgency.tier])}>{urgency.tier}</p>
          <p className="mt-1 text-[0.9375rem]">{sentence(urgency.reasons)}</p>
          <p className="mt-1 text-sm text-panel-muted tabular-nums">Urgency score {urgency.score}. Critical starts at 60.</p>
        </div>
      </div>
    </DemoPanel>
  );
}

function sentence(reasons: string[]): string {
  const text = reasons.join(', ');
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}
