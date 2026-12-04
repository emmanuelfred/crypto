// Four-point star used beside the text logo.
export default function Mark({ className = "h-8 w-8" }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#99E39E" />
      <path
        d="M16 5c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11Z"
        fill="#000510"
      />
    </svg>
  );
}
