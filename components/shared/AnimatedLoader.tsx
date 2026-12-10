import styles from "./AnimatedLoader.module.css";

interface AnimatedLoaderProps {
  /** Text shown under the icon and read aloud by screen readers. */
  label?: string;
}

/** Animated coin-into-wallet loader. Replaces the plain spinner. */
export function AnimatedLoader({ label = "Loading your records…" }: AnimatedLoaderProps) {
  return (
    <div className={styles.wrapper} role="status" aria-live="polite">
      <svg className={styles.icon} viewBox="0 0 120 120" aria-hidden="true">
        <circle className={styles.ring} cx="60" cy="60" r="52" />
        <circle className={styles.coin} cx="60" cy="20" r="10" />
        <rect className={styles.wallet} x="28" y="58" width="64" height="40" rx="8" />
        <rect className={styles.flap} x="28" y="58" width="64" height="12" rx="6" />
        <circle className={styles.clasp} cx="80" cy="82" r="4" />
      </svg>
      <p className={styles.label}>{label}</p>
    </div>
  );
}