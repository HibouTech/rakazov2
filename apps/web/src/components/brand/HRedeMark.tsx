// Modified for H Rede on 2026-12-15. Based on Rakazo, Apache-2.0.

/** App icon from the screen spec, plus the wordmark. The name is exactly "H Rede". */
export function HRedeMark({
  className,
  markClassName,
  word = Boolean(1),
}: {
  className?: string;
  markClassName?: string;
  word?: boolean;
}) {
  return (
    <span className={`inline-flex min-w-0 items-center gap-2 text-foreground ${className ?? ""}`}>
      <img
        src="/brand/h-app-icon.svg"
        alt=""
        className={`h-rede-app-icon size-[26px] shrink-0 ${markClassName ?? ""}`}
      />
      {word ? (
        <span className="truncate font-sans text-[16px] leading-5 font-bold tracking-[-0.03em]">
          H Rede
        </span>
      ) : null}
    </span>
  );
}
