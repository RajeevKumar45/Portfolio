import { useState } from 'react';
import { codeVersions, type Verdict } from '../../demos/codeTrace';
import { cn } from '../../lib/cn';
import { DemoPanel } from './DemoPanel';

const VERDICT_TONE: Record<Verdict, string> = {
  'Changes needed': 'text-stop',
  'Needs a look': 'text-hold',
  'Ready to merge': 'text-go',
};

export function CodeDemo() {
  const [selected, setSelected] = useState(0);
  const version = codeVersions[selected]!;
  const lastStep = version.trace.length - 1;

  return (
    <DemoPanel
      title="Stop the injection"
      intro="This code puts a visitor’s input into a database query. Pick a fix, and see whether CodeLens still finds a way through."
      source="The verdicts, findings and paths are real CodeLens output for these four versions, saved on 23 December 2026. The app reviews your own pull requests the same way."
    >
      <fieldset className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <legend className="sr-only">Version of the code</legend>
        {codeVersions.map((item, index) => (
          <button key={item.id} type="button" className="panel-button px-2" aria-pressed={index === selected} onClick={() => setSelected(index)}>
            {item.label}
          </button>
        ))}
      </fieldset>

      <pre className="mt-5 rounded-lg bg-black/25 py-3 font-mono text-[0.8125rem] leading-[1.75] sm:min-h-[19.5rem]">
        <code key={version.id} className="settle block">
          {version.code.map((text, index) => {
            const step = version.trace.findIndex((item) => item.line === index + 1);
            const end = step >= 0 && step === lastStep;
            return (
              <span key={index} className={cn('flex pr-3', step >= 0 && (end ? 'bg-stop/20' : 'bg-iris/15'))}>
                <span aria-hidden="true" className="w-8 shrink-0 text-right text-panel-muted select-none">
                  {index + 1}
                </span>
                <span aria-hidden="true" className={cn('w-7 shrink-0 text-center font-semibold select-none', end ? 'text-stop' : 'text-iris')}>
                  {step >= 0 ? step + 1 : ''}
                </span>
                <span className="min-w-0 pl-[2ch] -indent-[2ch] break-words whitespace-pre-wrap">{text || ' '}</span>
              </span>
            );
          })}
        </code>
      </pre>

      <div aria-live="polite" data-code-verdict={version.verdict} className="mt-6 grid gap-6 md:min-h-[12.5rem] md:grid-cols-2">
        <div key={version.id} className="settle">
          <p className={cn('text-xl font-semibold', VERDICT_TONE[version.verdict])}>{version.verdict}</p>
          <p className="mt-1.5 text-[0.9375rem] font-medium">
            {version.finding ? `${version.finding.severity}: ${version.finding.title}` : 'No findings'}
          </p>
          <p className="mt-1.5 text-[0.9375rem] text-panel-muted">{version.why}</p>
        </div>
        {version.trace.length > 0 ? (
          <div>
            <h5 className="text-sm text-panel-muted">The path CodeLens found</h5>
            <ol className="mt-2 space-y-1.5 text-[0.9375rem] leading-snug">
              {version.trace.map((item, index) => (
                <li key={item.line} className="flex gap-2.5">
                  <span aria-hidden="true" className={cn('w-4 shrink-0 font-semibold tabular-nums', index === lastStep ? 'text-stop' : 'text-iris')}>
                    {index + 1}
                  </span>
                  <span>
                    <span className="text-panel-muted">Line {item.line}: </span>
                    {item.note}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <p className="text-[0.9375rem] text-panel-muted">CodeLens found no path from the visitor to the query.</p>
        )}
      </div>
    </DemoPanel>
  );
}
