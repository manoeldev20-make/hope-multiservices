import { Plus } from "lucide-react";
import { useState } from "react";
import { Button, Cell, Check, DataTable, Field, FormModal, Input, NumberInput, PageHeader, Panel, Select, Switch, Tabs, useForm } from "~/components/ui";
import { fcfa } from "~/lib/format";
import { itemName, partnerName, partnerOptions } from "~/lib/lookup";
import { useStore } from "~/store/StoreProvider";

export function Vehicles() {
  const { db, act } = useStore();
  const [view, setView] = useState("vehicules");
  const [editing, setEditing] = useState(null);
  const vehicles = view === "vehicules";
  return (
    <>
      <PageHeader title="Véhicules" text="Le client réserve une catégorie ; vous attribuez ensuite un véhicule précis."><Button icon={Plus} onClick={() => setEditing({})}>{vehicles ? "Ajouter un véhicule" : "Ajouter une catégorie"}</Button></PageHeader>
      <Tabs label="Véhicules ou catégories" value={view} onChange={setView} items={[{ value: "vehicules", label: "Véhicules", count: db.vehicles.length }, { value: "categories", label: "Catégories", count: db.categories.length }]} />
      <Panel flush>
        {vehicles ? (
          <DataTable key="v" rows={db.vehicles} columns={[
            { label: "Véhicule", render: (v) => <Cell title={v.model} sub={v.plate} /> },
            { label: "Catégorie", render: (v) => itemName(db, "vehicule", v.categoryId) },
            { label: "Partenaire", render: (v) => partnerName(db, v.partnerId) },
            { label: "Disponible", render: (v) => <Switch hideLabel label={`${v.model} disponible`} checked={v.available} onChange={(available) => act("vehicleAvailable", { id: v.id, available }, available ? "Véhicule disponible." : "Véhicule indisponible.")} /> },
            { label: "Actions", actions: true, render: (v) => <Button small variant="ghost" onClick={() => setEditing(v)}>Modifier</Button> },
          ]} />
        ) : (
          <DataTable key="c" rows={db.categories} columns={[
            { label: "Catégorie", render: (c) => <div className="flex items-center gap-3">{c.photo && <img src={c.photo} alt="" className="h-12 w-16 shrink-0 rounded-md bg-surface object-cover" />}<Cell title={c.name} sub={`${c.seats} places · ${c.gearbox} · ${c.fuel}`} /></div> },
            { label: "Prix par jour", align: "right", render: (c) => fcfa(c.price) },
            { label: "Chauffeur par jour", align: "right", render: (c) => fcfa(c.driverPrice) },
            { label: "Caution sans chauffeur", align: "right", render: (c) => (c.drivers.includes("sans") ? fcfa(c.caution) : "—") },
            { label: "Véhicules", align: "right", render: (c) => db.vehicles.filter((v) => v.categoryId === c.id).length },
            { label: "Actions", actions: true, render: (c) => <Button small variant="ghost" onClick={() => setEditing(c)}>Modifier</Button> },
          ]} />
        )}
      </Panel>
      {editing && (vehicles ? <VehicleForm vehicle={editing} onClose={() => setEditing(null)} /> : <CategoryForm category={editing} onClose={() => setEditing(null)} />)}
    </>
  );
}

function VehicleForm({ vehicle, onClose }) {
  const { db, act } = useStore();
  const f = useForm({ model: "", plate: "", categoryId: "", partnerId: "", available: true, ...vehicle });
  return (
    <FormModal title={vehicle.id ? "Modifier le véhicule" : "Ajouter un véhicule"} onClose={onClose} onSubmit={() => act("vehicleSave", f.values, "Véhicule enregistré.")}>
      <Field label="Modèle"><Input {...f.bind("model")} /></Field>
      <Field label="Immatriculation" hint="Usage interne, jamais affichée sur le site"><Input {...f.bind("plate")} /></Field>
      <Field label="Catégorie"><Select placeholder="Choisir" options={db.categories.map((c) => ({ value: c.id, label: c.name }))} {...f.bind("categoryId")} /></Field>
      <Field label="Partenaire"><Select placeholder="Choisir" options={partnerOptions(db)} {...f.bind("partnerId")} /></Field>
      <Check label="Disponible à la location" {...f.check("available")} />
    </FormModal>
  );
}

function CategoryForm({ category, onClose }) {
  const { act } = useStore();
  const f = useForm({ name: "", photo: null, seats: 5, gearbox: "Automatique", fuel: "Essence", price: NaN, driverPrice: 15000, deliveryFee: 10000, caution: 150000, drivers: ["avec"], ...category });
  const v = f.values;
  const driver = (key) => ({ checked: v.drivers.includes(key), onChange: (e) => f.set("drivers", e.target.checked ? [...v.drivers, key] : v.drivers.filter((d) => d !== key)) });
  const list = (...items) => items.map((x) => ({ value: x, label: x }));
  return (
    <FormModal title={category.id ? "Modifier la catégorie" : "Ajouter une catégorie"} onClose={onClose} onSubmit={() => act("categorySave", v, "Catégorie enregistrée.")}>
      <Field label="Nom"><Input {...f.bind("name")} /></Field>
      <Field label="Places"><NumberInput {...f.number("seats")} /></Field>
      <Field label="Boîte"><Select options={list("Automatique", "Manuelle")} {...f.bind("gearbox")} /></Field>
      <Field label="Carburant"><Select options={list("Essence", "Diesel", "Hybride", "Électrique")} {...f.bind("fuel")} /></Field>
      <Field label="Prix par jour (FCFA)"><NumberInput {...f.number("price")} /></Field>
      <Field label="Chauffeur par jour (FCFA)"><NumberInput {...f.number("driverPrice")} /></Field>
      <Field label="Livraison (FCFA)"><NumberInput {...f.number("deliveryFee")} /></Field>
      <Field label="Caution sans chauffeur (FCFA)"><NumberInput {...f.number("caution")} /></Field>
      <Check label="Proposée avec chauffeur" {...driver("avec")} />
      <Check label="Proposée sans chauffeur" {...driver("sans")} />
    </FormModal>
  );
}
