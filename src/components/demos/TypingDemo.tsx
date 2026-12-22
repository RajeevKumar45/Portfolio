import { useEffect, useId, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { accuracy, countCorrect, wordsPerMinute } from '../../demos/typing';
import { cn } from '../../lib/cn';
import { DemoPanel } from './DemoPanel';

const PASSAGE = 'good software is mostly patience: small steps, clear rules and a test for each one';

export function TypingDemo() {
  const [typed, setTyped] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const done = typed.length >= PASSAGE.length;

  useEffect(() => {
    if (startedAt === null || done) return;
    const timer = window.setInterval(() => setSeconds((Date.now() - startedAt) / 1000), 250);
    return () => window.clearInterval(timer);
  }, [startedAt, done]);

  const onChange = (value: string) => {
    if (done) return;
    const time = Date.now();
    const start = startedAt ?? time;
    if (startedAt === null) setStartedAt(time);
    setSeconds((time - start) / 1000);
    setTyped(value.slice(0, PASSAGE.length));
  };

  const reset = () => {
    setTyped('');
    setStartedAt(null);
    setSeconds(0);
    inputRef.current?.focus();
  };

  const correct = countCorrect(typed, PASSAGE);
  const speed = wordsPerMinute(correct, seconds);
  const precision = accuracy(correct, typed.length);

  return (
    <DemoPanel
      title="How fast do you type?"
      intro="Type the sentence. The clock starts with your first letter."
      source="Same speed and accuracy formulas as TypeForge: five characters count as one word. Nothing you type here is saved or sent."
    >
      <p aria-hidden="true" className="text-xl leading-relaxed sm:text-2xl">
        {[...PASSAGE].map((char, index) => {
          const entered = typed[index];
          return (
            <span
              key={index}
              className={cn(
                entered === undefined && 'text-panel-muted',
                entered !== undefined && entered !== char && 'rounded-sm bg-stop/30 text-stop',
                index === typed.length && 'shadow-[inset_2px_0_0_var(--color-iris)]',
              )}
            >
              {char}
            </span>
          );
        })}
      </p>
      <label htmlFor={inputId} className="sr-only">
        Type this sentence: {PASSAGE}
      </label>
      <input
        ref={inputRef}
        id={inputId}
        type="text"
        value={typed}
        readOnly={done}
        onChange={(event) => onChange(event.target.value)}
        onPaste={(event) => event.preventDefault()}
        placeholder="Start typing here"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        className="typing-input mt-5 h-13 w-full rounded-lg border border-panel-line bg-panel-raised px-4 text-base outline-none focus:border-iris"
      />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <dl className="flex gap-10">
          <div className="flex flex-col-reverse">
            <dt className="text-sm text-panel-muted">words per minute</dt>
            <dd data-typing-speed="" className="display text-[2.5rem] tabular-nums">{speed}</dd>
          </div>
          <div className="flex flex-col-reverse">
            <dt className="text-sm text-panel-muted">accuracy</dt>
            <dd className="display text-[2.5rem] tabular-nums">{precision}%</dd>
          </div>
        </dl>
        <button type="button" onClick={reset} disabled={typed.length === 0} className="panel-button">
          <RotateCcw aria-hidden="true" className="size-4" />
          Try again
        </button>
      </div>
      <output aria-live="polite" className="sr-only">
        {done ? `Finished. ${speed} words per minute with ${precision}% accuracy.` : ''}
      </output>
    </DemoPanel>
  );
}
