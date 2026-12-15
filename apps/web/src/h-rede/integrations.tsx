import { useState } from "react";
import { Level } from "./frame";
import { IconCheck, IconChevron, IconLock, IconPlus, IconSearch } from "./icons";
import { useShell } from "./model";

const FILTERS = [
  "Todos",
  "Grupo H",
  "Simulados",
  "Produtividade",
  "Comunicação",
  "Finanças",
] as const;

export function Integrations() {
  const shell = useShell();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Todos");
  const [more, setMore] = useState(false);
  const [asking, setAsking] = useState(false);
  const [endpoint, setEndpoint] = useState("");
  const needle = query.trim().toLocaleLowerCase("pt-BR");

  function show(name: string, group: string) {
    if (needle && !name.toLocaleLowerCase("pt-BR").includes(needle)) return false;
    if (filter === "Todos") return Boolean(1);
    if (filter === "Grupo H") return group === "grupo";
    if (filter === "Simulados") return group === "app" || group === "grupo";
    if (filter === "Produtividade") return name === "Google Workspace" || name === "Microsoft 365";
    if (filter === "Comunicação") return name === "Slack";
    if (filter === "Finanças") return name === "Celcoin" || name === "UY3" || name === "HibouPay";
    return Boolean(1);
  }

  return (
    <div className="page">
      <div className="pw wide">
        <div className="ph1">
          <div className="tt">
            <h1>Integrações</h1>
            <p>O que H e seus agentes podem usar, e até onde.</p>
          </div>
          <button type="button" className="btn o hm" onClick={() => setAsking(Boolean(1))}>
            <IconPlus />
            Servidor MCP próprio
          </button>
        </div>
        <div className="search">
          <IconSearch />
          <input
            value={query}
            placeholder="Pesquisar apps"
            aria-label="Pesquisar apps"
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div className="filters">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? "flt on" : "flt"}
              onClick={() => setFilter(item)}
            >
              {item}
              {item === "Grupo H" ? <em>5</em> : null}
              {item === "Simulados" ? <em>8</em> : null}
              {item === "Produtividade" ? <em>3</em> : null}
              {item === "Comunicação" ? <em>2</em> : null}
              {item === "Finanças" ? <em>3</em> : null}
            </button>
          ))}
          <button type="button" className="flt" onClick={() => setMore(!more)}>
            Mais <IconChevron />
          </button>
        </div>
        {more ? (
          <p className="notice">Na prévia os outros grupos usam os mesmos apps de exemplo.</p>
        ) : null}
        {show("Núcleo de dados", "grupo") ? (
          <>
            <div className="sec">
              <h2>Grupo H e parceiros</h2>
              <span>Dados de exemplo, sem login</span>
            </div>
            <div className="nucleo">
              <span className="mg ours l">
                <img src="/h/svg/h-mark-inverse.svg" alt="" />
              </span>
              <div className="tt">
                <b>Núcleo de dados do Grupo H</b>
                <p>
                  Produção, lojas e metas de exemplo via MCP. Toda resposta mostra a fonte e a data
                  da carga.
                </p>
                <div className="meta">
                  <span className="tag" style={{ background: "var(--surface)" }}>
                    Exemplo
                  </span>
                  <span className="tag line">MCP</span>
                  <Level n={1} text="Só leitura" />
                  <span className="mu">Sempre conectado</span>
                </div>
              </div>
              <span
                className="conn stt"
                style={{ background: "var(--hard)", color: "var(--hard-ink)" }}
              >
                <IconCheck />
                Conectado
              </span>
            </div>
          </>
        ) : null}
        <div className="grid2">
          {show("Orbit", "grupo") ? (
            <Card
              mark="Or"
              ours
              name="Orbit"
              hint="Grupo H"
              text="Parceiros, leads e comissões."
              level={2}
              levelText="Lê e rascunha"
            />
          ) : null}
          {show("HibouPay", "grupo") ? (
            <Card
              mark="Hp"
              ours
              name="HibouPay"
              hint="Grupo H"
              text="Pedidos e pagamentos das lojas."
              level={1}
              levelText="Só leitura"
            />
          ) : null}
          {show("Celcoin", "parceiro") ? (
            <Card
              mark="Ce"
              name="Celcoin"
              hint="Parceiro"
              text="Extrato, Pix e boletos. Prepara, você executa."
              level={1}
              levelText="Só leitura"
            />
          ) : null}
          {show("UY3", "parceiro") ? (
            <Card
              mark="U3"
              name="UY3"
              hint="Parceiro"
              text="Esteira de crédito e propostas."
              level={3}
              levelText="Posta se aprovado"
            />
          ) : null}
        </div>
        {filter === "Todos" ||
        filter === "Simulados" ||
        filter === "Produtividade" ||
        filter === "Comunicação" ? (
          <div className="sec">
            <h2>Apps do dia a dia</h2>
            <span>Na prévia, só com dados de exemplo</span>
          </div>
        ) : null}
        <div className="grid2" style={{ marginTop: 0 }}>
          {show("Google Workspace", "app") ? (
            <Card
              mark="Gw"
              name="Google Workspace"
              text="Agenda, Drive, Docs e Gmail."
              level={2}
              levelText="Lê e rascunha"
            />
          ) : null}
          {show("Microsoft 365", "app") ? (
            <div className="ic">
              <span className="mg">M3</span>
              <div className="tt">
                <b>
                  Microsoft 365
                  {shell.m365 === "expired" ? (
                    <span className="pill hard lift">Expirou</span>
                  ) : null}
                </b>
                <p>Outlook, Teams e arquivos.</p>
                <div className="meta">
                  <span className="tag">Exemplo</span>
                  <Level n={2} text="Lê e rascunha" />
                </div>
              </div>
              {shell.m365 === "connected" ? (
                <Connected />
              ) : (
                <button type="button" className="btn p sm stt" onClick={shell.reconnectM365}>
                  Reconectar
                </button>
              )}
            </div>
          ) : null}
          {show("Slack", "app") ? (
            <Card
              mark="Sl"
              name="Slack"
              text="Canais e mensagens."
              level={3}
              levelText="Posta se aprovado"
            />
          ) : null}
          {show("Jira", "app") ? (
            <div className="ic">
              <span className="mg">Ji</span>
              <div className="tt">
                <b>Jira</b>
                <p>Tarefas e projetos.</p>
                <div className="meta">
                  <span className="tag">Exemplo</span>
                  <Level n={2} text="Lê e rascunha" />
                </div>
              </div>
              {shell.jira ? (
                <Connected />
              ) : (
                <button type="button" className="btn o sm stt" onClick={shell.connectJira}>
                  Conectar
                </button>
              )}
            </div>
          ) : null}
        </div>
        <div className="ic dash" style={{ marginTop: 12 }}>
          <span className="mg">
            <IconPlus s="s18" />
          </span>
          <div className="tt">
            <b>Servidor MCP próprio</b>
            <p>Conecte um endpoint seu. Entra como só leitura.</p>
          </div>
          <button type="button" className="btn o sm" onClick={() => setAsking(Boolean(1))}>
            Adicionar
          </button>
        </div>
        {asking ? (
          <div className="vault">
            <input
              aria-label="Nome do servidor de exemplo"
              placeholder="Nome de exemplo"
              value={endpoint}
              onChange={(event) => setEndpoint(event.target.value)}
              style={{
                flex: 1,
                border: 0,
                outline: 0,
                background: "transparent",
                font: "inherit",
                color: "inherit",
              }}
            />
            <button
              type="button"
              className="btn p sm"
              onClick={() => {
                shell.addMcp(endpoint.trim() || "MCP exemplo");
                setAsking(false);
                setEndpoint("");
              }}
            >
              Salvar exemplo
            </button>
          </div>
        ) : null}
        {shell.mcp ? (
          <div className="ic" style={{ marginTop: 12 }}>
            <span className="mg">Mc</span>
            <div className="tt">
              <b>{shell.mcp}</b>
              <p>Endpoint de exemplo. Só leitura.</p>
            </div>
            <Connected />
          </div>
        ) : null}
        <div className="vault">
          <IconLock s="s14" />
          <span>
            <b>As chaves ficam no Cofre do Grupo H.</b> Você conecta com um clique. Ninguém cola
            chave em conversa.
          </span>
        </div>
      </div>
    </div>
  );
}

function Connected() {
  return (
    <span className="conn stt">
      <IconCheck />
      <span className="ct">Conectado</span>
    </span>
  );
}

function Card({
  mark,
  ours,
  name,
  hint,
  text,
  level,
  levelText,
}: {
  mark: string;
  ours?: boolean;
  name: string;
  hint?: string;
  text: string;
  level: 1 | 2 | 3;
  levelText: string;
}) {
  return (
    <div className="ic">
      <span className={ours ? "mg ours" : "mg"}>{mark}</span>
      <div className="tt">
        <b>
          {name}
          {hint ? <em>{hint}</em> : null}
        </b>
        <p>{text}</p>
        <div className="meta">
          <span className="tag">Exemplo</span>
          <Level n={level} text={levelText} />
        </div>
      </div>
      <Connected />
    </div>
  );
}
