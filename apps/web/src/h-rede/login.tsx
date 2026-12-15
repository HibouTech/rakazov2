import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authClient } from "../lib/auth/auth";
import { fetchAuthCapabilities } from "../lib/auth/auth-capabilities";
import { Level } from "./frame";
import { IconArrow, IconChat, IconLock, IconShield } from "./icons";
import { useShell } from "./model";

export function HLogin() {
  const shell = useShell();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);

  async function demo() {
    setPending(Boolean(1));
    shell.setSsoNote(null);
    try {
      const capabilities = await fetchAuthCapabilities();
      if (capabilities.demoAccount) {
        const result = await authClient.signIn.email(capabilities.demoAccount);
        if (result.error) {
          shell.setSsoNote(
            "A conta de demonstração não respondeu. A prévia local segue com dados de exemplo.",
          );
        }
      }
    } catch {
      shell.setSsoNote("Sem servidor agora. A prévia local segue com dados de exemplo.");
    } finally {
      setPending(false);
      navigate("/h");
    }
  }

  async function social(provider: string, label: string) {
    shell.setSsoNote(null);
    try {
      const result = await authClient.signIn.social({
        provider,
        callbackURL: "/h",
      });
      if (result.error) {
        shell.setSsoNote(
          `${label} não está ligado nesta prévia. Entre com a conta de demonstração.`,
        );
      }
    } catch {
      shell.setSsoNote(`${label} não está ligado nesta prévia. Entre com a conta de demonstração.`);
    }
  }

  return (
    <div className="login">
      <section className="lgl">
        <div className="brand">
          <img src="/h/svg/h-app-icon.svg" alt="" />
          <b>H Rede</b>
        </div>
        <div className="lgbox">
          <span className="av s40">
            <img src="/h/svg/h-orb-avatar.svg" alt="" />
          </span>
          <h1>Entre e fale com H.</h1>
          <p className="sub">
            Use a conta do trabalho. Sem senha nova, sem ferramenta para montar.
          </p>
          <div className="sso">
            <button
              type="button"
              className="y"
              onClick={() => void social("google", "Google Workspace")}
            >
              <span className="mg">G</span>
              Entrar com Google Workspace
              <span className="ar">
                <IconArrow />
              </span>
            </button>
            <button type="button" onClick={() => void social("slack", "Slack")}>
              <span className="mg">Sl</span>
              Entrar com Slack
            </button>
            <button type="button" onClick={() => void social("microsoft", "Microsoft 365")}>
              <span className="mg">M3</span>
              Entrar com Microsoft 365
            </button>
          </div>
          <div className="or">ou receba um link no e-mail</div>
          <div className="mail">
            <input
              aria-label="E-mail"
              placeholder="voce@empresa.com.br"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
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
              onClick={() => shell.sendLink(email || "voce@empresa.com.br")}
            >
              Enviar link
            </button>
          </div>
          {shell.mailNote ? <p className="notice">{shell.mailNote}</p> : null}
          {shell.ssoNote ? <p className="notice">{shell.ssoNote}</p> : null}
          <button type="button" className="demo" onClick={() => void demo()} disabled={pending}>
            {pending ? "Entrando..." : "Entrar com a conta de demonstração"}
            <IconArrow />
          </button>
        </div>
        <div className="lgfoot">
          <span>Ambiente de exemplo · dados fictícios</span>
          <button type="button" onClick={() => shell.setHelp(!shell.help)}>
            Ajuda
          </button>
        </div>
        {shell.help ? (
          <p className="notice">
            Esta prévia usa dados fictícios. A conta de demonstração entra sem chave. Pagamento, o H
            só prepara.
          </p>
        ) : null}
      </section>
      <section className="lgr">
        <div className="inner">
          <div className="prev">
            <div className="bar1">
              <span className="mg" style={{ width: 18, height: 18, borderRadius: 5, fontSize: 9 }}>
                G
              </span>
              Google Workspace conectado
              <Level n={1} text="Só leitura" />
            </div>
            <div className="msg">
              <span className="av">
                <img src="/h/svg/h-orb-avatar.svg" alt="" />
              </span>
              <div>
                <p>
                  Bom dia, Marina. Vi 41 e-mails de parceiros desde ontem. Quer que eu separe os que
                  pedem resposta?
                </p>
                <div className="chips">
                  <button type="button" className="chip" onClick={() => void demo()}>
                    Sim, separa
                  </button>
                  <button type="button" className="chip" onClick={() => navigate("/h")}>
                    Agora não
                  </button>
                  <button type="button" className="chip" onClick={() => navigate("/h/criar")}>
                    Outra coisa
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="why">
            <div>
              <i>
                <IconChat />
              </i>
              <span>
                <b>Sem formulário</b>
                <small>Você conversa. H faz poucas perguntas e monta o agente.</small>
              </span>
            </div>
            <div>
              <i>
                <IconShield />
              </i>
              <span>
                <b>Nada sai sem você</b>
                <small>Envios e posts pedem sua aprovação. Pagamento, H só prepara.</small>
              </span>
            </div>
            <div>
              <i>
                <IconLock />
              </i>
              <span>
                <b>Chaves no Cofre do Grupo H</b>
                <small>Celcoin, UY3 e HibouTech conectam sem você colar chave.</small>
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
