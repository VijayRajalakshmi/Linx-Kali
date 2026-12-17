export function BrandLogo({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="KALI // ARSENAL Logo"
      style={{ flexShrink: 0, display: 'block' }}
    >
      <rect width="64" height="64" rx="12" fill="#0b1018" />
      <rect x="1.5" y="1.5" width="61" height="61" rx="10.5" stroke="#1e293b" strokeWidth="2" />
      {/* Tactical Hex Shield */}
      <path
        d="M32 10L51 19.5V34.5C51 45.2 42.9 52.8 32 56C21.1 52.8 13 45.2 13 34.5V19.5L32 10Z"
        fill="#07090d"
        stroke="#38bdf8"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Terminal Prompt Chevron */}
      <path
        d="M23 26L29.5 32L23 38"
        stroke="#34d399"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Terminal Cursor Underscore */}
      <path
        d="M32.5 38H41"
        stroke="#38bdf8"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Apex Node */}
      <circle cx="32" cy="18" r="2.2" fill="#38bdf8" />
    </svg>
  );
}
