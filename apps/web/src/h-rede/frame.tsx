import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  IconAgents,
  IconAgentsTab,
  IconHome,
  IconHomeTab,
  IconMic,
  IconPlug,
  IconPlugTab,
  IconPlus,
  IconSend,
  IconStop,
} from "./icons";
import type { AgentRow, Moment } from "./model";
import { Av, MANHA, TARDE, useShell } from "./model";

export function Frame({
  nav,
  momento = "manha",
  onId,
  draftRow,
  children,
  top,
  dock,
  ownTop,
}: {
  nav: "inicio" | "agentes" | "integracoes";
  momento?: Moment;
  onId?: string;
  draftRow?: AgentRow;
  children: ReactNode;
  top?: ReactNode;
  dock?: ReactNode;
  ownTop?: boolean;
}) {
  const shell = useShell();
  const navigate = useNavigate();
  const rows = momento === "tarde" ? TARDE : MANHA;
  const need = rows.filter((row) => row.mark === "need" || row.mark === "hard").length;
  const list = draftRow ? [draftRow, ...rows] : [...shell.extra, ...rows];

  return (
    <div className="app">
      <aside className="side">
        <div className="brand">
          <img src="/h/svg/h-app-icon.svg" alt="" />
          <b>H Rede</b>
          <span>Grupo H</span>
        </div>
        <nav className="nav">
          <Link to="/h" className={nav === "inicio" ? "on" : ""}>
            <IconHome />
            Início
          </Link>
          <Link to="/h/agentes" className={nav === "agentes" ? "on" : ""}>
            <IconAgents />
            Agentes
            <span className="cnt">{need}</span>
          </Link>
          <Link to="/h/integracoes" className={nav === "integracoes" ? "on" : ""}>
            <IconPlug />
            Integrações
          </Link>
        </nav>
        <h6>
          Seus agentes
          <button type="button" title="Novo agente" onClick={() => navigate("/h/agentes?novo=1")}>
            <IconPlus />
          </button>
        </h6>
        {list.map((row) => (
          <button
            key={row.id}
            type="button"
            className={row.id === onId ? "ag on" : "ag"}
            onClick={() => navigate(row.id === "repasses" ? "/h/conversa" : "/h")}
          >
            <Av file={row.avatar} label={row.label} mark={row.mark} />
            <div className="t">
              <b>{row.name}</b>
              <small className={row.kind}>{row.line}</small>
            </div>
          </button>
        ))}
        <button type="button" className="me" onClick={() => shell.setMenu(!shell.menu)}>
          <span className="mono">MA</span>
          <div>
            <b>Marina Alves</b>
            <small>Parceira · Exemplo</small>
          </div>
        </button>
        {shell.menu ? (
          <div className="menu" role="menu">
            <button
              type="button"
              onClick={() => shell.setTheme(shell.theme === "dark" ? "light" : "dark")}
            >
              {shell.theme === "dark" ? "Tema claro" : "Tema escuro"}
            </button>
            <button type="button" onClick={() => navigate("/entrar")}>
              Sair da prévia
            </button>
          </div>
        ) : null}
      </aside>
      <main className="main">
        {ownTop ? null : (
          <header className="topm">
            <img className="lg" src="/h/svg/h-app-icon.svg" alt="" />
            <b>H Rede</b>
            <span className="sp" />
            <button type="button" className="mono" onClick={() => shell.setMenu(!shell.menu)}>
              MA
            </button>
          </header>
        )}
        {top}
        {children}
        {dock}
      </main>
      <nav className="tabbar">
        <Link to="/h" className={nav === "inicio" ? "on" : ""}>
          <IconHomeTab />
          Início
        </Link>
        <Link to="/h/agentes" className={nav === "agentes" ? "on" : ""}>
          <IconAgentsTab />
          Agentes
          <span className="cnt">{need}</span>
        </Link>
        <Link to="/h/integracoes" className={nav === "integracoes" ? "on" : ""}>
          <IconPlugTab />
          Integrações
        </Link>
      </nav>
    </div>
  );
}

export function Composer({
  placeholder,
  contexts,
  running,
}: {
  placeholder: string;
  contexts?: string[];
  running?: { name: string; line: string; file: string; label: string } | null;
}) {
  const shell = useShell();
  const navigate = useNavigate();
  return (
    <div className="dock">
      <div className="col">
        {running ? (
          <div className="run">
            <Av file={running.file} label={running.label} size="s24" mark="work" />
            <span>
              <b>{running.name}</b> · {running.line}
            </span>
            <button type="button" className="btn o sm" onClick={shell.stopCelcoin}>
              <IconStop />
              Parar
            </button>
          </div>
        ) : null}
        {contexts ? (
          <div className="comp">
            <div className="ctx">
              {contexts.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
            <ComposerLine placeholder={placeholder} />
          </div>
        ) : (
          <div className="comp">
            <ComposerLine placeholder={placeholder} onAgent={() => navigate("/h/criar")} />
          </div>
        )}
      </div>
    </div>
  );
}

function ComposerLine({ placeholder, onAgent }: { placeholder: string; onAgent?: () => void }) {
  const shell = useShell();
  const navigate = useNavigate();
  return (
    <div className="ln">
      <button
        type="button"
        className="add"
        aria-label="Anexar exemplo"
        onClick={() => shell.setDraft(shell.draft ? shell.draft : "Quero um agente que ")}
      >
        <IconPlus s="s18" />
      </button>
      <input
        className="ph"
        value={shell.draft}
        placeholder={shell.listening ? "Ouvindo..." : placeholder}
        aria-label={placeholder}
        onChange={(event) => shell.setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            const text = shell.draft;
            shell.send(text);
            if (text.toLocaleLowerCase("pt-BR").includes("agente")) navigate("/h/criar");
          }
        }}
      />
      <button
        type="button"
        className="add hm"
        aria-label={shell.listening ? "Parar de ouvir" : "Falar com H"}
        onClick={() => shell.setListening(!shell.listening)}
      >
        <IconMic />
      </button>
      <button
        type="button"
        className="send"
        aria-label="Enviar"
        onClick={() => {
          if (!shell.draft.trim()) {
            const field = document.querySelector<HTMLInputElement>(".h-rede .comp input.ph");
            field?.focus();
            return;
          }
          const text = shell.draft;
          shell.send(text);
          if (text.toLocaleLowerCase("pt-BR").includes("agente") && onAgent) onAgent();
        }}
      >
        <IconSend />
      </button>
    </div>
  );
}

export function Level({ n, text }: { n: 1 | 2 | 3; text: string }) {
  return (
    <span className={`lv l${n}`}>
      <i>
        <s />
        <s />
        <s />
      </i>
      {text}
    </span>
  );
}
