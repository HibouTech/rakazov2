// Modified for H Rede on 2026-12-15. Based on Rakazo, Apache-2.0.
import { Lock } from "lucide-react";
import { useState } from "react";

export type HRedeSourceParts = {
  before: string;
  figure: string;
  after: string;
  note: string;
  source: string;
  loaded: string;
};

const ANSWER =
  /^([\s\S]*?)(R\$\s[\d.]+)([\s\S]*?)\n\nexemplo\nFonte: (.+)\nData da carga: .+\((\d{4}-\d{2}-\d{2})\)\s*$/;

/** The scripted Núcleo answer, split so the figure, source and load date can render as the spec. */
export function hRedeSourceParts(text: string): HRedeSourceParts | null {
  const match = ANSWER.exec(text.trim());
  if (!match) return null;
  const [, before, figure, rest, source, iso] = match;
  const noteMatch = /^([\s\S]*?)\s*(O número é fictício\.)$/.exec(rest.trim());
  const date = noteMatch?.[1] ?? rest;
  const note = noteMatch?.[2] ?? "";
  const [year, month, day] = iso.split("-");
  return {
    before: before ?? "",
    figure: figure ?? "",
    after: (date ?? "").trim(),
    note: note.trim(),
    source: (source ?? "").trim(),
    loaded: `${day}/${month}/${year}`,
  };
}

export function HRedeSourcedAnswer({ parts }: { parts: HRedeSourceParts }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p>
        {parts.before}
        <span className="h-rede-mark">{parts.figure}</span>
        {parts.after}
      </p>
      {parts.note ? <p className="h-rede-muted mt-1.5">{parts.note}</p> : null}
      <div className="h-rede-source mt-3.5 flex flex-wrap items-center gap-2 pt-3">
        <button
          type="button"
          className="h-rede-ring inline-flex h-7 items-center gap-2 rounded-full bg-card py-0 pe-3 ps-1 text-[12px] leading-4 font-medium text-foreground"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="h-rede-mark-bg grid size-5 place-items-center rounded-full">
            <img src="/brand/h-mark-inverse.svg" alt="" className="size-[13px]" />
          </span>
          {parts.source}
          <span aria-hidden className="h-rede-sep size-[3px] rounded-full" />
          <span className="h-rede-muted">Carga {parts.loaded}</span>
        </button>
        <span className="h-rede-tag inline-flex h-[22px] items-center rounded-full px-2 text-[12px] leading-4 font-medium tracking-[0.02em]">
          Exemplo
        </span>
        <span className="h-rede-muted inline-flex items-center gap-1 text-[12px] leading-4 font-medium tracking-[0.02em]">
          <Lock className="size-[13px]" strokeWidth={2} aria-hidden />
          Só leitura
        </span>
      </div>
      {open ? (
        <p className="h-rede-muted mt-2 text-[12px] leading-4">
          Consulta de exemplo sobre faturamento. Tabela fictícia faturamento_exemplo. Carga{" "}
          {parts.loaded}.
        </p>
      ) : null}
    </div>
  );
}
