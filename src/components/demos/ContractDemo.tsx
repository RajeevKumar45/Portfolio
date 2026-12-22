import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { contractPath } from '../../demos/contractTrap';
import { cn } from '../../lib/cn';
import { DemoPanel } from './DemoPanel';

export function ContractDemo() {
  const [step, setStep] = useState(0);
  const current = contractPath[step]!;
  const last = step === contractPath.length - 1;

  return (
    <DemoPanel
      title="Follow the trap"
      intro="A founder wants to buy a support tool. No single contract looks wrong. Follow the data from company to company to find the problem."
      source="A real finding from the project’s sample contracts, quoted word for word. The companies are fictional."
    >
      <ol className="grid gap-2 sm:grid-cols-4">
        {contractPath.map((stop, index) => (
          <li key={stop.party}>
            <button
              type="button"
              aria-pressed={index === step}
              onClick={() => setStep(index)}
              className={cn('panel-button h-full w-full flex-col items-start gap-0.5 py-2.5 text-left', index > step && 'text-panel-muted')}
            >
              <span className="leading-snug font-semibold">{stop.party}</span>
              <span className="text-[0.8125rem] leading-snug font-normal">{stop.role}</span>
            </button>
          </li>
        ))}
      </ol>

      <div aria-live="polite" data-contract-step={step + 1} className="mt-6 sm:min-h-[12rem]">
        <div key={step} className="settle">
          <p className={cn('text-xl leading-snug font-semibold', last && 'text-stop')}>{current.meaning}</p>
          <blockquote className="mt-4 border-l-2 border-iris pl-4 text-[0.9375rem] leading-relaxed">“{current.quote}”</blockquote>
          <p className="mt-2 pl-[1.125rem] text-sm text-panel-muted">{current.document}</p>
        </div>
      </div>

      <button type="button" className="panel-button mt-5" onClick={() => setStep(last ? 0 : step + 1)}>
        {last ? (
          <>
            <RotateCcw aria-hidden="true" className="size-4" />
            Start again
          </>
        ) : (
          <>
            Follow the data
            <ArrowRight aria-hidden="true" className="size-4" />
          </>
        )}
      </button>
    </DemoPanel>
  );
}
