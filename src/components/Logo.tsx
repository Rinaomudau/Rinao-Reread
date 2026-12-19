export default function Logo({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" role="img" aria-label="RinaoReRead logo">
      {/* recycle arrows */}
      <path d="M12 28a22 22 0 0 1 38-10" stroke="#6bb5a6" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M52 36a22 22 0 0 1-38 10" stroke="#6bb5a6" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M44 14l7 4-4 7" stroke="#6bb5a6" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 50l-7-4 4-7" stroke="#6bb5a6" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* open book */}
      <path d="M32 24c-4-3-9-3-13-2v18c4-1 9-1 13 2 4-3 9-3 13-2V22c-4-1-9-1-13 2z" fill="#fbf3e4" stroke="#5a3a22" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M32 24v18" stroke="#5a3a22" strokeWidth="2.5" />
    </svg>
  );
}
