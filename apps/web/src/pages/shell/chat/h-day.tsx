import type { Bot, ThreadMessage } from "@rakazo/contracts";
import { BotAvatar } from "@rakazo/ui-web";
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
  const theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  const now = new Date();
  const weekday = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"][
    now.getDay()
  ];
  const month = now.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });

  async function say(text: string) {
    await rpc.threads.send({ botId, text, clientNonce: `day-${Date.now()}` });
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
                      <span className="mu">· {row.line}</span>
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
      <div className="dock">
        <div className="col">
          <div className="run">
            <span className="av s24 work">
              <img src="/h/svg/a7.svg" alt="" />
            </span>
            <span>
              <b>Conciliação Celcoin</b> · {brief.running}
            </span>
            <button
              type="button"
              className="btn o sm"
              onClick={() => void say("Parar a Conciliação Celcoin")}
            >
              Parar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HAgentsPanel({
  bots,
  onOpen,
  onCreate,
}: {
  bots: readonly Bot[];
  onOpen: (id: string) => void;
  onCreate: () => void;
}) {
  const theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  const shown = bots.filter((bot) => !bot.archivedAt);
  return (
    <div className="h-rede h-rede-embed min-w-0 flex-1" data-theme={theme}>
      <div className="page">
        <div className="pw">
          <div className="ph1">
            <div className="tt">
              <h1>Agentes</h1>
              <p>{shown.length} agentes de exemplo</p>
            </div>
            <button type="button" className="btn p" onClick={onCreate}>
              Novo agente
            </button>
          </div>
          <div className="lst">
            {shown.map((bot) => (
              <div className="li" key={bot.id}>
                <div className="who">
                  <BotAvatar color={bot.color} identity={bot.id} size={36} />
                  <div style={{ minWidth: 0 }}>
                    <b>{bot.name}</b>
                    <small>{bot.description || "Exemplo"}</small>
                  </div>
                </div>
                <div className="act">
                  <button type="button" className="btn o sm" onClick={() => onOpen(bot.id)}>
                    Abrir
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
