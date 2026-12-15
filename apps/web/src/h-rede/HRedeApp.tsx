import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Agents } from "./agents";
import { CreateQuestions, CreateRunning } from "./create";
import { Frame } from "./frame";
import { Home } from "./home";
import { Integrations } from "./integrations";
import { HLogin } from "./login";
import type { AgentRow } from "./model";
import { ShellProvider, useShell } from "./model";
import { Talk } from "./talk";

export function HRedeApp({ screen }: { screen: Screen }) {
  useHStyles();
  return (
    <ShellProvider>
      <ShellFrame screen={screen} />
    </ShellProvider>
  );
}

export function HLoginPage() {
  useHStyles();
  return (
    <ShellProvider>
      <LoginFrame />
    </ShellProvider>
  );
}

function useHStyles() {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/h/h-final.css";
    document.head.appendChild(link);
    return () => link.remove();
  }, []);
}

type Screen = "inicio" | "tarde" | "agentes" | "integracoes" | "criar" | "rodando" | "conversa";

function ShellFrame({ screen }: { screen: Screen }) {
  const shell = useShell();
  const [params] = useSearchParams();
  const modal = params.get("novo") === "1";
  const momento = screen === "tarde" || screen === "conversa" ? "tarde" : "manha";
  const nav =
    screen === "agentes" ? "agentes" : screen === "integracoes" ? "integracoes" : "inicio";
  const onId =
    screen === "criar"
      ? "draft"
      : screen === "rodando" || screen === "conversa"
        ? "repasses"
        : undefined;
  const draft: AgentRow | undefined =
    screen === "criar"
      ? {
          id: "draft",
          avatar: "a1",
          label: "Avatar 1",
          name: "Novo agente",
          line: "Rascunho · pergunta 2 de 3",
          kind: "",
          mark: "",
        }
      : screen === "rodando"
        ? {
            id: "repasses",
            avatar: "a1",
            label: "Avatar 1",
            name: "Conferência de repasses",
            line: "Conferindo 312 de 480",
            kind: "",
            mark: "work",
          }
        : undefined;

  return (
    <div className="h-rede" data-theme={shell.theme} lang="pt-BR">
      <Frame
        nav={nav}
        momento={momento}
        onId={onId}
        draftRow={draft}
        ownTop={screen === "criar" || screen === "rodando" || screen === "conversa"}
      >
        {screen === "inicio" ? <Home /> : null}
        {screen === "tarde" ? <Home momento="tarde" /> : null}
        {screen === "agentes" ? <Agents modal={modal} /> : null}
        {screen === "integracoes" ? <Integrations /> : null}
        {screen === "criar" ? <CreateQuestions /> : null}
        {screen === "rodando" ? <CreateRunning /> : null}
        {screen === "conversa" ? <Talk /> : null}
      </Frame>
    </div>
  );
}

function LoginFrame() {
  const shell = useShell();
  return (
    <div className="h-rede" data-theme={shell.theme} lang="pt-BR">
      <HLogin />
    </div>
  );
}
