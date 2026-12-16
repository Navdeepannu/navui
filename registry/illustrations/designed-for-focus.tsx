/** Three optical rings resolve into a single alignment. Decorative and still at rest. */
export function DesignedForFocusIllustration() {
  return (
    <div
      aria-hidden="true"
      className="navui-focus relative h-45 w-full overflow-hidden md:h-60"
    >
      <svg
        viewBox="0 0 320 200"
        fill="none"
        className="size-full text-foreground"
      >
        <path
          d="M160 28v16m0 112v16M64 100h16m160 0h16"
          stroke="currentColor"
          opacity=".18"
        />
        {[0, 1, 2].map((index) => (
          <g
            key={index}
            className={`navui-focus-ring navui-focus-ring-${index}`}
          >
            <circle
              cx="160"
              cy="100"
              r={56 - index * 12}
              stroke="currentColor"
              strokeWidth="1"
              opacity={0.25 + index * 0.2}
            />
            <circle cx="160" cy={44 + index * 12} r="2" fill="currentColor" />
          </g>
        ))}
        <circle cx="160" cy="100" r="2" fill="currentColor" opacity=".6" />
      </svg>
      <style>{`
        .navui-focus-ring { transition: transform 250ms cubic-bezier(0.23, 1, 0.32, 1); }
        .navui-focus-ring-0 { transform: translateX(-36px); }
        .navui-focus-ring-2 { transform: translateX(36px); }
        @media (hover: hover) and (pointer: fine) {
          .navui-focus:hover .navui-focus-ring { transform: translateX(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .navui-focus-ring { transition: none; }
          .navui-focus:hover .navui-focus-ring-0 { transform: translateX(-36px); }
          .navui-focus:hover .navui-focus-ring-2 { transform: translateX(36px); }
        }
      `}</style>
    </div>
  );
}

export default DesignedForFocusIllustration;
