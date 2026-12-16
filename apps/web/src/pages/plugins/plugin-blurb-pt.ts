/** Short Portuguese lines for registry plugins this screen shows. Keyed by the catalog name. */
const BY_NAME: Record<string, string> = {
  attio: "Contatos e negócios.",
  calcom: "Agenda, reservas e disponibilidade.",
  calendly: "Links de agenda e eventos.",
  circleback: "Notas de reunião.",
  cloudflare: "Sites, DNS e Workers.",
  coda: "Documentos e automações.",
  craft: "Documentos e notas.",
  datadog: "Métricas, logs e alertas.",
  fathom: "Reuniões, transcrições e resumos.",
  feishu: "Documentos e mensagens.",
  gmail: "E-mail: ler, rascunhar e enviar.",
  docusign: "Assinatura de documentos.",
  figma: "Designs, componentes e variáveis.",
  github: "Repositórios, issues e pull requests.",
  hubspot: "Contatos, empresas e negócios.",
  intercom: "Conversas e artigos de ajuda.",
  neon: "Bancos Postgres.",
  salesforce: "Registros do CRM.",
  sentry: "Erros e problemas de produção.",
  stripe: "Pagamentos, clientes e assinaturas.",
  supabase: "Banco, autenticação e armazenamento.",
  vercel: "Projetos, deploys e logs.",
  zoom: "Reuniões e gravações.",
};

function withoutGrok(description: string): string {
  return description
    .replace(/plugin for Grok Build/gi, "")
    .replace(/for Grok Build/gi, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.:;])/g, "$1")
    .trim();
}

/** A mapped line, or the first sentence of the registry text with the Grok Build phrasing removed. */
export function pluginBlurbPt(entry: { id: string; name: string; description: string }): string {
  const mapped =
    BY_NAME[entry.name] ??
    BY_NAME[entry.id] ??
    BY_NAME[entry.name.toLowerCase()] ??
    BY_NAME[entry.id.split(/[:#/]/).at(-1)?.toLowerCase() ?? ""];
  if (mapped) return mapped;
  const cleaned = withoutGrok(entry.description);
  const sentence = cleaned.split(/(?<=[.!?])\s/)[0] ?? cleaned;
  return sentence.trim();
}
