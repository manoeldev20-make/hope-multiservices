import { ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import logo from "~/assets/logo-hope-multiservices.svg";
import { useSession } from "~/components/SessionProvider";
import { Button, Field, Input, useForm } from "~/components/ui";
import { api } from "~/lib/api";

/** Cadre des pages sans menu : connexion, mot de passe, codes de secours. */
export function AuthCard({ title, children }) {
  useEffect(() => { document.title = `${title} · Hope Multiservices`; }, [title]);
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <img src={logo} alt="Hope Multiservices" className="mx-auto mb-8 w-44" />
        <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
          <h1 className="mb-5 text-xl">{title}</h1>
          {children}
        </div>
      </div>
    </main>
  );
}

export const Alert = ({ children }) => <p role="alert" className="rounded-lg bg-bad-soft px-3 py-2.5 font-medium text-bad">{children}</p>;

/** Formulaire court : onSend fait l'appel ; un refus du serveur s'affiche au-dessus du bouton. */
export function AuthForm({ action, onSend, children }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSend();
    } catch (failure) {
      setError(failure.message);
    }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      {children}
      {error && <Alert>{error}</Alert>}
      <Button type="submit" disabled={busy}>{action}</Button>
    </form>
  );
}

/** Connexion en deux étapes (BE-01) : mot de passe, puis code de l'application d'authentification. */
export function Login() {
  const { step, notice, refresh } = useSession();
  const [forgot, setForgot] = useState(false);
  if (step === "down") {
    return (
      <AuthCard title="Serveur injoignable">
        <p className="mb-5 text-muted">{notice}</p>
        <Button onClick={refresh}>Réessayer</Button>
      </AuthCard>
    );
  }
  if (step === "setup") return <Setup />;
  if (step === "code") return <Code />;
  return forgot ? <Forgot onBack={() => setForgot(false)} /> : <Password notice={notice} onForgot={() => setForgot(true)} />;
}

function Password({ notice, onForgot }) {
  const { setSession } = useSession();
  const f = useForm({ email: "", password: "" });
  return (
    <AuthCard title="Connexion de l'équipe">
      {notice && <p className="mb-4 rounded-lg bg-gold-soft px-3 py-2.5 font-medium text-gold-dark">{notice}</p>}
      <AuthForm action="Continuer" onSend={async () => setSession(await api("/auth/login", { method: "POST", body: f.values }))}>
        <Field label="Adresse e-mail"><Input type="email" autoComplete="username" {...f.bind("email")} /></Field>
        <Field label="Mot de passe"><Input type="password" autoComplete="current-password" {...f.bind("password")} /></Field>
      </AuthForm>
      <Button variant="ghost" className="mt-2 w-full" onClick={onForgot}>Mot de passe oublié</Button>
    </AuthCard>
  );
}

function Forgot({ onBack }) {
  const f = useForm({ email: "" });
  const [sent, setSent] = useState("");
  return (
    <AuthCard title="Mot de passe oublié">
      {sent ? <p role="status" className="leading-relaxed">{sent}</p> : (
        <AuthForm action="Recevoir le lien" onSend={async () => setSent((await api("/auth/forgot", { method: "POST", body: f.values })).message)}>
          <p className="text-muted">Un lien pour choisir un nouveau mot de passe vous sera envoyé par e-mail.</p>
          <Field label="Adresse e-mail"><Input type="email" autoComplete="username" autoFocus {...f.bind("email")} /></Field>
        </AuthForm>
      )}
      <Button variant="ghost" className="mt-2 w-full" onClick={onBack}>Retour à la connexion</Button>
    </AuthCard>
  );
}

function CodeForm({ label, action, children }) {
  const { setSession, logout } = useSession();
  const f = useForm({ code: "" });
  return (
    <>
      <AuthForm action={action} onSend={async () => setSession(await api("/auth/code", { method: "POST", body: f.values }))}>
        {children}
        <Field label={label}><Input autoFocus autoComplete="one-time-code" autoCapitalize="none" maxLength={20} {...f.bind("code")} /></Field>
      </AuthForm>
      <Button variant="ghost" className="mt-2 w-full" onClick={logout}>Changer de compte</Button>
    </>
  );
}

const Code = () => (
  <AuthCard title="Code de vérification">
    <CodeForm label="Code à 6 chiffres" action="Se connecter">
      <p className="flex gap-2.5 text-muted"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />Ouvrez votre application d'authentification et saisissez le code affiché. Sans votre téléphone, utilisez un code de secours.</p>
    </CodeForm>
  </AuthCard>
);

/** Première connexion : la personne relie son application en lisant le QR code. */
function Setup() {
  const { qr, secret } = useSession();
  return (
    <AuthCard title="Protéger votre compte">
      <CodeForm label="Code affiché par l'application" action="Activer et se connecter">
        <ol className="grid list-decimal gap-1.5 pl-5 text-muted">
          <li>Installez une application d'authentification sur votre téléphone, par exemple Google Authenticator.</li>
          <li>Ajoutez un compte et lisez ce QR code.</li>
          <li>Saisissez ci-dessous le code à 6 chiffres.</li>
        </ol>
        <img src={qr} alt="QR code à lire avec l'application" className="mx-auto size-48" />
        <details className="text-muted">
          <summary className="font-medium">Impossible de lire le QR code ?</summary>
          <p className="mt-2">Saisissez cette clé dans l'application : <span className="font-mono font-semibold break-all text-ink">{secret.match(/.{1,4}/g).join(" ")}</span></p>
        </details>
      </CodeForm>
    </AuthCard>
  );
}

/** Codes de secours : affichés une seule fois, à la première connexion. */
export function RecoveryCodes({ codes }) {
  const { setSession } = useSession();
  return (
    <AuthCard title="Gardez vos codes de secours">
      <p className="text-muted">Si vous perdez votre téléphone, chacun de ces codes permet de se connecter une fois. Notez-les dans un endroit sûr : ils ne seront plus affichés.</p>
      <ul className="my-5 grid grid-cols-2 gap-2 rounded-xl bg-surface p-4 text-center font-mono font-semibold">{codes.map((c) => <li key={c}>{c}</li>)}</ul>
      <Button className="w-full" onClick={() => setSession((s) => ({ ...s, recovery_codes: null }))}>J'ai noté mes codes</Button>
    </AuthCard>
  );
}
