import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Composer } from "./frame";
import { IconCheck, IconHash, IconLock } from "./icons";
import { Av, useShell } from "./model";

export function Talk() {
  const shell = useShell();
  const navigate = useNavigate();
  const [steps, setSteps] = useState(false);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(
    "Conferência de repasses de 15/12: 478 de 480 batem. Diferenças nos repasses 7781 e 7790. Detalhes no fio. (Exemplo)",
  );

  return (
    <>
      <header className="head">
        <Av file="a1" label="Avatar 1" size="s24" mark={shell.slack === "pending" ? "need" : ""} />
        <b>Conferência de repasses</b>
        <small>criado com H</small>
        <span className="sp" />
        <span className={shell.slack === "pending" ? "pill need" : "pill mute"}>
          {shell.slack === "pending"
            ? "Precisa de você"
            : shell.slack === "posted"
              ? "Postado"
              : "Arquivado"}
        </span>
      </header>
      <header className="topm">
        <button
          type="button"
          className="bk"
          aria-label="Voltar"
          onClick={() => navigate("/h/tarde")}
        >
          <svg className="i s20" viewBox="0 0 24 24" aria-hidden={Boolean(1)}>
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <b>Conferência</b>
        <div className="tt" />
        <span className="sp" />
        <span className={shell.slack === "pending" ? "pill need" : "pill mute"}>
          {shell.slack === "pending" ? "Precisa de você" : "Visto"}
        </span>
      </header>
      <div className="scroll bottom">
        <div className="col end" style={{ paddingTop: 20 }}>
          <div className="picked" style={{ marginTop: 0 }}>
            <span className="ok">
              <IconCheck />
            </span>
            <span className="hm">Primeira rodada</span>
            <b className="num">480 lançamentos conferidos</b>
            <span className="hm num">09:14 a 09:19</span>
            <button type="button" className="btn g sm" onClick={() => setSteps(!steps)}>
              Ver etapas
            </button>
          </div>
          {steps ? (
            <p className="hint-line">
              Extrato lido, planilha aberta, 312 de 480 conferidos na hora da tela. Exemplo.
            </p>
          ) : null}
          <div className="msg">
            <Av file="a1" label="Avatar 1" />
            <div>
              <p>
                Conferi os 480 lançamentos de hoje. <b>Dois não batem</b> com a planilha:
              </p>
              <div className="card">
                <div className="rows" style={{ borderTop: 0 }}>
                  <div className="row">
                    <b>Repasse 7781</b>
                    <span className="mu hm">· Parceiro Exemplo Sul</span>
                    <span className="r">R$ 1.240,00 a menos</span>
                  </div>
                  <div className="row">
                    <b>Repasse 7790</b>
                    <span className="mu hm">· Parceiro Exemplo Norte</span>
                    <span className="r" style={{ fontWeight: 400, color: "var(--ink-3)" }}>
                      Não está no extrato
                    </span>
                  </div>
                </div>
              </div>
              <span className="src">
                <span className="mg sm">Ce</span>
                Extrato Celcoin de 15/12
                <span className="dot" />
                Exemplo
                <span className="dot hm" />
                <span className="hm">Só leitura</span>
              </span>
            </div>
          </div>
          <div className="msg">
            <Av file="a1" label="Avatar 1" />
            <div>
              <p>Quer que eu avise o time? A mensagem fica assim:</p>
              {shell.slack === "pending" ? (
                <div className="card need">
                  <div className="ch">
                    <span className="mg md">Sl</span>
                    <div className="tt">
                      <b>Postar em #repasses-exemplo?</b>
                      <small>Slack · sai com o nome do agente</small>
                    </div>
                    <span className="pill need hm">Precisa de você</span>
                  </div>
                  <div className="preview">
                    <IconHash />
                    {editing ? (
                      <textarea
                        aria-label="Texto do post"
                        value={text}
                        onChange={(event) => setText(event.target.value)}
                        style={{
                          width: "100%",
                          border: 0,
                          outline: 0,
                          background: "transparent",
                          resize: "vertical",
                          font: "inherit",
                          color: "inherit",
                        }}
                      />
                    ) : (
                      <span>{text}</span>
                    )}
                  </div>
                  <div className="cf split">
                    <span className="note">
                      <IconLock />
                      Só posta se você aprovar.
                    </span>
                    <button
                      type="button"
                      className="btn g"
                      onClick={() => shell.setSlack("skipped")}
                    >
                      Não postar
                    </button>
                    <button type="button" className="btn o hm" onClick={() => setEditing(!editing)}>
                      {editing ? "Pronto" : "Editar texto"}
                    </button>
                    <button
                      type="button"
                      className="btn y"
                      onClick={() => shell.setSlack("posted")}
                    >
                      Aprovar e postar
                    </button>
                  </div>
                </div>
              ) : (
                <p>
                  {shell.slack === "posted"
                    ? "Postei em #repasses-exemplo, com o texto que você viu. Exemplo."
                    : "Não postei. O resumo fica só aqui."}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
      <Composer
        placeholder="Responda ou peça um ajuste..."
        contexts={["Celcoin · Só leitura", "Slack · Posta se aprovado"]}
      />
    </>
  );
}
