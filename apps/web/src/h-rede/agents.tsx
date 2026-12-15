import type { ReactNode } from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconChat, IconPause, IconPlay, IconPlus, IconRefresh, IconStop } from "./icons";
import { AVATARS, Av, useShell } from "./model";

type Filter = "todos" | "need" | "work" | "off";

interface Listed {
  id: string;
  avatar: string;
  label: string;
  name: string;
  small: string;
  mark: string;
  pill: "need" | "hard" | "work" | "mute";
  pillText: string;
  when: string;
  action: "revisar" | "reconectar" | "parar" | "rodar" | "retomar";
}

const LIST: Listed[] = [
  {
    id: "propostas",
    avatar: "c-credito",
    label: "Avatar Crédito",
    name: "Envio de propostas",
    small: "Aguardando você para enviar 3 propostas à UY3",
    mark: "need",
    pill: "need",
    pillText: "Precisa de você",
    when: "Dias úteis, 09:00",
    action: "revisar",
  },
  {
    id: "relatorio",
    avatar: "a5",
    label: "Avatar 5",
    name: "Relatório de parceiros",
    small: "Parou às 07:02 · o Microsoft 365 pediu login",
    mark: "hard",
    pill: "hard",
    pillText: "Falhou",
    when: "Segundas, 07:00",
    action: "reconectar",
  },
  {
    id: "celcoin",
    avatar: "a7",
    label: "Avatar 7",
    name: "Conciliação Celcoin",
    small: "Conciliando as TEDs de hoje · 86 de 140",
    mark: "work",
    pill: "work",
    pillText: "Trabalhando",
    when: "Dias úteis, 07:30",
    action: "parar",
  },
  {
    id: "resumo",
    avatar: "a4",
    label: "Avatar 4",
    name: "Resumo do dia",
    small: "Lendo 41 e-mails de parceiros",
    mark: "work",
    pill: "work",
    pillText: "Trabalhando",
    when: "Todo dia, 07:00",
    action: "parar",
  },
  {
    id: "carteira",
    avatar: "c-invest",
    label: "Avatar Invest",
    name: "Carteira de aplicações",
    small: "Atualizou às 08:10 · resumo da carteira de exemplo",
    mark: "",
    pill: "mute",
    pillText: "Agendado",
    when: "Dias úteis, 08:00",
    action: "rodar",
  },
  {
    id: "agenda",
    avatar: "c-educa",
    label: "Avatar Educa",
    name: "Agenda de turmas",
    small: "Terminou às 08:04 · 6 turmas confirmadas",
    mark: "",
    pill: "mute",
    pillText: "Agendado",
    when: "Dias úteis, 08:00",
    action: "rodar",
  },
  {
    id: "apolices",
    avatar: "c-seguros",
    label: "Avatar Seguros",
    name: "Renovação de apólices",
    small: "Pausado por você ontem, 18:20",
    mark: "off",
    pill: "mute",
    pillText: "Pausado",
    when: "Dias úteis, 10:00",
    action: "retomar",
  },
];

export function Agents({ modal }: { modal: boolean }) {
  const shell = useShell();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>("todos");
  const [picked, setPicked] = useState("c-invest");
  const [name, setName] = useState("Carteira de aplicações");

  const rows = LIST.filter((row) => {
    const override = shell.running[row.id];
    const mark =
      override === "work"
        ? "work"
        : override === "off"
          ? "off"
          : override === "idle"
            ? ""
            : row.mark;
    if (filter === "todos") return Boolean(1);
    if (filter === "need") return mark === "need" || mark === "hard";
    if (filter === "work") return mark === "work";
    return mark === "off";
  });

  function act(row: Listed) {
    if (row.action === "revisar") navigate("/h");
    if (row.action === "reconectar") navigate("/h/integracoes");
    if (row.action === "parar") shell.setRunning(row.id, "off");
    if (row.action === "rodar") shell.setRunning(row.id, "work");
    if (row.action === "retomar") shell.setRunning(row.id, "idle");
  }

  return (
    <>
      <div className="page">
        <div className="pw">
          <div className="ph1">
            <div className="tt">
              <h1>Agentes</h1>
              <p>7 agentes · 2 precisam de você · 2 trabalhando agora</p>
            </div>
            <button
              type="button"
              className="btn o hm"
              onClick={() => navigate("/h/agentes?novo=1")}
            >
              <IconPlus />
              Novo agente
            </button>
            <button type="button" className="btn p" onClick={() => navigate("/h/criar")}>
              <IconChat />
              <span className="hm">Criar pela conversa</span>
              <span className="om">Criar</span>
            </button>
          </div>
          <div className="segwrap">
            <div className="seg">
              <FilterChip on={filter === "todos"} onClick={() => setFilter("todos")}>
                Todos <em>7</em>
              </FilterChip>
              <FilterChip on={filter === "need"} onClick={() => setFilter("need")}>
                Precisam de você <b className="c">2</b>
              </FilterChip>
              <FilterChip on={filter === "work"} onClick={() => setFilter("work")}>
                Trabalhando <em>2</em>
              </FilterChip>
              <FilterChip on={filter === "off"} onClick={() => setFilter("off")}>
                Pausados <em>1</em>
              </FilterChip>
            </div>
          </div>
          <div className="lst">
            {rows.map((row) => {
              const override = shell.running[row.id];
              const mark =
                override === "work"
                  ? "work"
                  : override === "off"
                    ? "off"
                    : override === "idle"
                      ? ""
                      : row.mark;
              const working = mark === "work";
              const paused =
                override === "off" ||
                (row.action === "retomar" && override !== "idle" && override !== "work");
              return (
                <div className="li" key={row.id}>
                  <div className="who">
                    <Av file={row.avatar} label={row.label} size="s36" mark={mark} />
                    <div style={{ minWidth: 0 }}>
                      <b>{row.name}</b>
                      <small>
                        {row.id === "propostas" ? (
                          <>
                            <strong>Aguardando você</strong> para enviar 3 propostas à UY3
                          </>
                        ) : row.id === "relatorio" ? (
                          <>
                            Parou às 07:02 · <strong>o Microsoft 365 pediu login</strong>
                          </>
                        ) : row.id === "celcoin" ? (
                          <>
                            Conciliando as TEDs de hoje · <strong>86 de 140</strong>
                          </>
                        ) : (
                          row.small
                        )}
                      </small>
                    </div>
                  </div>
                  <div className="stc">
                    <span
                      className={`pill ${working ? "work" : row.pill === "need" ? "need" : row.pill === "hard" ? "hard" : "mute"}`}
                    >
                      {working ? <span className="spin" /> : null}
                      {paused && row.action === "retomar" ? <IconPause /> : null}
                      {working
                        ? "Trabalhando"
                        : paused && row.id === "apolices"
                          ? "Pausado"
                          : row.pillText}
                    </span>
                  </div>
                  <div className="when">{row.when}</div>
                  <div className="act">
                    <RowAction row={row} override={override} onAct={() => act(row)} />
                  </div>
                </div>
              );
            })}
            {shell.extra.map((row) => (
              <div className="li" key={row.id}>
                <div className="who">
                  <Av file={row.avatar} label={row.label} size="s36" />
                  <div style={{ minWidth: 0 }}>
                    <b>{row.name}</b>
                    <small>{row.line}</small>
                  </div>
                </div>
                <div className="stc">
                  <span className="pill mute">Novo</span>
                </div>
                <div className="when">Agora</div>
                <div className="act">
                  <button type="button" className="btn g sm" onClick={() => navigate("/h/criar")}>
                    Conversar
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="hint">
            <IconChat />
            Para criar outro, é só pedir a H: <q>quero um agente que...</q>
          </div>
        </div>
      </div>
      {modal ? (
        <div className="scrim">
          <button
            type="button"
            className="scrim-hit"
            aria-label="Fechar"
            onClick={() => navigate("/h/agentes")}
          />
          <div className="modal" role="dialog" aria-label="Novo agente">
            <span className="grab" />
            <h3>Novo agente</h3>
            <div className="hero">
              <Av file={picked} label="Avatar escolhido" size="s96" />
            </div>
            <div className="nm focus">
              <input
                aria-label="Nome do agente"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div className="lbl">Avatar</div>
            <div className="pickg">
              {AVATARS.map((avatar) => (
                <button
                  key={avatar.file}
                  type="button"
                  aria-pressed={picked === avatar.file}
                  aria-label={avatar.label}
                  className={picked === avatar.file ? "sel" : ""}
                  onClick={() => setPicked(avatar.file)}
                >
                  <img src={`/h/svg/${avatar.file}.svg`} alt="" />
                </button>
              ))}
            </div>
            <div className="mf">
              <button type="button" className="btn g ghost" onClick={() => navigate("/h/criar")}>
                <IconChat s="" />
                Criar por conversa
              </button>
              <span className="sp" />
              <button type="button" className="btn o" onClick={() => navigate("/h/agentes")}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn p"
                onClick={() => {
                  const avatar = AVATARS.find((item) => item.file === picked) ?? AVATARS[0];
                  shell.addAgent({
                    id: `novo-${avatar.file}-${name.length}`,
                    avatar: avatar.file,
                    label: avatar.label,
                    name: name.trim() || "Novo agente",
                    line: "Criado agora · exemplo",
                    kind: "",
                    mark: "",
                  });
                  navigate("/h/agentes");
                }}
              >
                Criar agente
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function FilterChip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" className={on ? "on" : ""} onClick={onClick}>
      {children}
    </button>
  );
}

function RowAction({
  row,
  override,
  onAct,
}: {
  row: Listed;
  override: "work" | "idle" | "off" | undefined;
  onAct: () => void;
}) {
  if (row.action === "revisar") {
    return (
      <button type="button" className="btn y sm" onClick={onAct}>
        Revisar
      </button>
    );
  }
  if (row.action === "reconectar") {
    return (
      <button type="button" className="btn p sm" onClick={onAct}>
        <IconRefresh />
        Reconectar
      </button>
    );
  }
  if (row.action === "parar") {
    return (
      <button type="button" className="btn o sm" onClick={onAct}>
        <IconStop />
        {override === "off" ? "Parado" : "Parar"}
      </button>
    );
  }
  if (row.action === "retomar") {
    return (
      <button type="button" className="btn o sm" onClick={onAct}>
        <IconPlay />
        {override === "idle" ? "Na fila" : "Retomar"}
      </button>
    );
  }
  return (
    <button type="button" className="btn g sm" onClick={onAct}>
      {override === "work" ? "Rodando" : "Rodar agora"}
    </button>
  );
}
