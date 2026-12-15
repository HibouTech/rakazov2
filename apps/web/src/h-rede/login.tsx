import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authClient } from "../lib/auth/auth";
import { fetchAuthCapabilities } from "../lib/auth/auth-capabilities";
import { IconArrow, IconChat, IconLock, IconShield } from "./icons";

function Level({ n, text }: { n: 1 | 2 | 3; text: string }) {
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

export function HLoginPage() {
  const theme =
    new URLSearchParams(window.location.search).get("tema") === "escuro" ? "dark" : "light";
  return (
    <div className="h-rede" data-theme={theme}>
      <HLogin />
    </div>
  );
}

export function HLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [ssoNote, setSsoNote] = useState<string | null>(null);
  const [mailNote, setMailNote] = useState<string | null>(null);
  const [help, setHelp] = useState(false);

  async function demo() {
    setPending(Boolean(1));
    setSsoNote(null);
    try {
      const capabilities = await fetchAuthCapabilities();
      if (!capabilities.demoAccount) {
        setSsoNote("Esta prévia não tem conta de demonstração.");
        return;
      }
      const result = await authClient.signIn.email(capabilities.demoAccount);
      if (result.error) {
        setSsoNote("A conta de demonstração não respondeu.");
        return;
      }
      navigate("/app");
    } catch {
      setSsoNote("Sem servidor agora.");
    } finally {
      setPending(false);
    }
  }

  async function sendLink(address: string) {
    const trimmed = address.trim();
    if (!trimmed) {
      setMailNote("Escreva o e-mail.");
      return;
    }
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email: trimmed,
        type: "sign-in",
      });
      setMailNote(
        result.error
          ? "Não foi possível enviar o link."
          : "Se o e-mail existir, o link foi enviado.",
      );
    } catch {
      setMailNote("Não foi possível enviar o link.");
    }
  }

  async function social(provider: string, label: string) {
    setSsoNote(null);
    try {
      const result = await authClient.signIn.social({
        provider,
        callbackURL: "/h",
      });
      if (result.error) {
        setSsoNote(`${label} não está ligado nesta prévia. Entre com a conta de demonstração.`);
      }
    } catch {
      setSsoNote(`${label} não está ligado nesta prévia. Entre com a conta de demonstração.`);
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
            <button type="button" className="btn p sm" onClick={() => void sendLink(email)}>
              Enviar link
            </button>
          </div>
          {mailNote ? <p className="notice">{mailNote}</p> : null}
          {ssoNote ? <p className="notice">{ssoNote}</p> : null}
          <button type="button" className="demo" onClick={() => void demo()} disabled={pending}>
            {pending ? "Entrando..." : "Entrar com a conta de demonstração"}
            <IconArrow />
          </button>
        </div>
        <div className="lgfoot">
          <span>Ambiente de exemplo · dados fictícios</span>
          <button type="button" onClick={() => setHelp(!help)}>
            Ajuda
          </button>
        </div>
        {help ? (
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
                  <button type="button" className="chip" onClick={() => navigate("/app")}>
                    Agora não
                  </button>
                  <button type="button" className="chip" onClick={() => navigate("/app")}>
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
                <b>As chaves ficam no cofre.</b>
                <small>Celcoin só prepara. Você executa. Ninguém cola chave na conversa.</small>
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
