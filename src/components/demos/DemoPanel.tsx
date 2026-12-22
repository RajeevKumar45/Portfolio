import { useId, type ReactNode } from 'react';

interface DemoPanelProps {
  title: string;
  /** What visitors should do. */
  intro: string;
  /** Where the logic comes from and what is left out. */
  source: string;
  children: ReactNode;
}

/** Shared frame for the interactive demos. */
export function DemoPanel({ title, intro, source, children }: DemoPanelProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} data-demo="" className="panel p-5 sm:p-7">
      <h4 id={titleId} className="display text-[1.375rem] sm:text-[1.625rem]">
        {title}
      </h4>
      <p className="mt-2 max-w-[38rem] text-[0.9375rem] text-panel-muted">{intro}</p>
      <div className="mt-6">{children}</div>
      <p className="mt-6 border-t border-panel-line pt-4 text-[0.8125rem] leading-relaxed text-panel-muted">{source}</p>
    </section>
  );
}
