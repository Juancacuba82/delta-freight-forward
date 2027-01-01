export function DeltaMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M24 6 L42 40 H6 Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M24 16 L34.5 36 H13.5 Z" fill="currentColor" opacity="0.18" />
      <path
        d="M16 36 H32"
        stroke="#C4A35A"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
