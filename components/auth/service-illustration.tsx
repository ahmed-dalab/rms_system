/** Two-tone service poster for the sign-in panel. */
export function ServiceIllustration() {
  return (
    <svg viewBox="0 0 640 440" className="w-full" aria-hidden fill="none">
      <circle cx="312" cy="220" r="203" fill="var(--brand)" />
      <circle cx="312" cy="220" r="218" stroke="currentColor" opacity=".22" />
      <g stroke="var(--sidebar)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        {/* Serving hand and cuff */}
        <path fill="currentColor" d="M518 350l-61-27c-27-16-52-29-84-30h-94c-11 0-12 14 1 21l53 14-61-8-69-27c-16-5-23 10-13 20l87 54c20 11 94 11 116 21l68 37z" />
        <path d="M331 328l28 5c9 2 14 7 19 14M200 318l81 34 61 9M206 299l67 36 62 11" strokeWidth="3" />
        <path fill="currentColor" d="M475 320l57 23-53 94-57-24z" />
        <path fill="var(--sidebar)" d="M640 351l-119-25-66 112h185" />
        <path stroke="currentColor" strokeWidth="2" d="M640 351l-119-25-66 112m80-108-63 108" />
        <circle cx="555" cy="367" r="7" fill="currentColor" />
        <circle cx="580" cy="373" r="7" fill="currentColor" />
        {/* Cloche */}
        <path fill="currentColor" d="M298 118l-4-23a19 19 0 1 1 35 0l-4 23z" />
        <path fill="currentColor" d="M139 261c8-92 81-158 173-158s165 66 173 158z" />
        <path fill="var(--sidebar)" d="M369 115c60 25 81 87 78 146h38c-7-71-51-126-116-146z" />
        <path d="M166 236c5-21 16-38 28-53m12-13c23-22 51-32 80-38" strokeWidth="8" />
        <path d="M389 143c35 36 41 77 40 99" strokeWidth="3" />
        <rect x="124" y="251" width="376" height="16" rx="8" fill="currentColor" />
        <path fill="currentColor" d="M80 269h464l-38 25H118z" />
        <path d="M129 284h360" strokeWidth="3" />
      </g>
      <g fill="currentColor">
        <path d="M120 83q3 32 29 36-26 3-29 36-4-33-30-36 26-4 30-36M501 77q4 43 39 48-35 4-39 48-5-44-40-48 35-5 40-48M543 155q2 19 18 22-16 2-18 22-3-20-18-22 15-3 18-22" />
        <circle cx="167" cy="89" r="5" />
        <circle cx="98" cy="187" r="4" />
      </g>
    </svg>
  );
}
