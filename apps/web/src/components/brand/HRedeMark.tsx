// Modified for H Rede on 2026-12-15. Based on Rakazo, Apache-2.0.

/** The H monogram and the wordmark. The name is exactly "H Rede". */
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
      <svg
        viewBox="0 0 32 32"
        aria-hidden={Boolean(1)}
        className={`size-7 shrink-0 ${markClassName ?? ""}`}
      >
        <rect width="32" height="32" rx="8" className="fill-primary" />
        <path
          className="fill-primary-foreground"
          d="M9 8h3.2v6.2h7.6V8H23v16h-3.2v-6.6H12.2V24H9V8z"
        />
      </svg>
      {word ? (
        <span className="truncate font-sans text-body-lg font-medium leading-none tracking-tight">
          H Rede
        </span>
      ) : null}
    </span>
  );
}
