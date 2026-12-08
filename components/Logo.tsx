export default function Logo({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Shield shape */}
      <path
        d="M40 4L12 18V42C12 58.6 24.2 73.4 40 78C55.8 73.4 68 58.6 68 42V18L40 4Z"
        fill="#c9a84c"
      />
      <path
        d="M40 8L16 20.5V42C16 56.4 26.6 69.4 40 73.6C53.4 69.4 64 56.4 64 42V20.5L40 8Z"
        fill="#0b0d11"
      />
      {/* P letter */}
      <path
        d="M28 28H38C42.4 28 46 31.6 46 36C46 40.4 42.4 44 38 44H34V54H28V28Z M34 33V39H38C39.7 39 41 37.7 41 36C41 34.3 39.7 33 38 33H34Z"
        fill="#c9a84c"
      />
      {/* Decorative accent line */}
      <line x1="48" y1="28" x2="48" y2="54" stroke="#c9a84c" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="52" y1="32" x2="52" y2="50" stroke="#c9a84c" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}
