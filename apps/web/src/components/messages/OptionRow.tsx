import { majorityDirection } from "@rakazo/chat-ui/text-direction";
import { Button, cn } from "@rakazo/ui-web";
import type { ReactElement, ReactNode } from "react";

/** Visible text under a node, for choosing its direction; hidden spans count like any other text. */
function nodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (node && typeof node === "object" && "props" in node)
    return nodeText((node as ReactElement<{ children?: ReactNode }>).props.children);
  return "";
}

/** A lettered answer row for question cards; it only fills on hover, and its letter fills once chosen. */
export function OptionRow({
  letter,
  selected,
  dimmed,
  disabled,
  onClick,
  children,
}: {
  letter: string;
  selected?: boolean;
  dimmed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      variant="ghost"
      disabled={disabled}
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "h-10 w-full min-w-0 justify-start gap-3 rounded-xl px-1 whitespace-normal text-start text-[15px] leading-5 font-normal",
        selected && "h-rede-option-on bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_2px_12px_rgba(0,0,0,0.06)]",
        (selected || dimmed) && "disabled:opacity-100",
        dimmed && "text-muted-foreground",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "h-rede-ring grid size-6 shrink-0 place-items-center rounded-lg bg-card text-[12px] font-medium text-muted-foreground",
          selected && "h-rede-key-on shadow-none",
          dimmed && "text-muted-foreground",
        )}
      >
        {letter}
      </span>
      <span className="flex-1" dir={majorityDirection(nodeText(children))}>
        {children}
      </span>
    </Button>
  );
}
