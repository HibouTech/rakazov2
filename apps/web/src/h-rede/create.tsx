import type { ReactNode } from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Composer, Level } from "./frame";
import { IconCheck, IconClock, IconLock, IconPencil, IconStop } from "./icons";
import { Av, useShell } from "./model";

const LIMITS = [
  "Nunca move dinheiro",
  "Nunca envia nada sem você",
  "Nunca apaga um registro",
  "Pode só ler",
];

export function CreateQuestions() {
  const shell = useShell();
  const navigate = useNavigate();
  const [step, setStep] = useState(2);
  const [picked, setPicked] = useState<string[]>(["A", "B"]);
  const [limits, setLimits] = useState<string[]>([
    "Nunca move dinheiro",
    "Nunca envia nada sem você",
  ]);
  const [where, setWhere] = useState("Extrato Celcoin × planilha do Drive");
  const [draftOpen, setDraftOpen] = useState(false);

  function toggle(id: string, list: string[], set: (next: string[]) => void) {
    set(list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);
  }

  return (
    <>
      <header className="head">
        <Av file="h-orb-avatar" label="H" size="s24" />
        <b>Criar agente</b>
        <small>pela conversa</small>
        <span className="sp" />
        <button type="button" className="btn g sm" onClick={() => navigate("/h")}>
          Descartar rascunho
        </button>
      </header>
      <header className="topm">
        <button type="button" className="bk" aria-label="Voltar" onClick={() => navigate("/h")}>
          <IconBackMini />
        </button>
        <b>Criar agente</b>
        <div className="tt" />
        <span className="sp" />
        <span className="pill mute">3 de 5 prontos</span>
      </header>
      <div className="scroll bottom">
        <div className="col end">
          <div className="ub">
            <time className="hm">09:12</time>
            <div>
              Quero um agente que confira os repasses da Celcoin todo dia e me avise se algo não
              bater.
            </div>
          </div>
          <div className="msg">
            <Av file="h-orb-avatar" label="H" />
            <div>
              <p>Dá. São três perguntas e ele começa hoje.</p>
              {step > 1 ? (
                <div className="picked">
                  <span className="ok">
                    <IconCheck />
                  </span>
                  <span className="hm">Onde confere?</span>
                  <b>{where}</b>
                  <button type="button" className="btn g sm" onClick={() => setStep(1)}>
                    Mudar
                  </button>
                </div>
              ) : null}
              <div className="card" style={{ marginTop: 10 }}>
                {step === 1 ? (
                  <Question
                    done={0}
                    current
                    label="Pergunta 1 de 3"
                    title="Onde ele confere?"
                    note="Uma fonte de cada lado. Dá para mudar depois."
                    count={`${where ? 1 : 0} escolhida`}
                    onSkip={() => setStep(2)}
                    onNext={() => setStep(2)}
                  >
                    {[
                      "Extrato Celcoin × planilha do Drive",
                      "Só o extrato Celcoin",
                      "Só a planilha do Drive",
                    ].map((option) => (
                      <button
                        key={option}
                        type="button"
                        className={where === option ? "opt sel" : "opt"}
                        onClick={() => setWhere(option)}
                      >
                        <span className="kk">{option.slice(0, 1)}</span>
                        {option}
                      </button>
                    ))}
                  </Question>
                ) : null}
                {step === 2 ? (
                  <Question
                    done={1}
                    current
                    label="Pergunta 2 de 3"
                    title="Quando algo não bater, o que ele faz?"
                    note="Pode marcar mais de uma. Dá para mudar depois, conversando."
                    count={`${picked.length} escolhidas`}
                    onSkip={() => setStep(3)}
                    onNext={() => setStep(3)}
                  >
                    <Option
                      k="A"
                      on={picked.includes("A")}
                      onClick={() => toggle("A", picked, setPicked)}
                      right={<span className="r hm">Sugerido</span>}
                    >
                      Me avisa aqui no H
                    </Option>
                    <Option
                      k="B"
                      on={picked.includes("B")}
                      onClick={() => toggle("B", picked, setPicked)}
                      right={
                        <span className="r">
                          <IconLock />
                          <em className="hm" style={{ fontStyle: "normal" }}>
                            Pede aprovação
                          </em>
                        </span>
                      }
                    >
                      <span>
                        Posta no Slack
                        <span className="hm">, em #repasses-exemplo</span>
                      </span>
                    </Option>
                    <Option
                      k="C"
                      on={picked.includes("C")}
                      onClick={() => toggle("C", picked, setPicked)}
                      right={<span className="r hm">Só rascunho</span>}
                    >
                      Rascunha um e-mail para o parceiro
                    </Option>
                    <Option
                      k="D"
                      on={picked.includes("D")}
                      onClick={() => toggle("D", picked, setPicked)}
                    >
                      Só anota no Resumo do dia
                    </Option>
                    <button
                      type="button"
                      className="opt other"
                      onClick={() => shell.setDraft("Outra resposta: ")}
                    >
                      <span className="kk">
                        <IconPencil />
                      </span>
                      Outra resposta...
                    </button>
                  </Question>
                ) : null}
                {step === 3 ? (
                  <Question
                    done={2}
                    current
                    label="Pergunta 3 de 3"
                    title="O que ele nunca faz sozinho?"
                    note="Celcoin fica em leitura. H prepara, você executa."
                    count={`${limits.length} escolhidas`}
                    onSkip={() => navigate("/h/criar/rodando")}
                    onNext={() => navigate("/h/criar/rodando")}
                  >
                    {LIMITS.map((option, index) => (
                      <Option
                        key={option}
                        k={"ABCD"[index] ?? "A"}
                        on={limits.includes(option)}
                        onClick={() => toggle(option, limits, setLimits)}
                      >
                        {option}
                      </Option>
                    ))}
                  </Question>
                ) : null}
              </div>
              {step < 3 ? (
                <p className="hint-line">A última pergunta é o que ele nunca faz sozinho.</p>
              ) : null}
              {draftOpen ? <DraftCard /> : null}
            </div>
          </div>
        </div>
      </div>
      <div className="dock">
        <div className="col">
          <div className="run draft">
            <Av file="a1" label="Avatar 1" size="s24" />
            <span>
              <b>Conferência de repasses</b> · rascunho, 3 de 5 prontos · ainda não roda
            </span>
            <button type="button" className="btn o sm" onClick={() => setDraftOpen(!draftOpen)}>
              Ver rascunho
            </button>
          </div>
          <div className="comp">
            <Line placeholder="Ou responda do seu jeito..." />
          </div>
        </div>
      </div>
    </>
  );
}

export function CreateRunning() {
  const shell = useShell();
  const [stopped, setStopped] = useState(false);
  const [activity, setActivity] = useState(false);
  return (
    <>
      <header className="head">
        <Av file="a1" label="Avatar 1" size="s24" mark={stopped ? "" : "work"} />
        <b>Conferência de repasses</b>
        <small>criado com H</small>
        <span className="sp" />
        <span className={stopped ? "pill mute" : "pill work"}>
          {stopped ? null : <span className="spin" />}
          {stopped ? "Parado" : "Trabalhando"}
        </span>
      </header>
      <header className="topm">
        <button
          type="button"
          className="bk"
          aria-label="Voltar"
          onClick={() => window.history.back()}
        >
          <IconBackMini />
        </button>
        <b>Conferência</b>
        <div className="tt" />
        <span className="sp" />
        <span className={stopped ? "pill mute" : "pill work"}>
          {stopped ? "Parado" : "Trabalhando"}
        </span>
      </header>
      <div className="scroll bottom">
        <div className="col end">
          <div className="msg tight">
            <Av file="h-orb-avatar" label="H" />
            <div>
              <p>Fechei o rascunho. Confere antes de eu ligar:</p>
              <DraftCard confirmed />
            </div>
          </div>
          <div className="ub big">
            <time className="hm">09:14</time>
            <div>Tá bom.</div>
          </div>
          <div className="msg">
            <Av file="h-orb-avatar" label="H" />
            <div>
              <p>Pronto, criado. Já estou fazendo a conferência de hoje.</p>
              <div className="card">
                <div className="ch">
                  <Av file="a1" label="Avatar 1" size="s32" mark={stopped ? "" : "work"} />
                  <div className="tt">
                    <b>Primeira rodada</b>
                    <small>Desde 09:14 · etapa 3 de 5</small>
                  </div>
                  <button type="button" className="btn o sm" onClick={() => setStopped(Boolean(1))}>
                    <IconStop />
                    {stopped ? "Parado" : "Parar"}
                  </button>
                </div>
                <div className="tl">
                  <Step
                    done
                    time="09:14"
                    title="Conectou ao extrato Celcoin"
                    small="Só leitura · 480 lançamentos · Exemplo"
                  />
                  <Step
                    done
                    time="09:15"
                    title="Abriu a planilha “Repasses dez/2026”"
                    small="Google Drive · Só leitura"
                  />
                  <div className={stopped ? "st todo" : "st now"}>
                    <span className="k" />
                    <div>
                      <b>Conferindo lançamentos</b>
                      <small>312 de 480 · 2 diferenças até agora</small>
                      <div className="bar">
                        <i style={{ width: "65%" }} />
                      </div>
                    </div>
                    <time>{stopped ? "" : "agora"}</time>
                  </div>
                  <Step title="Avisar você aqui" />
                  <div className="st todo">
                    <span className="k" />
                    <div>
                      <b>Postar o resumo em #repasses-exemplo</b>
                    </div>
                    <span className="pill work" style={{ alignSelf: "center" }}>
                      <IconLock />
                      Pede aprovação
                    </span>
                  </div>
                </div>
                <div className="cf">
                  <span className="note">
                    <IconClock />
                    Depois: dias úteis, 08:00
                  </span>
                  <button type="button" className="btn g sm" onClick={() => setActivity(!activity)}>
                    Ver atividade
                  </button>
                </div>
                {activity ? (
                  <div className="cf">
                    <span className="note">
                      Atividade de exemplo: 312 lançamentos lidos, nenhum envio.
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
          {shell.replies.map((reply, index) => (
            <div className={reply.role === "user" ? "ub" : "msg"} key={`${reply.text}-${index}`}>
              {reply.role === "h" ? <Av file="h-orb-avatar" label="H" /> : null}
              <div>
                <p>{reply.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Composer placeholder="Peça um ajuste ao agente..." />
    </>
  );
}

function DraftCard({ confirmed }: { confirmed?: boolean }) {
  return (
    <div className="card">
      <div className="ch">
        <Av file="a1" label="Avatar 1" size={confirmed ? "s40" : "s32"} />
        <div className="tt">
          <b>Conferência de repasses</b>
          <small>
            {confirmed ? "Novo agente · criado por conversa" : "Rascunho · ainda não roda"}
          </small>
        </div>
        {confirmed ? (
          <span className="pill ok">
            <IconCheck />
            Confirmado às 09:14
          </span>
        ) : null}
      </div>
      <dl className="kv" style={{ paddingBottom: 6 }}>
        <div>
          <dt>Trabalho</dt>
          <dd>Confere os repasses da Celcoin contra a planilha</dd>
        </div>
        <div>
          <dt>Lê</dt>
          <dd>
            Extrato Celcoin <span className="mu">·</span> <Level n={1} text="Só leitura" />
          </dd>
        </div>
        <div>
          <dt />
          <dd>
            Planilha do Drive <span className="mu">·</span> <Level n={1} text="Só leitura" />
          </dd>
        </div>
        <div>
          <dt>Entrega</dt>
          <dd>
            Aviso aqui no H e post em #repasses-exemplo <span className="mu">se você aprovar</span>
          </dd>
        </div>
        <div>
          <dt>Quando</dt>
          <dd>Dias úteis, 08:00</dd>
        </div>
        <div>
          <dt>Limite</dt>
          <dd>Nunca move dinheiro. Nunca envia nada sem você.</dd>
        </div>
      </dl>
    </div>
  );
}

function Question({
  done,
  label,
  title,
  note,
  count,
  onSkip,
  onNext,
  children,
}: {
  done: number;
  current?: boolean;
  label: string;
  title: string;
  note: string;
  count: string;
  onSkip: () => void;
  onNext: () => void;
  children: ReactNode;
}) {
  return (
    <>
      <div className="q">
        <div className="steps">
          <s className={done > 0 ? "d" : done === 0 ? "c" : ""} />
          <s className={done > 1 ? "d" : done === 1 ? "c" : ""} />
          <s className={done === 2 ? "c" : ""} />
          <em>{label}</em>
        </div>
        <h3>{title}</h3>
        <p>{note}</p>
      </div>
      <div className="opts">{children}</div>
      <div className="cf">
        <span className="note">{count}</span>
        <button type="button" className="btn g" onClick={onSkip}>
          Pular
        </button>
        <button type="button" className="btn p" onClick={onNext}>
          Continuar
        </button>
      </div>
    </>
  );
}

function Option({
  k,
  on,
  onClick,
  right,
  children,
}: {
  k: string;
  on: boolean;
  onClick: () => void;
  right?: ReactNode;
  children: ReactNode;
}) {
  return (
    <button type="button" className={on ? "opt sel" : "opt"} onClick={onClick}>
      <span className="kk">{k}</span>
      {children}
      {right}
    </button>
  );
}

function Step({
  done,
  time,
  title,
  small,
}: {
  done?: boolean;
  time?: string;
  title: string;
  small?: string;
}) {
  return (
    <div className={done ? "st done" : "st todo"}>
      <span className="k">{done ? <IconCheck /> : null}</span>
      <div>
        <b>{title}</b>
        {small ? <small>{small}</small> : null}
      </div>
      <time>{time}</time>
    </div>
  );
}

function Line({ placeholder }: { placeholder: string }) {
  const shell = useShell();
  return (
    <div className="ln">
      <button
        type="button"
        className="add"
        aria-label="Anexar exemplo"
        onClick={() => shell.setDraft("Outra resposta: ")}
      >
        <svg className="i s18" viewBox="0 0 24 24" aria-hidden={Boolean(1)}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
      <input
        className="ph"
        value={shell.draft}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(event) => shell.setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            shell.send(shell.draft);
          }
        }}
      />
      <button
        type="button"
        className="add hm"
        aria-label="Falar com H"
        onClick={() => shell.setListening(!shell.listening)}
      >
        <svg className="i s18" viewBox="0 0 24 24" aria-hidden={Boolean(1)}>
          <rect x="9" y="3.5" width="6" height="11" rx="3" />
          <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5" />
        </svg>
      </button>
      <button
        type="button"
        className="send"
        aria-label="Enviar"
        onClick={() => shell.send(shell.draft)}
      >
        <svg className="i s18" viewBox="0 0 24 24" aria-hidden={Boolean(1)}>
          <path d="M12 19V5M6 11l6-6 6 6" />
        </svg>
      </button>
    </div>
  );
}

function IconBackMini() {
  return (
    <svg className="i s20" viewBox="0 0 24 24" aria-hidden={Boolean(1)}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}
