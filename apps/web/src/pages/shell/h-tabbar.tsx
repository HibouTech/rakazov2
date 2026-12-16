import type { Bot, WorkspaceAppDescriptor, WorkspaceAppId } from "@rakazo/contracts";
import { Button, Popover, PopoverContent, PopoverTrigger } from "@rakazo/ui-web";
import { Ellipsis, House, LayoutGrid, Plug } from "lucide-react";
import { useEffect, useState } from "react";
import { hAgentFace } from "./chat/h-day";

const TOOL_LABEL: Record<string, string> = {
  mail: "E-mail",
  calendar: "Agenda",
  board: "Quadro",
  collections: "Coleções",
};

export function HTabBar({
  bots,
  workspaceApps,
  onIntegrations,
  onRoutines,
  onSettings,
  navigate,
  path,
}: {
  bots: readonly Bot[];
  workspaceApps: readonly WorkspaceAppDescriptor[];
  onIntegrations: () => void;
  onRoutines: () => void;
  onSettings: () => void;
  navigate: (path: string) => void;
  path: string;
}) {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");
  useEffect(() => {
    const read = () => setDark(document.documentElement.dataset.theme === "dark");
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: Boolean(1),
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);
  const agentes = path.includes("agentes=1");
  const inicio = path.startsWith("/app") && !agentes && !path.slice(4).includes("/");
  const need = bots.filter(
    (bot) =>
      !bot.archivedAt &&
      bot.name !== "H" &&
      ["need", "hard"].includes(hAgentFace(bot.description, dark).kind),
  ).length;
  const item =
    "flex h-full flex-col items-center justify-center gap-0.5 text-[11px] leading-[14px] font-medium text-muted-foreground";
  const on = "text-foreground";

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-4 border-t border-border bg-background pb-1.5 md:hidden"
      data-testid="h-tabbar"
      aria-label="Navegação"
    >
      <button
        type="button"
        className={`${item} ${inicio ? on : ""}`}
        onClick={() => navigate("/app")}
      >
        <House className="size-5" strokeWidth={1.75} aria-hidden={Boolean(1)} />
        Início
      </button>
      <button
        type="button"
        className={`${item} relative ${agentes ? on : ""}`}
        onClick={() => navigate("/app?agentes=1")}
      >
        <LayoutGrid className="size-5" strokeWidth={1.75} aria-hidden={Boolean(1)} />
        Agentes
        {need > 0 ? (
          <span className="absolute top-1.5 left-[calc(50%+8px)] grid h-4 min-w-4 place-items-center rounded-full bg-chat-user px-1 text-[10px] leading-4 font-semibold text-chat-user-foreground">
            {need}
          </span>
        ) : null}
      </button>
      <button type="button" className={item} onClick={onIntegrations}>
        <Plug className="size-5" strokeWidth={1.75} aria-hidden={Boolean(1)} />
        Integrações
      </button>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className={item} aria-label="Mais">
          <Ellipsis className="size-5" strokeWidth={1.75} aria-hidden={Boolean(1)} />
          Mais
        </PopoverTrigger>
        {open ? (
          <PopoverContent side="top" align="end" className="w-52 gap-0 p-1">
            <Button
              variant="ghost"
              className="w-full justify-start font-normal"
              onClick={() => {
                setOpen(false);
                onRoutines();
              }}
            >
              Rotinas
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start font-normal"
              onClick={() => {
                setOpen(false);
                onSettings();
              }}
            >
              Configurações
            </Button>
            {workspaceApps.length > 0 ? (
              <p className="px-2.5 pt-2 pb-0.5 text-[12px] font-medium text-muted-foreground">
                Ferramentas
              </p>
            ) : null}
            {workspaceApps.map((app) => (
              <Button
                key={app.id}
                variant="ghost"
                className="w-full justify-start font-normal"
                onClick={() => {
                  setOpen(false);
                  navigate(app.webPath);
                }}
              >
                {TOOL_LABEL[app.id as WorkspaceAppId] ?? app.id}
              </Button>
            ))}
          </PopoverContent>
        ) : null}
      </Popover>
    </nav>
  );
}
