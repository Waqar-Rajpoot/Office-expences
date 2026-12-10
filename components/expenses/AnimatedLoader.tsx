interface AnimatedLoaderProps {
  /** Text shown under the icon and announced to screen readers. */
  label?: string;
}

/** Coin-drops-into-wallet loader. Replaces the plain LoaderCircle spinner. */
export function AnimatedLoader({ label = 'Loading your records…' }: AnimatedLoaderProps) {
  return (
    <div
      className="animate-fade-in flex flex-col items-center justify-center gap-3 rounded-xl border bg-background p-10 text-muted-foreground"
      role="status"
    >
      <svg viewBox="0 0 120 120" className="size-24" aria-hidden="true">
        <circle className="loader-ring stroke-primary/30" cx="60" cy="60" r="52" fill="none" strokeWidth="3" />
        <circle className="loader-coin fill-amber-500" cx="60" cy="20" r="10" />
        <rect className="loader-wallet fill-primary" x="28" y="58" width="64" height="40" rx="8" />
        <rect className="fill-primary-foreground/20" x="28" y="58" width="64" height="12" rx="6" />
        <circle className="fill-primary-foreground" cx="80" cy="82" r="4" />
      </svg>
      <p className="text-sm">{label}</p>
    </div>
  );
}