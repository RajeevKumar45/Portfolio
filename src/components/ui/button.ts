import { cn } from '../../lib/cn';

type ButtonVariant = 'primary' | 'secondary';

const base =
  'inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg px-5 text-base font-[560] whitespace-nowrap transition-colors duration-150 [&_svg]:size-[1.05em] [&_svg]:shrink-0';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-fg text-canvas hover:bg-accent',
  secondary: 'border border-line-strong bg-surface text-fg hover:border-fg',
};

/** Class names for links and buttons that share the button look. */
export function buttonClasses(variant: ButtonVariant = 'secondary', extra?: string): string {
  return cn(base, variants[variant], extra);
}
