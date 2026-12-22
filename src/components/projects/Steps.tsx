/** How a project works, in order. */
export function Steps({ steps, label }: { steps: string[]; label: string }) {
  return (
    <ol aria-label={label} className="space-y-3">
      {steps.map((step, index) => (
        <li key={step} className="grid grid-cols-[1.75rem_1fr] text-base leading-relaxed text-fg-muted">
          <span aria-hidden="true" className="font-semibold text-accent tabular-nums">
            {index + 1}
          </span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}
