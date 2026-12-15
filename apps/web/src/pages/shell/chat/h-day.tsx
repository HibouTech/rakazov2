import type { Bot, ThreadMessage } from "@rakazo/contracts";
import { BotAvatar } from "@rakazo/ui-web";
import { useEffect, useState } from "react";
import type { createSpaceRpc } from "../../../lib/query/rpc";

const MARKER = "\nh-rede-day\n";

export interface HDayBrief {
  hello: string;
  lede: string;
  proposals: { id: string; line: string; amount: string }[];
  month: string;
  source: string;
  loaded: string;
  running: string;
  afternoon?: {
    hello: string;
    lede: string;
    slack: string;
    slackSmall: string;
    note: string;
    meanwhile: string;
    running: string;
  };
}

export function readHDay(messages: readonly ThreadMessage[]): HDayBrief | null {
  const opener = messages.find((message) => message.role === "bot");
  const text = opener?.blocks.find((block) => block.kind === "text")?.text ?? "";
  const at = text.indexOf(MARKER);
  if (at < 0) return null;
  try {
    return JSON.parse(text.slice(at + MARKER.length)) as HDayBrief;
  } catch {
    return null;
  }
}

export function HDayView({
  brief,
  botId,
  rpc,
  onOpenIntegrations,
}: {
  brief: HDayBrief;
  botId: string;
  rpc: ReturnType<typeof createSpaceRpc>;
  onOpenIntegrations: () => void;
}) {
  const [theme, setTheme] = useState(
    document.documentElement.dataset.theme === "dark" ? "dark" : "light",
  );
  useEffect(() => {
    const read = () =>
      setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: Boolean(1),
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);
  const now = new Date();
  const weekday = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"][
    now.getDay()
  ];
  const month = now.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });

  async function say(text: string) {
    await rpc.threads.send({ botId, text, clientNonce: `day-${Date.now()}` });
  }

  if (theme === "dark" && brief.afternoon) {
    const later = brief.afternoon;
    return (
      <div className="h-rede h-rede-embed" data-h-day="" data-theme={theme}>
        <div className="scroll">
          <div className="col pad">
            <div className="date">
              {weekday}, {month}
            </div>
            <h1 className="hello">{later.hello}</h1>
            <p className="lede">
              <b>{later.lede}</b> O resto eu sigo.
            </p>
            <div className="msg">
              <span className="av">
                <img src="/h/svg/h-orb-avatar.svg" alt="" />
              </span>
              <div>
                <p>{later.note}</p>
                <div className="card need">
                  <div className="ch">
                    <span className="av s32">
                      <img src="/h/svg/a1.svg" alt="" />
                    </span>
                    <div className="tt">
                      <b>{later.slack}</b>
                      <small>{later.slackSmall}</small>
                    </div>
                    <span className="pill need hm">Precisa de você</span>
                  </div>
                  <div className="cf split">
                    <span className="note">Só posta se você aprovar.</span>
                    <button type="button" className="btn g" onClick={() => void say("Não postar")}>
                      Não postar
                    </button>
                    <button
                      type="button"
                      className="btn y"
                      onClick={() => void say("Ver prévia do Slack")}
                    >
                      Ver prévia
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="msg">
              <span className="av">
                <img src="/h/svg/h-orb-avatar.svg" alt="" />
              </span>
              <div>
                <p>{later.meanwhile}</p>
                <div className="chips">
                  <button
                    type="button"
                    className="chip"
                    onClick={() => void say("Quais e-mails pedem resposta?")}
                  >
                    Quais e-mails pedem resposta?
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => void say("Quero um agente que ")}
                  >
                    Criar um agente
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-rede h-rede-embed" data-h-day="" data-theme={theme}>
      <div className="scroll">
        <div className="col pad">
          <div className="date">
            {weekday}, {month}
          </div>
          <h1 className="hello">{brief.hello}</h1>
          <p className="lede">
            <b>Duas coisas precisam de você.</b> O resto eu sigo.
          </p>
          <div className="msg">
            <span className="av">
              <img src="/h/svg/h-orb-avatar.svg" alt="" />
            </span>
            <div>
              <p>
                Enquanto você chegava, o <b>Resumo do dia</b> separou 4 e-mails que pedem resposta e
                a <b>Conciliação Celcoin</b> já conferiu 86 de 140 TEDs. A primeira coisa é sua:
              </p>
              <div className="card need">
                <div className="ch">
                  <span className="av s32">
                    <img src="/h/svg/c-credito.svg" alt="" />
                  </span>
                  <div className="tt">
                    <b>Enviar 3 propostas para a UY3?</b>
                    <small>Envio de propostas · Exemplo</small>
                  </div>
                  <span className="pill need hm">Precisa de você</span>
                </div>
                <div className="rows">
                  {brief.proposals.map((row) => (
                    <div className="row" key={row.id}>
                      <b>{row.id}</b>
                      <span className="sep" aria-hidden={Boolean(1)}>
                        ·
                      </span>
                      <span className="mu">{row.line}</span>
                      <span className="r">{row.amount}</span>
                    </div>
                  ))}
                </div>
                <div className="cf split">
                  <span className="note">Nada sai sem você.</span>
                  <button type="button" className="btn g" onClick={() => void say("Não enviar")}>
                    Não enviar
                  </button>
                  <button
                    type="button"
                    className="btn o hm"
                    onClick={() => void say("Ver detalhes das 3 propostas")}
                  >
                    Ver detalhes
                  </button>
                  <button type="button" className="btn y" onClick={() => void say("Aprovar envio")}>
                    Aprovar envio
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="msg">
            <span className="av">
              <img src="/h/svg/h-orb-avatar.svg" alt="" />
            </span>
            <div>
              <p>
                A segunda: o <b>Relatório de parceiros</b> parou às 07:02 porque o Microsoft 365
                pediu login de novo. Leva dez segundos.
              </p>
              <div className="chips">
                <button type="button" className="chip" onClick={onOpenIntegrations}>
                  Reconectar Microsoft 365
                </button>
                <button type="button" className="chip" onClick={() => void say("Pular o de hoje")}>
                  Pular o de hoje
                </button>
              </div>
            </div>
          </div>
          <div className="msg">
            <span className="av">
              <img src="/h/svg/h-orb-avatar.svg" alt="" />
            </span>
            <div>
              <p>{brief.month}</p>
              <span className="src">
                <img className="mark" src="/h/svg/h-mark-inverse.svg" alt="" />
                {brief.source}
                <span className="dot" />
                {brief.loaded}
                <span className="dot" />
                Exemplo
              </span>
              <div className="chips">
                <button
                  type="button"
                  className="chip"
                  onClick={() => void say("Comparar por parceiro")}
                >
                  Comparar por parceiro
                </button>
                <button
                  type="button"
                  className="chip"
                  onClick={() => void say("Quero um agente que ")}
                >
                  Criar um agente
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

type AgentKind = "need" | "hard" | "work" | "idle" | "off";

function asKind(value: string | undefined): AgentKind | null {
  if (
    value === "need" ||
    value === "hard" ||
    value === "work" ||
    value === "idle" ||
    value === "off"
  ) {
    return value;
  }
  return null;
}

/** Morning fields, or the afternoon pair when the theme is dark and the seed stored one. */
export function hAgentFace(
  description: string,
  dark: boolean,
): { kind: AgentKind; line: string; when: string } {
  const [kind, line, when, laterKind, laterLine] = description.split("|");
  const morning = asKind(kind);
  const afternoon = asKind(laterKind);
  if (dark && afternoon && laterLine) {
    return { kind: afternoon, line: laterLine, when: when || "" };
  }
  if (morning) return { kind: morning, line: line || "", when: when || "" };
  return { kind: "idle", line: description, when: "" };
}

const PILL: Record<AgentKind, string> = {
  need: "Precisa de você",
  hard: "Falhou",
  work: "Trabalhando",
  idle: "Em dia",
  off: "Pausado",
};

export function HAgentsPanel({
  bots,
  rpc,
  onOpen,
  onCreate,
  onReconnect,
  onChanged,
}: {
  bots: readonly Bot[];
  rpc: ReturnType<typeof createSpaceRpc>;
  onOpen: (id: string) => void;
  onCreate: () => void;
  onReconnect: () => void;
  onChanged: () => void;
}) {
  const [theme, setTheme] = useState(
    document.documentElement.dataset.theme === "dark" ? "dark" : "light",
  );
  const [tab, setTab] = useState<"all" | "need" | "work" | "off">("all");
  useEffect(() => {
    const read = () =>
      setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: Boolean(1),
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);
  const shown = bots.filter((bot) => !bot.archivedAt && bot.name !== "H");
  const rows = shown.map((bot) => ({
    bot,
    state: hAgentFace(bot.description, theme === "dark"),
  }));
  const counts = {
    all: rows.length,
    need: rows.filter((row) => row.state.kind === "need" || row.state.kind === "hard").length,
    work: rows.filter((row) => row.state.kind === "work").length,
    off: rows.filter((row) => row.state.kind === "off").length,
  };
  const visible = rows.filter((row) => {
    if (tab === "all") return Boolean(1);
    if (tab === "need") return row.state.kind === "need" || row.state.kind === "hard";
    return row.state.kind === tab;
  });

  async function setKind(bot: Bot, kind: AgentKind, line: string) {
    await rpc.bots.update({ botId: bot.id, description: `${kind}|${line}|Agora` });
    onChanged();
  }

  return (
    <div className="h-rede h-rede-embed min-w-0 flex-1" data-theme={theme}>
      <div className="page">
        <div className="pw">
          <div className="ph1">
            <div className="tt">
              <h1>Agentes</h1>
              <p>{counts.all} agentes de exemplo</p>
            </div>
            <button type="button" className="btn p" onClick={onCreate}>
              Novo agente
            </button>
          </div>
          <div className="segwrap">
            <div className="seg">
              {(
                [
                  ["all", "Todos", counts.all],
                  ["need", "Precisam de você", counts.need],
                  ["work", "Trabalhando", counts.work],
                  ["off", "Pausados", counts.off],
                ] as const
              ).map(([id, label, count]) => (
                <button
                  key={id}
                  type="button"
                  className={tab === id ? "on" : undefined}
                  onClick={() => setTab(id)}
                >
                  {label} {id === "need" ? <b className="c">{count}</b> : <em>{count}</em>}
                </button>
              ))}
            </div>
          </div>
          <div className="lst">
            {visible.map(({ bot, state }) => (
              <div className="li" key={bot.id}>
                <div className="who">
                  <span className={`av s36 ${state.kind === "work" ? "work" : state.kind}`}>
                    <BotAvatar color={bot.color} identity={bot.id} size={36} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <b>{bot.name}</b>
                    <small>{state.line || "Exemplo"}</small>
                  </div>
                </div>
                <div className="stc">
                  <span className={`pill ${state.kind}`}>{PILL[state.kind]}</span>
                </div>
                <div className="when">{state.when}</div>
                <div className="act">
                  {state.kind === "need" ? (
                    <button type="button" className="btn y sm" onClick={() => onOpen(bot.id)}>
                      Revisar
                    </button>
                  ) : null}
                  {state.kind === "hard" ? (
                    <button type="button" className="btn p sm" onClick={onReconnect}>
                      Reconectar
                    </button>
                  ) : null}
                  {state.kind === "work" ? (
                    <button
                      type="button"
                      className="btn o sm"
                      onClick={() => void setKind(bot, "off", "Parado por você")}
                    >
                      Parar
                    </button>
                  ) : null}
                  {state.kind === "idle" ? (
                    <button
                      type="button"
                      className="btn o sm"
                      onClick={() => void setKind(bot, "work", "Rodando agora")}
                    >
                      Rodar agora
                    </button>
                  ) : null}
                  {state.kind === "off" ? (
                    <button
                      type="button"
                      className="btn o sm"
                      onClick={() => void setKind(bot, "idle", "Retomado")}
                    >
                      Retomar
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function hVisibleText(text: string): string {
  const cut = (text.split(/\nh-rede-(?:day|ask|create)\n/)[0] ?? text).trim();
  return cut.replace(/^pergunta \d+:\s*/, "");
}

export interface HAsk {
  step: number;
  total: number;
  question: string;
  options: string[];
}

export interface HCreateSpec {
  name: string;
  color: string;
  description: string;
  steps: { t: string; d: string }[];
}

export function readHFlow(
  text: string,
): { kind: "ask"; ask: HAsk } | { kind: "create"; spec: HCreateSpec } | null {
  const askAt = text.indexOf("\nh-rede-ask\n");
  if (askAt >= 0) {
    try {
      return { kind: "ask", ask: JSON.parse(text.slice(askAt + "\nh-rede-ask\n".length)) as HAsk };
    } catch {
      return null;
    }
  }
  const createAt = text.indexOf("\nh-rede-create\n");
  if (createAt >= 0) {
    try {
      return {
        kind: "create",
        spec: JSON.parse(text.slice(createAt + "\nh-rede-create\n".length)) as HCreateSpec,
      };
    } catch {
      return null;
    }
  }
  return null;
}

export function HFlowCard({
  flow,
  botId,
  rpc,
  onOpenBot,
  onChanged,
}: {
  flow: { kind: "ask"; ask: HAsk } | { kind: "create"; spec: HCreateSpec };
  botId: string;
  rpc: ReturnType<typeof createSpaceRpc>;
  onOpenBot: (id: string) => void;
  onChanged: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";

  async function answer(option: string, step: number) {
    setPicked(option);
    await rpc.threads.send({
      botId,
      text: `pergunta ${step}: ${option}`,
      clientNonce: `ask-${Date.now()}`,
    });
  }

  async function create(spec: HCreateSpec) {
    setBusy(Boolean(1));
    const created = await rpc.bots.create({
      name: spec.name,
      color: spec.color,
      description: spec.description,
    });
    await onChanged();
    setBusy(Boolean(0));
    onOpenBot(created.id);
  }

  if (flow.kind === "ask") {
    const ask = flow.ask;
    return (
      <div className="h-rede h-rede-embed" data-h-flow="" data-theme={theme}>
        <div className="card" style={{ marginTop: 12 }}>
          <div className="ch">
            <div className="tt">
              <b>
                Pergunta {ask.step} de {ask.total}
              </b>
              <small>{ask.question}</small>
            </div>
          </div>
          <div className="rows">
            {ask.options.map((option) => (
              <button
                key={option}
                type="button"
                className="row"
                disabled={picked !== null}
                onClick={() => void answer(option, ask.step)}
              >
                <span>{option}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const spec = flow.spec;
  return (
    <div className="h-rede h-rede-embed" data-h-flow="" data-theme={theme}>
      <div className="card" style={{ marginTop: 12 }}>
        <div className="ch">
          <span className="av s32">
            <img src="/h/svg/a1.svg" alt="" />
          </span>
          <div className="tt">
            <b>{spec.name}</b>
            <small>Primeira rodada · Exemplo</small>
          </div>
        </div>
        <div className="rows">
          {spec.steps.map((step) => (
            <div className="row" key={step.t}>
              <b>{step.t}</b>
              <span>{step.d}</span>
            </div>
          ))}
        </div>
        <div className="cf split">
          <span className="note">Nada começa sem você.</span>
          <button type="button" className="btn y" disabled={busy} onClick={() => void create(spec)}>
            {busy ? "Criando…" : "Criar agente"}
          </button>
        </div>
      </div>
    </div>
  );
}
