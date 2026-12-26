import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { Layout } from "./components/Layout";
import { useSession } from "./components/SessionProvider";
import { Loading, Message } from "./components/ui";
import { StoreProvider } from "./store/StoreProvider";
import { Login, RecoveryCodes } from "./screens/Login";
import { SetPassword } from "./screens/SetPassword";

export { Message };

/** Écrans du cahier des charges (§7) : adresse, droit nécessaire, composant. */
const page = (load, name) => lazy(() => load().then((m) => ({ default: m[name] })));
const requests = () => import("./screens/Requests");
const bookings = () => import("./screens/Bookings");
const customers = () => import("./screens/Customers");
const listings = () => import("./screens/Listings");
const partners = () => import("./screens/Partners");
const jobs = () => import("./screens/Jobs");
const SCREENS = [
  ["/", "home", page(() => import("./screens/Home"), "Home")],
  ["/demandes", "requests.edit", page(requests, "Requests")],
  ["/demandes/:id", "requests.edit", page(requests, "RequestDetail")],
  ["/reservations", "bookings.edit", page(bookings, "Bookings")],
  ["/reservations/:id", "bookings.edit", page(() => import("./screens/BookingDetail"), "BookingDetail")],
  ["/planning", "planning.edit", page(() => import("./screens/Planning"), "Planning")],
  ["/paiements", "payments.view", page(() => import("./screens/Payments"), "Payments")],
  ["/remboursements", "refunds.view", page(() => import("./screens/Refunds"), "Refunds")],
  ["/clients", "customers.edit", page(customers, "Customers")],
  ["/clients/:id", "customers.edit", page(customers, "CustomerDetail")],
  ["/abonnements", "subscriptions.edit", page(() => import("./screens/Subscriptions"), "Subscriptions")],
  ["/logements", "listings.edit", page(listings, "Listings")],
  ["/logements/:id", "listings.edit", page(listings, "ListingEdit")],
  ["/vehicules", "vehicles.edit", page(() => import("./screens/Vehicles"), "Vehicles")],
  ["/tarifs", "pricing.edit", page(() => import("./screens/Pricing"), "Pricing")],
  ["/partenaires", "partners.view", page(partners, "Partners")],
  ["/partenaires/:id", "partners.view", page(partners, "PartnerDetail")],
  ["/recrutement", "jobs.edit", page(jobs, "Jobs")],
  ["/recrutement/:id", "jobs.edit", page(jobs, "ApplicationDetail")],
  ["/contenus", "content.edit", page(() => import("./screens/Contents"), "Contents")],
  ["/exports", "exports.view", page(() => import("./screens/Exports"), "Exports")],
  ["/administration", "admin.edit", page(() => import("./screens/Admin"), "Admin")],
];

function Guard({ right, children }) {
  const { can } = useSession();
  if (!can(right)) return <Message title="Accès réservé" text="Votre rôle ne donne pas accès à cet écran." />;
  return <Suspense fallback={<Loading />}>{children}</Suspense>;
}

export function App() {
  const { step, recovery_codes: recoveryCodes } = useSession();
  const { pathname } = useLocation();
  if (pathname === "/mot-de-passe") return <SetPassword />;
  if (step === "loading") return null;
  if (step !== "done") return <Login />;
  if (recoveryCodes) return <RecoveryCodes codes={recoveryCodes} />;
  return (
    <StoreProvider>
      <Routes>
        <Route element={<Layout />}>
          {SCREENS.map(([path, right, Screen]) => <Route key={path} path={path} element={<Guard right={right}><Screen /></Guard>} />)}
          <Route path="/index.html" element={<Navigate to="/" replace />} />
          <Route path="*" element={<Message title="Page introuvable" text="Cette adresse n'existe pas ou l'élément a été supprimé." />} />
        </Route>
      </Routes>
    </StoreProvider>
  );
}
