import { useNavigate } from "react-router-dom";
import { Composer } from "./frame";
import { IconLock, IconPlus, IconRefresh } from "./icons";
import type { Moment } from "./model";
import { Av, useShell } from "./model";

export function Home({ momento = "manha" }: { momento?: Moment }) {
  const shell = useShell();
  const navigate = useNavigate();
  const running =
    momento === "tarde"
      ? shell.celcoinStopped
        ? null
        : {
            name: "Conciliação Celcoin",
            line: "conferindo 122 de 140 TEDs",
            file: "a7",
            label: "Avatar 7",
          }
      : shell.celcoinStopped
        ? null
        : {
            name: "Conciliação Celcoin",
            line: "conferindo 86 de 140 TEDs",
            file: "a7",
            label: "Avatar 7",
          };

  return (
    <>
      <div className="scroll">
        <div className="col pad">
          <div className="date">Terça, 15 de dezembro</div>
          {momento === "tarde" ? <Afternoon /> : <Morning />}
          {shell.replies.map((reply, index) =>
            reply.role === "user" ? (
              <div className="ub" key={`${reply.text}-${index}`}>
                <div>{reply.text}</div>
              </div>
            ) : (
              <div className="msg" key={`${reply.text}-${index}`}>
                <Av file="h-orb-avatar" label="H" />
                <div>
                  <p>{reply.text}</p>
                  {reply.text.includes("rascunho") ? (
                    <div className="chips">
                      <button type="button" className="chip" onClick={() => navigate("/h/criar")}>
                        Continuar as perguntas
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            ),
          )}
        </div>
      </div>
      <Composer placeholder="Fale com H..." running={running} />
    </>
  );
}

function Morning() {
  const shell = useShell();
  const navigate = useNavigate();
  const open = shell.propostas === "pending" ? 2 : shell.skippedToday ? 0 : 1;
  return (
    <>
      <h1 className="hello">Bom dia, Marina.</h1>
      <p className="lede">
        <b>
          {open === 2
            ? "Duas coisas precisam de você."
            : open === 1
              ? "Uma coisa precisa de você."
              : "Por aqui está em dia."}
        </b>{" "}
        O resto eu sigo.
      </p>
      <div className="msg">
        <Av file="h-orb-avatar" label="H" />
        <div>
          <p>
            Enquanto você chegava, o <b>Resumo do dia</b> separou 4 e-mails que pedem resposta e a{" "}
            <b>Conciliação Celcoin</b> já conferiu 86 de 140 TEDs. A primeira coisa é sua:
          </p>
          {shell.propostas === "pending" ? (
            <div className="card need">
              <div className="ch">
                <Av file="c-credito" label="Avatar Crédito" size="s32" />
                <div className="tt">
                  <b>Enviar 3 propostas para a UY3?</b>
                  <small>Envio de propostas · Exemplo</small>
                </div>
                <span className="pill need hm">Precisa de você</span>
              </div>
              <div className="rows">
                <div className="row">
                  <b>Proposta 0412</b>
                  <span className="mu">· Linha Exemplo A</span>
                  <span className="r">R$ 18.400,00</span>
                </div>
                <div className="row">
                  <b>Proposta 0415</b>
                  <span className="mu">· Linha Exemplo A</span>
                  <span className="r">R$ 9.750,00</span>
                </div>
                <div className="row">
                  <b>Proposta 0419</b>
                  <span className="mu">· Linha Exemplo B</span>
                  <span className="r">R$ 4.200,00</span>
                </div>
              </div>
              {shell.details ? (
                <div className="cf">
                  <span className="note">
                    UY3 recebe o rascunho. H não envia sozinho e não move dinheiro.
                  </span>
                </div>
              ) : null}
              <div className="cf split">
                <span className="note">
                  <IconLock />
                  Nada sai sem você.
                </span>
                <button
                  type="button"
                  className="btn g"
                  onClick={() => shell.setPropostas("skipped")}
                >
                  Não enviar
                </button>
                <button
                  type="button"
                  className="btn o hm"
                  onClick={() => shell.setDetails(!shell.details)}
                >
                  Ver detalhes
                </button>
                <button
                  type="button"
                  className="btn y"
                  onClick={() => shell.setPropostas("approved")}
                >
                  Aprovar envio
                </button>
              </div>
            </div>
          ) : (
            <p>
              {shell.propostas === "approved"
                ? "Envio aprovado. As 3 propostas seguem para a UY3 como exemplo. Nada saiu sem você."
                : "Envio arquivado. As 3 propostas ficam paradas."}
            </p>
          )}
        </div>
      </div>
      <div className="msg">
        <Av file="h-orb-avatar" label="H" />
        <div>
          <p>
            A segunda: o <b>Relatório de parceiros</b> parou às 07:02 porque o Microsoft 365 pediu
            login de novo. Leva dez segundos.
          </p>
          <div className="chips">
            {shell.m365 === "connected" ? (
              <span className="chip">Microsoft 365 reconectado</span>
            ) : (
              <button type="button" className="chip" onClick={() => navigate("/h/integracoes")}>
                <IconRefresh />
                Reconectar Microsoft 365
              </button>
            )}
            {shell.skippedToday ? (
              <span className="chip">Pulado hoje</span>
            ) : (
              <button type="button" className="chip" onClick={shell.skipToday}>
                Pular o de hoje
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="msg">
        <Av file="h-orb-avatar" label="H" />
        <div>
          <p>
            E uma boa: o fechamento de novembro chegou. <b>R$ 38,2 mi</b> em propostas,{" "}
            <b>4,1% acima</b> de outubro.
          </p>
          <span className="src">
            <img className="mark" src="/h/svg/h-mark-inverse.svg" alt="" />
            Núcleo de dados do Grupo H
            <span className="dot" />
            Carga 01/12/2026
            <span className="dot" />
            Exemplo
          </span>
          {shell.compare ? (
            <div className="card" style={{ marginTop: 12 }}>
              <div className="rows" style={{ borderTop: 0 }}>
                <div className="row">
                  <b>Parceiro Exemplo Sul</b>
                  <span className="r">R$ 14,1 mi</span>
                </div>
                <div className="row">
                  <b>Parceiro Exemplo Norte</b>
                  <span className="r">R$ 12,6 mi</span>
                </div>
                <div className="row">
                  <b>Parceiro Exemplo Leste</b>
                  <span className="r">R$ 11,5 mi</span>
                </div>
              </div>
            </div>
          ) : null}
          <div className="chips">
            <button type="button" className="chip" onClick={() => shell.setCompare(!shell.compare)}>
              Comparar por parceiro
            </button>
            <button type="button" className="chip" onClick={() => navigate("/h/criar")}>
              <IconPlus />
              Criar um agente
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function Afternoon() {
  const shell = useShell();
  const navigate = useNavigate();
  return (
    <>
      <h1 className="hello">Bom dia, Marina.</h1>
      <p className="lede">
        <b>{shell.slack === "pending" ? "Uma coisa precisa de você." : "Por aqui está em dia."}</b>{" "}
        O resto eu sigo.
      </p>
      <div className="msg">
        <Av file="h-orb-avatar" label="H" />
        <div>
          <p>
            A <b>Conferência de repasses</b> terminou a primeira rodada: 478 de 480 lançamentos
            batem. Ela quer avisar o time no Slack.
          </p>
          {shell.slack === "pending" ? (
            <div className="card need">
              <div className="ch">
                <Av file="a1" label="Avatar 1" size="s32" />
                <div className="tt">
                  <b>Postar o resumo no Slack?</b>
                  <small>#repasses-exemplo · Exemplo</small>
                </div>
                <span className="pill need hm">Precisa de você</span>
              </div>
              <div className="cf split">
                <span className="note">
                  <IconLock />
                  Só posta se você aprovar.
                </span>
                <button type="button" className="btn g" onClick={() => shell.setSlack("skipped")}>
                  Não postar
                </button>
                <button type="button" className="btn y" onClick={() => navigate("/h/conversa")}>
                  Ver prévia
                </button>
              </div>
            </div>
          ) : (
            <p>
              {shell.slack === "posted"
                ? "Post aprovado em #repasses-exemplo. Saiu com o nome do agente."
                : "Post arquivado. O time não foi avisado."}
            </p>
          )}
        </div>
      </div>
      <div className="msg">
        <Av file="h-orb-avatar" label="H" />
        <div>
          <p>
            Enquanto isso: as 3 propostas foram para a UY3 às 09:05, o Relatório de parceiros voltou
            a rodar e o Resumo do dia separou 4 e-mails.
          </p>
          <div className="chips">
            <button
              type="button"
              className="chip"
              onClick={() => shell.send("Quais e-mails pedem resposta?")}
            >
              Quais e-mails pedem resposta?
            </button>
            <button type="button" className="chip" onClick={() => navigate("/h/criar")}>
              <IconPlus />
              Criar um agente
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
