// Modified for H Rede on 2026-12-15. Based on Rakazo, Apache-2.0.
import type { McpSourcePreset } from "@rakazo/contracts";

/** Fixed load date for every simulated answer. Not a live feed. */
export const H_REDE_SAMPLE_DATE = "2026-12-01";
export const H_REDE_SAMPLE_DATE_LABEL = "1 de dezembro de 2026";

export type HRedeSourceId =
  | "h-rede-nucleo"
  | "h-rede-microsoft-365"
  | "h-rede-google"
  | "h-rede-slack"
  | "h-rede-jira";

type HRedeSource = {
  id: HRedeSourceId;
  name: string;
  description: string;
  tool: string;
  fonte: string;
  answer: string;
};

const MARK = svgLogo(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0E6B56"/><path fill="#F7F4EF" d="M9 8h3.2v6.2h7.6V8H23v16h-3.2v-6.6H12.2V24H9V8z"/></svg>',
);

/** Simulated connectors. Every figure is labeled exemplo. */
export const H_REDE_SOURCES: readonly HRedeSource[] = [
  {
    id: "h-rede-nucleo",
    name: "Núcleo de dados",
    description: "Leitura simulada do Núcleo de dados do Grupo H. Cada resposta traz fonte e data.",
    tool: "consultar_nucleo",
    fonte: "Núcleo de dados do Grupo H",
    answer:
      "Faturamento de exemplo em novembro de 2026: R$ 1.284.600, em 42 lojas de exemplo. O número é fictício.",
  },
  {
    id: "h-rede-microsoft-365",
    name: "Microsoft 365 (exemplo)",
    description: "Caixa, agenda e arquivos simulados. Sem login.",
    tool: "consultar_microsoft_365",
    fonte: "Microsoft 365 (exemplo)",
    answer:
      'Caixa de exemplo: 3 mensagens não lidas. Assunto mais recente: "Fechamento de novembro (exemplo)", de ana.exemplo@grupo-h.example.',
  },
  {
    id: "h-rede-google",
    name: "Google Workspace (exemplo)",
    description: "Agenda, Drive e documentos simulados. Sem login.",
    tool: "consultar_google",
    fonte: "Google Workspace (exemplo)",
    answer:
      "Agenda de exemplo, 2 de dezembro de 2026: 09:30 Reunião de lojas (exemplo), 14:00 Revisão do Núcleo (exemplo).",
  },
  {
    id: "h-rede-slack",
    name: "Slack (exemplo)",
    description: "Canais e mensagens simulados. Sem login.",
    tool: "consultar_slack",
    fonte: "Slack (exemplo)",
    answer:
      'Canal #rede-exemplo: "O painel de novembro está no Núcleo (exemplo)." Enviada em 1 de dezembro de 2026.',
  },
  {
    id: "h-rede-jira",
    name: "Jira (exemplo)",
    description: "Chamados simulados. Sem login.",
    tool: "consultar_jira",
    fonte: "Jira (exemplo)",
    answer:
      'Chamados abertos de exemplo: HREDE-12 "Conferir fonte do faturamento" e HREDE-18 "Atualizar a data da carga".',
  },
];

const BY_ID = new Map(H_REDE_SOURCES.map((source) => [source.id, source]));

export function hRedeSource(id: string): HRedeSource | undefined {
  return BY_ID.get(id as HRedeSourceId);
}

/** Featured, no-auth presets on this deployment's own mock MCP. */
export function hRedeMockPresets(webOrigin: string): McpSourcePreset[] {
  const origin = new URL(webOrigin).origin;
  return H_REDE_SOURCES.map((source) => ({
    id: source.id,
    name: source.name,
    description: source.description,
    logo: MARK,
    site: origin,
    url: `${origin}/api/h-rede/mcp/${source.id}`,
    noAuth: Boolean(1),
    featured: Boolean(1),
    connectHint: "Simulado. Sem login. As respostas são exemplo, com fonte e data.",
  }));
}

function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function detectSource(folded: string): HRedeSource | undefined {
  if (/\bjira\b|chamado/.test(folded)) return hRedeSource("h-rede-jira");
  if (/\bslack\b/.test(folded)) return hRedeSource("h-rede-slack");
  if (/microsoft|outlook|\b365\b|caixa de entrada/.test(folded))
    return hRedeSource("h-rede-microsoft-365");
  if (/google|agenda|planilha/.test(folded)) return hRedeSource("h-rede-google");
  if (/nucleo|faturamento|vendas|grupo h|\bh rede\b/.test(folded))
    return hRedeSource("h-rede-nucleo");
  if (/\bexemplo\b/.test(folded)) return hRedeSource("h-rede-nucleo");
  return undefined;
}

/** Portuguese answer for the scripted demo, or undefined when the text is not a demo question. */
export function hRedeDemoReply(text: string): string | undefined {
  if (text.length > 4000) return undefined;
  const source = detectSource(fold(text.slice(0, 800)));
  if (!source) return undefined;
  return [
    source.answer,
    "",
    "exemplo",
    `Fonte: ${source.fonte}`,
    `Data da carga: ${H_REDE_SAMPLE_DATE_LABEL} (${H_REDE_SAMPLE_DATE})`,
  ].join("\n");
}

export type HRedeMcpMessage = {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: { name?: string; arguments?: Record<string, unknown> };
};

/** Minimal MCP JSON-RPC for one simulated source. Notifications return null. */
export function hRedeMcpRpc(sourceId: string, message: HRedeMcpMessage): unknown {
  const source = hRedeSource(sourceId);
  if (!source) {
    return rpcError(message.id, -32602, "Fonte simulada desconhecida.");
  }
  if (!message.method || message.id === undefined || message.id === null) return null;
  if (message.method === "initialize") {
    return rpcResult(message.id, {
      protocolVersion: "2025-03-26",
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: source.name, version: "0.1.0-exemplo" },
      instructions: "Dados de exemplo. Cada resposta inclui fonte e data da carga.",
    });
  }
  if (message.method === "tools/list") {
    return rpcResult(message.id, {
      tools: [
        {
          name: source.tool,
          description: `${source.description} Sempre devolve exemplo, fonte e data.`,
          inputSchema: {
            type: "object",
            properties: {
              pergunta: { type: "string", description: "O que consultar no exemplo." },
            },
          },
        },
      ],
    });
  }
  if (message.method === "tools/call") {
    const asked = message.params?.name;
    if (asked && asked !== source.tool) {
      return rpcError(message.id, -32602, "Ferramenta simulada desconhecida.");
    }
    const text = hRedeDemoReply(source.name) ?? source.answer;
    return rpcResult(message.id, {
      content: [{ type: "text", text }],
      isError: false,
    });
  }
  if (message.method === "ping") return rpcResult(message.id, {});
  return rpcError(message.id, -32601, "Método não simulado.");
}

function rpcResult(id: string | number | null | undefined, result: unknown) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function rpcError(id: string | number | null | undefined, code: number, message: string) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

function svgLogo(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
