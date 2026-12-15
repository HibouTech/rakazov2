import type { ReactNode } from "react";
import { createContext, useContext, useMemo, useState } from "react";

export type ThemeName = "light" | "dark";
export type Moment = "manha" | "tarde";

export interface AgentRow {
  id: string;
  avatar: string;
  label: string;
  name: string;
  line: string;
  kind: "" | "need" | "hard";
  mark: "" | "need" | "hard" | "work" | "off";
}

export const MANHA: AgentRow[] = [
  {
    id: "propostas",
    avatar: "c-credito",
    label: "Avatar Crédito",
    name: "Envio de propostas",
    line: "Quer enviar 3 propostas",
    kind: "need",
    mark: "need",
  },
  {
    id: "relatorio",
    avatar: "a5",
    label: "Avatar 5",
    name: "Relatório de parceiros",
    line: "Parou: pede login no 365",
    kind: "hard",
    mark: "hard",
  },
  {
    id: "celcoin",
    avatar: "a7",
    label: "Avatar 7",
    name: "Conciliação Celcoin",
    line: "Conciliando 86 de 140 TEDs",
    kind: "",
    mark: "work",
  },
  {
    id: "resumo",
    avatar: "a4",
    label: "Avatar 4",
    name: "Resumo do dia",
    line: "Lendo 41 e-mails",
    kind: "",
    mark: "work",
  },
  {
    id: "carteira",
    avatar: "c-invest",
    label: "Avatar Invest",
    name: "Carteira de aplicações",
    line: "Atualizou às 08:10",
    kind: "",
    mark: "",
  },
  {
    id: "agenda",
    avatar: "c-educa",
    label: "Avatar Educa",
    name: "Agenda de turmas",
    line: "Amanhã, 08:00",
    kind: "",
    mark: "",
  },
  {
    id: "apolices",
    avatar: "c-seguros",
    label: "Avatar Seguros",
    name: "Renovação de apólices",
    line: "Pausado por você",
    kind: "",
    mark: "off",
  },
];

export const TARDE: AgentRow[] = [
  {
    id: "repasses",
    avatar: "a1",
    label: "Avatar 1",
    name: "Conferência de repasses",
    line: "Quer postar no Slack",
    kind: "need",
    mark: "need",
  },
  {
    id: "propostas",
    avatar: "c-credito",
    label: "Avatar Crédito",
    name: "Envio de propostas",
    line: "Enviou 3 propostas às 09:05",
    kind: "",
    mark: "",
  },
  {
    id: "relatorio",
    avatar: "a5",
    label: "Avatar 5",
    name: "Relatório de parceiros",
    line: "Voltou a rodar",
    kind: "",
    mark: "work",
  },
  {
    id: "celcoin",
    avatar: "a7",
    label: "Avatar 7",
    name: "Conciliação Celcoin",
    line: "Conciliando 122 de 140 TEDs",
    kind: "",
    mark: "work",
  },
  {
    id: "resumo",
    avatar: "a4",
    label: "Avatar 4",
    name: "Resumo do dia",
    line: "4 e-mails separados",
    kind: "",
    mark: "",
  },
  {
    id: "carteira",
    avatar: "c-invest",
    label: "Avatar Invest",
    name: "Carteira de aplicações",
    line: "Atualizou às 08:10",
    kind: "",
    mark: "",
  },
  {
    id: "agenda",
    avatar: "c-educa",
    label: "Avatar Educa",
    name: "Agenda de turmas",
    line: "Amanhã, 08:00",
    kind: "",
    mark: "",
  },
  {
    id: "apolices",
    avatar: "c-seguros",
    label: "Avatar Seguros",
    name: "Renovação de apólices",
    line: "Pausado por você",
    kind: "",
    mark: "off",
  },
];

export const AVATARS = [
  { file: "a1", label: "Avatar 1" },
  { file: "c-credito", label: "Avatar Crédito" },
  { file: "a2", label: "Avatar 2" },
  { file: "c-invest", label: "Avatar Invest" },
  { file: "a3", label: "Avatar 3" },
  { file: "c-seguros", label: "Avatar Seguros" },
  { file: "a4", label: "Avatar 4" },
  { file: "c-educa", label: "Avatar Educa" },
  { file: "a5", label: "Avatar 5" },
  { file: "a6", label: "Avatar 6" },
  { file: "a7", label: "Avatar 7" },
  { file: "a8", label: "Avatar 8" },
] as const;

export function svg(file: string) {
  return `/h/svg/${file}.svg`;
}

export function Av({
  file,
  label,
  size,
  mark,
}: {
  file: string;
  label: string;
  size?: "s24" | "s32" | "s36" | "s40" | "s48" | "s96";
  mark?: string;
}) {
  return (
    <span className={["av", size, mark].filter(Boolean).join(" ")}>
      <img src={svg(file)} alt={label} />
    </span>
  );
}

interface ShellState {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  menu: boolean;
  setMenu: (open: boolean) => void;
  listening: boolean;
  setListening: (on: boolean) => void;
  celcoinStopped: boolean;
  stopCelcoin: () => void;
  m365: "expired" | "connected";
  reconnectM365: () => void;
  jira: boolean;
  connectJira: () => void;
  mcp: string | null;
  addMcp: (name: string) => void;
  propostas: "pending" | "approved" | "skipped";
  setPropostas: (next: "pending" | "approved" | "skipped") => void;
  details: boolean;
  setDetails: (on: boolean) => void;
  skippedToday: boolean;
  skipToday: () => void;
  compare: boolean;
  setCompare: (on: boolean) => void;
  slack: "pending" | "posted" | "skipped";
  setSlack: (next: "pending" | "posted" | "skipped") => void;
  editSlack: boolean;
  setEditSlack: (on: boolean) => void;
  running: Record<string, "work" | "idle" | "off">;
  setRunning: (id: string, next: "work" | "idle" | "off") => void;
  extra: AgentRow[];
  addAgent: (row: AgentRow) => void;
  draft: string;
  setDraft: (text: string) => void;
  replies: { role: "user" | "h"; text: string }[];
  send: (text: string) => void;
  help: boolean;
  setHelp: (on: boolean) => void;
  mailNote: string | null;
  sendLink: (email: string) => void;
  ssoNote: string | null;
  setSsoNote: (text: string | null) => void;
}

const ShellContext = createContext<ShellState | null>(null);

export function useShell() {
  const value = useContext(ShellContext);
  if (!value) throw new Error("H Rede shell ausente");
  return value;
}

function readTheme(): ThemeName {
  const query = new URLSearchParams(window.location.search).get("tema");
  if (query === "escuro") return "dark";
  if (query === "claro") return "light";
  return window.localStorage.getItem("h-rede-tema") === "dark" ? "dark" : "light";
}

export function ShellProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeName>(readTheme);
  const [menu, setMenu] = useState(false);
  const [listening, setListening] = useState(false);
  const [celcoinStopped, setCelcoinStopped] = useState(false);
  const [m365, setM365] = useState<"expired" | "connected">("expired");
  const [jira, setJira] = useState(false);
  const [mcp, setMcp] = useState<string | null>(null);
  const [propostas, setPropostas] = useState<"pending" | "approved" | "skipped">("pending");
  const [details, setDetails] = useState(false);
  const [skippedToday, setSkippedToday] = useState(false);
  const [compare, setCompare] = useState(false);
  const [slack, setSlack] = useState<"pending" | "posted" | "skipped">("pending");
  const [editSlack, setEditSlack] = useState(false);
  const [running, setRunningState] = useState<Record<string, "work" | "idle" | "off">>({});
  const [extra, setExtra] = useState<AgentRow[]>([]);
  const [draft, setDraft] = useState("");
  const [replies, setReplies] = useState<{ role: "user" | "h"; text: string }[]>([]);
  const [help, setHelp] = useState(false);
  const [mailNote, setMailNote] = useState<string | null>(null);
  const [ssoNote, setSsoNote] = useState<string | null>(null);

  const value = useMemo<ShellState>(
    () => ({
      theme,
      setTheme(next) {
        window.localStorage.setItem("h-rede-tema", next);
        setThemeState(next);
        setMenu(false);
      },
      menu,
      setMenu,
      listening,
      setListening,
      celcoinStopped,
      stopCelcoin() {
        setCelcoinStopped(Boolean(1));
      },
      m365,
      reconnectM365() {
        setM365("connected");
      },
      jira,
      connectJira() {
        setJira(Boolean(1));
      },
      mcp,
      addMcp(name) {
        setMcp(name);
      },
      propostas,
      setPropostas,
      details,
      setDetails,
      skippedToday,
      skipToday() {
        setSkippedToday(Boolean(1));
      },
      compare,
      setCompare,
      slack,
      setSlack,
      editSlack,
      setEditSlack,
      running,
      setRunning(id, next) {
        setRunningState((current) => ({ ...current, [id]: next }));
      },
      extra,
      addAgent(row) {
        setExtra((current) => [row, ...current]);
      },
      draft,
      setDraft,
      replies,
      send(text) {
        const spoken = text.trim();
        if (!spoken) return;
        const answer = spoken.toLocaleLowerCase("pt-BR").includes("agente")
          ? "Dá. São três perguntas e ele começa hoje. Abri o rascunho aqui do lado."
          : "Deixa comigo. Vou fazer isso em segundo plano e te aviso aqui. O número, se aparecer, é fictício. Exemplo.";
        setReplies((current) => [
          ...current,
          { role: "user", text: spoken },
          { role: "h", text: answer },
        ]);
        setDraft("");
      },
      help,
      setHelp,
      mailNote,
      sendLink(email) {
        const address = email.trim();
        setMailNote(
          address
            ? `Anotado o link de exemplo para ${address}. Na prévia, entre com a conta de demonstração.`
            : "Escreva um e-mail de exemplo para eu anotar o link.",
        );
      },
      ssoNote,
      setSsoNote,
    }),
    [
      theme,
      menu,
      listening,
      celcoinStopped,
      m365,
      jira,
      mcp,
      propostas,
      details,
      skippedToday,
      compare,
      slack,
      editSlack,
      running,
      extra,
      draft,
      replies,
      help,
      mailNote,
      ssoNote,
    ],
  );

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}
