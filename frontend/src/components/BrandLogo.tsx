type BrandLogoProps = {
  size?: number;
  tagline?: string;
  large?: boolean;
  hideTaglineOnMobile?: boolean;
  className?: string;
};

export function BrandMark({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={`shrink-0 ${className}`}
    >
      <rect x="1" y="1" width="38" height="38" rx="12" fill="#142B4F" />
      <path d="M10 8.5h12.5L28 14v17.5H10v-23Z" fill="white" />
      <path d="M22 8.5V14h6" fill="#DCE9FF" />
      <path d="M14 18h10M14 22h8M14 26h6" stroke="#245FDB" strokeWidth="2" strokeLinecap="round" />
      <circle cx="30" cy="23" r="4" fill="#FFC857" stroke="#142B4F" strokeWidth="1.5" />
      <path d="M33.2 19.8a4.6 4.6 0 0 1 0 6.4M35.5 17.4a8 8 0 0 1 0 11.2" stroke="#62D6C5" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export default function BrandLogo({ size = 40, tagline, large = false, hideTaglineOnMobile = false, className = "" }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark size={size} />
      <span className="min-w-0">
        <span className={`block whitespace-nowrap font-extrabold leading-tight tracking-tight text-[#152B4B] ${large ? "text-lg sm:text-xl" : "text-base"}`}>
          Exam <span className="text-[#245FDB]">Signal IN</span>
        </span>
        {tagline && <span className={`mt-0.5 block text-[10px] font-medium leading-tight text-[#62748C] ${hideTaglineOnMobile ? "hidden sm:block" : ""}`}>{tagline}</span>}
      </span>
    </span>
  );
}
