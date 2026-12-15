// Modified for H Rede on 2026-12-15. Based on Rakazo, Apache-2.0.
import type { McpSourcePreset } from "@rakazo/contracts";
import type { HRedeCard } from "@rakazo/core";
import { H_REDE_CARDS } from "@rakazo/core";
import { useState } from "react";

type Filter = "all" | "grupo" | "dia";

function holdGroup(title: string) {
  const mark = "Grupo H";
  const at = title.lastIndexOf(mark);
  if (at < 0) return title;
  return (
    <>
      {title.slice(0, at)}
      <span className="whitespace-nowrap">{mark}</span>
    </>
  );
}

function Level({ card }: { card: HRedeCard }) {
  return (
    <span className={`lv l${card.level}`}>
      <i>
        <s />
        <s />
        <s />
      </i>
      {card.levelLabel}
    </span>
  );
}

function Status({ card, onOpen }: { card: HRedeCard; onOpen: () => void }) {
  if (card.status === "expired") {
    return (
      <button type="button" className="btn p sm stt" onClick={onOpen}>
        Reconectar
      </button>
    );
  }
  if (card.status === "off") {
    return (
      <button type="button" className="btn o sm stt" onClick={onOpen}>
        Conectar
      </button>
    );
  }
  return (
    <button type="button" className="conn stt" aria-label="Conectado" onClick={onOpen}>
      <span className="ct">Conectado</span>
    </button>
  );
}

function Card({ card, onOpen }: { card: HRedeCard; onOpen: () => void }) {
  return (
    <div className="ic">
      <span className={card.ours ? "mg ours" : "mg"}>{card.initials}</span>
      <div className="tt">
        <b>
          {holdGroup(card.title)}
          {card.status === "expired" ? <span className="pill hard">Expirou</span> : null}
          {card.badge ? <em>{card.badge}</em> : null}
        </b>
        <p>{card.blurb}</p>
        <div className="meta">
          <span className="tag">Exemplo</span>
          <Level card={card} />
        </div>
      </div>
      <Status card={card} onOpen={onOpen} />
    </div>
  );
}

export function HRedePreviewSection({
  presets,
  onOpen,
}: {
  presets: McpSourcePreset[];
  catalog: { name: string; logo: string | null }[];
  onOpen: (preset: McpSourcePreset) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const byId = new Map(presets.map((preset) => [preset.id, preset]));
  const cards = H_REDE_CARDS.filter((card) => byId.has(card.id));
  const grupo = cards.filter((card) => card.band === "grupo");
  const dia = cards.filter((card) => card.band === "dia");
  const nucleo = grupo.find((card) => card.id === "h-rede-nucleo");
  const partners = grupo.filter((card) => card.id !== "h-rede-nucleo");
  const open = (card: HRedeCard) => {
    const preset = byId.get(card.id);
    if (preset) onOpen(preset);
  };

  if (!cards.length) return null;
  return (
    <section className="h-rede h-rede-embed mb-8" data-testid="h-rede-preview-connectors">
      <div className="filters">
        <button
          type="button"
          className={filter === "all" ? "flt on" : "flt"}
          onClick={() => setFilter("all")}
        >
          Todos
        </button>
        <button
          type="button"
          className={filter === "grupo" ? "flt on" : "flt"}
          onClick={() => setFilter("grupo")}
        >
          Grupo H <em>{grupo.length}</em>
        </button>
        <button
          type="button"
          className={filter === "dia" ? "flt on" : "flt"}
          onClick={() => setFilter("dia")}
        >
          Apps do dia <em>{dia.length}</em>
        </button>
      </div>
      {filter !== "dia" ? (
        <>
          <div className="sec">
            <h2>Grupo H e parceiros</h2>
            <span>Dados de exemplo, sem login</span>
          </div>
          {nucleo ? (
            <div className="nucleo">
              <span className="mg ours l">
                <img src="/h/svg/h-mark-inverse.svg" alt="" />
              </span>
              <div className="tt">
                <b>{holdGroup(nucleo.title)}</b>
                <p>{nucleo.blurb}</p>
                <div className="meta">
                  <span className="tag">Exemplo</span>
                  <span className="tag line">MCP</span>
                  <Level card={nucleo} />
                  <span className="mu">Sempre conectado</span>
                </div>
              </div>
              <Status card={nucleo} onOpen={() => open(nucleo)} />
            </div>
          ) : null}
          <div className="grid2">
            {partners.map((card) => (
              <Card key={card.id} card={card} onOpen={() => open(card)} />
            ))}
          </div>
        </>
      ) : null}
      {filter !== "grupo" ? (
        <>
          <div className="sec">
            <h2>Apps do dia a dia</h2>
            <span>Na prévia, só com dados de exemplo</span>
          </div>
          <div className="grid2">
            {dia.map((card) => (
              <Card key={card.id} card={card} onOpen={() => open(card)} />
            ))}
          </div>
        </>
      ) : null}
      <div className="vault">
        <span>
          <b>As chaves ficam no cofre.</b> Você conecta com um clique. Ninguém cola chave na
          conversa. Celcoin só prepara. Você executa.
        </span>
      </div>
    </section>
  );
}

export const H_REDE_PREVIEW_CATEGORY = "h-rede";
