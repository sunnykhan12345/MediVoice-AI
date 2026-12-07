export default function MediVoiceLogo({
  size = "md",
  theme = "dark",
  showWordmark = true,
  subtitle = "",
}) {
  const iconBox =
    size === "sm" ? "h-7 w-7 rounded-lg" : "h-8 w-8 rounded-lg";
  const textClass =
    theme === "light" ? "text-[#102C3A]" : "text-white";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${iconBox} bg-[#167C80] flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 12v0" />
          <path d="M8 8v8" />
          <path d="M12 5v14" />
          <path d="M16 8v8" />
          <path d="M20 12v0" />
        </svg>
      </span>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-heading font-bold tracking-[-0.02em] ${
              size === "sm" ? "text-[15px]" : "text-[17px]"
            } ${textClass}`}
          >
            MediVoice AI
          </span>
          {subtitle ? (
            <span className="text-[11px] font-medium text-[#53636C] mt-0.5">
              {subtitle}
            </span>
          ) : null}
        </span>
      )}
    </span>
  );
}
