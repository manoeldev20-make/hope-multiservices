import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { I18nextProvider, useTranslation } from "react-i18next";

import "./app.css";
import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import { MobileActionBar } from "./components/layout/MobileActionBar";
import { WhatsAppFloat } from "./components/layout/WhatsAppFloat";
import { i18nInstances } from "./i18n";
import { useLocale } from "./hooks/useLocale";

export const links = () => [{ rel: "icon", href: "/favicon.svg", type: "image/svg+xml" }];

export function Layout({ children }) {
  const locale = useLocale();
  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <I18nextProvider i18n={i18nInstances[locale]}>{children}</I18nextProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const { t } = useTranslation();
  return (
    <>
      <a
        href="#contenu"
        className="sr-only z-50 rounded-md bg-brand px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        {t("skipToContent")}
      </a>
      <Header />
      <main id="contenu">
        <Outlet />
      </main>
      <Footer />
      {/* Espace réservé sous le pied de page pour la barre d'action mobile */}
      <div aria-hidden="true" className="h-[84px] xl:hidden" />
      <WhatsAppFloat />
      <MobileActionBar />
    </>
  );
}

export function ErrorBoundary({ error }) {
  let message = "Erreur";
  let details = "Une erreur inattendue est survenue.";

  if (isRouteErrorResponse(error) && error.status === 404) {
    message = "404";
    details = "La page demandée est introuvable.";
  } else if (import.meta.env.DEV && error instanceof Error) {
    details = error.message;
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1>{message}</h1>
      <p>{details}</p>
    </main>
  );
}
