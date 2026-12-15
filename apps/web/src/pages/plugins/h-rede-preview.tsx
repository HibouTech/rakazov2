// Modified for H Rede on 2026-12-15. Based on Rakazo, Apache-2.0.
import type { McpSourcePreset } from "@rakazo/contracts";
import { Check } from "lucide-react";

const ORDER = [
  "h-rede-nucleo",
  "h-rede-microsoft-365",
  "h-rede-google",
  "h-rede-slack",
  "h-rede-jira",
] as const;

const COPY: Record<string, { title: string; description: string }> = {
  "h-rede-nucleo": {
    title: "Núcleo de dados do Grupo H",
    description:
      "Responde produção, lojas e metas com dados de exemplo. Toda resposta mostra a fonte e a data da carga.",
  },
  "h-rede-microsoft-365": {
    title: "Microsoft 365",
    description: "Caixa, agenda e arquivos simulados.",
  },
  "h-rede-google": {
    title: "Google Workspace",
    description: "Agenda, Drive e documentos simulados.",
  },
  "h-rede-slack": {
    title: "Slack",
    description: "Canais e mensagens simulados.",
  },
  "h-rede-jira": {
    title: "Jira",
    description: "Chamados e quadros simulados.",
  },
};

const LOGO_WORDS: Record<string, string[]> = {
  "h-rede-microsoft-365": ["microsoft", "outlook", "office"],
  "h-rede-google": ["google"],
  "h-rede-slack": ["slack"],
  "h-rede-jira": ["jira"],
};

function catalogLogo(
  catalog: { name: string; logo: string | null }[],
  id: string,
): string | undefined {
  const words = LOGO_WORDS[id] ?? [];
  const item = catalog.find((entry) => {
    const name = entry.name.toLowerCase();
    return Boolean(entry.logo) && words.some((word) => name.includes(word));
  });
  return item?.logo ?? undefined;
}

/** The five simulated connectors, pinned above the real catalog. */
export function HRedePreviewSection({
  presets,
  catalog,
  onOpen,
}: {
  presets: McpSourcePreset[];
  catalog: { name: string; logo: string | null }[];
  onOpen: (preset: McpSourcePreset) => void;
}) {
  const byId = new Map(presets.map((preset) => [preset.id, preset]));
  const rows = ORDER.map((id) => byId.get(id)).filter((preset): preset is McpSourcePreset =>
    Boolean(preset),
  );
  if (!rows.length) return null;
  return (
    <section className="mb-6" data-testid="h-rede-preview-connectors">
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="text-[15px] leading-5 font-medium">Conectados nesta prévia</h3>
        <span className="h-rede-muted text-[12px] leading-4 font-medium tracking-[0.02em]">
          Dados de exemplo, sem login
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {rows.map((preset) => {
          const copy = COPY[preset.id];
          const nucleo = preset.id === "h-rede-nucleo";
          const logo = nucleo
            ? "/brand/h-app-icon.svg"
            : (catalogLogo(catalog, preset.id) ?? preset.logo);
          return (
            <article
              key={preset.id}
              className={
                nucleo
                  ? "h-rede-nucleo flex gap-3.5 rounded-2xl p-5 sm:col-span-2"
                  : "flex gap-3.5 rounded-2xl border border-border bg-card p-4"
              }
            >
              <img
                src={logo}
                alt=""
                className={
                  nucleo ? "size-12 shrink-0" : "size-10 shrink-0 rounded-xl object-contain"
                }
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <b className="text-[15px] leading-5 font-medium">{copy?.title ?? preset.name}</b>
                  {nucleo ? (
                    <>
                      <span className="rounded-full bg-card px-2 text-[12px] leading-[22px] font-medium">
                        MCP
                      </span>
                      <span className="rounded-full bg-card px-2 text-[12px] leading-[22px] font-medium">
                        Só leitura
                      </span>
                      <span className="h-rede-tag rounded-full bg-card px-2 text-[12px] leading-[22px] font-medium">
                        Exemplo
                      </span>
                    </>
                  ) : null}
                </div>
                <p className="h-rede-muted mt-1 text-[13px] leading-[18px]">{copy?.description}</p>
                {nucleo ? null : (
                  <span className="h-rede-tag mt-2.5 inline-flex h-[22px] items-center rounded-full px-2 text-[12px] font-medium">
                    Exemplo
                  </span>
                )}
              </div>
              <button
                type="button"
                className={
                  nucleo
                    ? "h-rede-connected inline-flex h-8 shrink-0 items-center gap-1.5 self-start rounded-full px-3 text-[13px] font-medium"
                    : "h-rede-connected-soft inline-flex h-8 shrink-0 items-center gap-1.5 self-start rounded-full px-3 text-[13px] font-medium"
                }
                onClick={() => onOpen(preset)}
              >
                <Check className="size-3.5" strokeWidth={2.4} aria-hidden />
                Conectado
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export const H_REDE_PREVIEW_CATEGORY = "h-rede";
