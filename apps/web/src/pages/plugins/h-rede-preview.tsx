// Modified for H Rede on 2026-12-15. Based on Rakazo, Apache-2.0.
import type { McpSourcePreset } from "@rakazo/contracts";
import type { HRedeCard } from "@rakazo/core";
import { H_REDE_CARDS } from "@rakazo/core";
import { useEffect, useState } from "react";
import { presetDescriptionPt } from "./preset-description-pt";

/** Real catalog ids for the everyday apps. Microsoft 365 is not in that catalog. */
export const H_REDE_EVERYDAY_IDS = new Set([
  "gmail",
  "google-calendar",
  "google-drive",
  "slack",
  "atlassian",
]);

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

function ConnectState({ connected, onConnect }: { connected: boolean; onConnect: () => void }) {
  if (connected) {
    return <span className="conn stt">Conectado</span>;
  }
  return (
    <button type="button" className="btn o sm stt" onClick={onConnect}>
      Conectar
    </button>
  );
}

function presetConnected(preset: McpSourcePreset | undefined, connectedUrls: ReadonlySet<string>) {
  return Boolean(preset?.url && connectedUrls.has(preset.url));
}

export function HRedePreviewSection({
  presets,
  connectedUrls,
  onOpen,
}: {
  presets: McpSourcePreset[];
  connectedUrls: ReadonlySet<string>;
  onOpen: (preset: McpSourcePreset) => void;
}) {
  const byId = new Map(presets.map((preset) => [preset.id, preset]));
  const grupo = H_REDE_CARDS.filter((card) => card.band === "grupo" && byId.has(card.id));
  const nucleo = grupo.find((card) => card.id === "h-rede-nucleo");
  const partners = grupo.filter((card) => card.id !== "h-rede-nucleo");
  const everyday = [...H_REDE_EVERYDAY_IDS]
    .map((id) => byId.get(id))
    .filter((preset) => preset !== undefined);
  const microsoft = byId.get("h-rede-microsoft-365");
  const microsoftOn = presetConnected(microsoft, connectedUrls);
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

  if (!grupo.length && !everyday.length && !microsoft) return null;
  return (
    <section
      className="h-rede h-rede-embed mb-8"
      data-theme={theme}
      data-testid="h-rede-preview-connectors"
    >
      {grupo.length ? (
        <>
          <div className="sec">
            <h2>Grupo H e parceiros</h2>
            <span>Exemplo, ainda não conectado</span>
          </div>
          {nucleo ? (
            <ExampleCard
              card={nucleo}
              preset={byId.get(nucleo.id)}
              connected={presetConnected(byId.get(nucleo.id), connectedUrls)}
              wide
              onOpen={onOpen}
            />
          ) : null}
          <div className="grid2">
            {partners.map((card) => (
              <ExampleCard
                key={card.id}
                card={card}
                preset={byId.get(card.id)}
                connected={presetConnected(byId.get(card.id), connectedUrls)}
                onOpen={onOpen}
              />
            ))}
          </div>
        </>
      ) : null}
      {everyday.length || microsoft ? (
        <>
          <div className="sec">
            <h2>Apps do dia a dia</h2>
            <span>Conectar usa o catálogo real</span>
          </div>
          <div className="grid2">
            {everyday.map((preset) => (
              <div className="ic" key={preset.id}>
                <span className="mg">{preset.name.slice(0, 2)}</span>
                <div className="tt">
                  <b>{preset.name}</b>
                  <p>{presetDescriptionPt(preset.description ?? "")}</p>
                </div>
                <ConnectState
                  connected={presetConnected(preset, connectedUrls)}
                  onConnect={() => onOpen(preset)}
                />
              </div>
            ))}
            {microsoft ? (
              <div className="ic">
                <span className="mg">M3</span>
                <div className="tt">
                  <b>Microsoft 365</b>
                  <p>Não está no catálogo real. O servidor só tem dados de exemplo.</p>
                  <div className="meta">
                    <span className="tag">Exemplo</span>
                    <span className="mu">{microsoftOn ? "Conectado" : "Não conectado"}</span>
                  </div>
                </div>
                <ConnectState
                  connected={presetConnected(microsoft, connectedUrls)}
                  onConnect={() => onOpen(microsoft)}
                />
              </div>
            ) : null}
          </div>
        </>
      ) : null}
      <div className="vault">
        <span>
          <b>As chaves ficam no cofre.</b> Ninguém cola chave na conversa.
        </span>
      </div>
    </section>
  );
}

function ExampleCard({
  card,
  preset,
  connected,
  wide,
  onOpen,
}: {
  card: HRedeCard;
  preset: McpSourcePreset | undefined;
  connected: boolean;
  wide?: boolean;
  onOpen: (preset: McpSourcePreset) => void;
}) {
  if (!preset) return null;
  const body = (
    <>
      <span className={`mg${card.ours ? " ours" : ""}${wide ? " l" : ""}`}>
        {card.id === "h-rede-nucleo" ? (
          <img src="/h/svg/h-mark-inverse.svg" alt="" />
        ) : (
          card.initials
        )}
      </span>
      <div className="tt">
        <b>
          {holdGroup(card.title)}
          {card.badge ? <em>{card.badge}</em> : null}
        </b>
        <p>{card.blurb}</p>
        <div className="meta">
          <span className="tag">Exemplo</span>
          <Level card={card} />
          <span className="mu">{connected ? "Conectado" : "Não conectado"}</span>
        </div>
      </div>
      <ConnectState connected={connected} onConnect={() => onOpen(preset)} />
    </>
  );
  if (wide) return <div className="nucleo">{body}</div>;
  return <div className="ic">{body}</div>;
}

export const H_REDE_PREVIEW_CATEGORY = "h-rede";
