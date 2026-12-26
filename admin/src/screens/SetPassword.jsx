import { useState } from "react";
import { useNavigate } from "react-router";
import { useSession } from "~/components/SessionProvider";
import { Button, Field, Input, useForm } from "~/components/ui";
import { ApiError, api } from "~/lib/api";
import { AuthCard, AuthForm } from "./Login";

/** Page ouverte par le lien reçu par e-mail : #email=…&jeton=… (invitation ou mot de passe oublié). */
export function SetPassword() {
  const [link] = useState(() => new URLSearchParams(window.location.hash.slice(1)));
  const { setSession } = useSession();
  const navigate = useNavigate();
  const f = useForm({ password: "", again: "" });
  const email = link.get("email");

  const send = async () => {
    if (f.values.password !== f.values.again) throw new ApiError(422, { message: "Les deux mots de passe sont différents." });
    await api("/auth/password", { method: "POST", body: { email, token: link.get("jeton"), password: f.values.password } });
    setSession({ step: "login", notice: "Mot de passe enregistré. Connectez-vous." });
    navigate("/", { replace: true });
  };

  if (!email || !link.get("jeton")) {
    return (
      <AuthCard title="Lien incomplet">
        <p className="mb-5 text-muted">Ouvrez le lien depuis l'e-mail reçu, sans le modifier.</p>
        <Button to="/">Aller à la connexion</Button>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Choisir votre mot de passe">
      <AuthForm action="Enregistrer" onSend={send}>
        <p className="text-muted">Compte : <span className="font-semibold text-ink">{email}</span></p>
        <input type="hidden" autoComplete="username" value={email} readOnly />
        <Field label="Mot de passe" hint="10 caractères au moins"><Input type="password" autoComplete="new-password" autoFocus {...f.bind("password")} /></Field>
        <Field label="Répéter le mot de passe"><Input type="password" autoComplete="new-password" {...f.bind("again")} /></Field>
      </AuthForm>
    </AuthCard>
  );
}
