/** Wordmark: a hairline spire rising out of a waveform. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true" fill="none">
      <path d="M14 2 L17 20 L11 20 Z" fill="currentColor" />
      <path
        d="M1 22h4l2-3 2 6 2-4h6l2-3 2 5 2-3h4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
