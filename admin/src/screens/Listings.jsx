import { ArrowLeft, ArrowRight, ImagePlus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Message } from "~/App";
import { useConfirm, useToast } from "~/components/feedback";
import { Badge, Button, Cell, DataTable, Field, Filter, Filters, Input, NumberInput, PageHeader, Panel, Select, Split, Switch, Textarea, useForm } from "~/components/ui";
import { eur, fcfa, fold } from "~/lib/format";
import { LODGING_TYPES, options } from "~/lib/labels";
import { partnerName, partnerOptions } from "~/lib/lookup";
import { useStore } from "~/store/StoreProvider";

export function Listings() {
  const { db, act } = useStore();
  const [search, setSearch] = useState("");
  const [state, setState] = useState("");
  const rows = db.listings.filter((l) => (!state || l.published === (state === "publie")) && fold(`${l.title.fr} ${l.area} ${partnerName(db, l.partnerId)}`).includes(fold(search)));
  return (
    <>
      <PageHeader title="Logements"><Button icon={Plus} to="/logements/nouveau">Ajouter un logement</Button></PageHeader>
      <Panel flush>
        <Filters search={search} onSearch={setSearch} placeholder="Titre, quartier ou partenaire"><Filter aria-label="Visibilité" placeholder="Publiés et masqués" options={[{ value: "publie", label: "Publiés" }, { value: "masque", label: "Masqués" }]} value={state} onChange={(e) => setState(e.target.value)} /></Filters>
        <DataTable rows={rows} columns={[
          { label: "Logement", render: (l) => (
            <div className="flex items-center gap-3">
              {l.photos[0] ? <img src={l.photos[0]} alt="" className="h-12 w-16 shrink-0 rounded-md object-cover" /> : <span className="grid h-12 w-16 shrink-0 place-items-center rounded-md bg-surface text-center text-[10px] text-muted">Sans photo</span>}
              <Cell to={`/logements/${l.id}`} title={l.title.fr} sub={`${LODGING_TYPES[l.type]} · ${l.area}`} />
            </div>
          ) },
          { label: "Capacité", render: (l) => `${l.guests} pers. · ${l.bedrooms} ch.` },
          { label: "Partenaire", render: (l) => partnerName(db, l.partnerId) },
          { label: "Prix par nuit", align: "right", render: (l) => fcfa(l.price) },
          { label: "Anglais", render: (l) => <Badge {...(l.title.en && l.description.en ? { tone: "green", label: "Complet" } : { tone: "gold", label: "À traduire" })} /> },
          { label: "Publié", render: (l) => <Switch hideLabel label={`Publier ${l.title.fr}`} checked={l.published} onChange={(published) => act("listingPublish", { id: l.id, published }, published ? "Logement publié." : "Logement masqué.")} /> },
        ]} />
      </Panel>
    </>
  );
}

const BLANK = { partnerId: "", title: { fr: "", en: "" }, description: { fr: "", en: "" }, type: "appartement", area: "", city: "Cotonou", guests: 2, bedrooms: 1, amenities: [], photos: [], price: NaN, caution: 150000, cleaningFee: 10000, extraGuestFee: 5000, includedGuests: 2, published: false };

/** Photo réduite à 1200 px et convertie en WebP dans le navigateur (le serveur le refera en production). */
async function toWebp(file) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / image.width);
  const canvas = Object.assign(document.createElement("canvas"), { width: Math.round(image.width * scale), height: Math.round(image.height * scale) });
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/webp", 0.75);
}

export function ListingEdit() {
  const { id } = useParams();
  const { db } = useStore();
  const listing = db.listings.find((l) => l.id === id);
  if (!listing && id !== "nouveau") return <Message title="Logement introuvable" text="Il n'existe pas ou a été supprimé." />;
  return <ListingForm key={id} listing={listing} />;
}

function ListingForm({ listing }) {
  const { db, act } = useStore();
  const toast = useToast();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const f = useForm(listing ?? BLANK);
  const [amenity, setAmenity] = useState("");
  const v = f.values;
  const text = (key, lang) => ({ value: v[key][lang], onChange: (e) => f.set(key, { ...v[key], [lang]: e.target.value }) });

  const save = (e) => {
    e.preventDefault();
    if (act("listingSave", v, "Logement enregistré.").ok) navigate("/logements");
  };
  const addPhotos = async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    try {
      const added = await Promise.all(files.map(toWebp));
      f.setAll((now) => ({ ...now, photos: [...now.photos, ...added] }));
    } catch {
      toast("Cette image n'a pas pu être lue. Essayez un fichier JPG, PNG ou WebP.", "error");
    }
  };
  const movePhoto = (i, step) => {
    const photos = [...v.photos];
    [photos[i], photos[i + step]] = [photos[i + step], photos[i]];
    f.set("photos", photos);
  };
  const addAmenity = () => {
    const name = amenity.trim();
    if (name && !v.amenities.includes(name)) f.set("amenities", [...v.amenities, name]);
    setAmenity("");
  };
  const removePhoto = async (i) => {
    if (await confirm({ title: "Retirer cette photo ?", text: "Elle ne sera plus affichée sur la fiche après l'enregistrement.", action: "Retirer", danger: true })) f.set("photos", v.photos.filter((_, j) => j !== i));
  };
  const iconButton = "grid size-9 place-items-center rounded-md bg-white text-brand hover:bg-brand-soft disabled:opacity-40";

  return (
    <form onSubmit={save} noValidate>
      <PageHeader title={listing ? listing.title.fr : "Nouveau logement"} badge={v.published ? { tone: "green", label: "Publié" } : { label: "Masqué" }} back={{ to: "/logements", label: "Logements" }}><Button type="submit">Enregistrer</Button></PageHeader>
      <Split
        main={<>
          <Panel title="Textes">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Titre en français"><Input {...text("title", "fr")} /></Field>
              <Field label="Titre en anglais"><Input lang="en" {...text("title", "en")} /></Field>
              <Field label="Description en français"><Textarea rows={5} {...text("description", "fr")} /></Field>
              <Field label="Description en anglais"><Textarea rows={5} lang="en" {...text("description", "en")} /></Field>
            </div>
          </Panel>
          <Panel title="Photos">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {v.photos.map((src, i) => (
                <li key={src} className="relative overflow-hidden rounded-lg bg-surface">
                  <img src={src} alt={`Photo ${i + 1}`} className="aspect-4/3 w-full object-cover" />
                  {i === 0 && <span className="absolute top-2 left-2"><Badge tone="gold" label="Principale" /></span>}
                  <div className="absolute inset-x-2 bottom-2 flex justify-between">
                    <span className="flex gap-1">
                      <button type="button" className={iconButton} aria-label={`Avancer la photo ${i + 1}`} disabled={!i} onClick={() => movePhoto(i, -1)}><ArrowLeft className="size-4" /></button>
                      <button type="button" className={iconButton} aria-label={`Reculer la photo ${i + 1}`} disabled={i === v.photos.length - 1} onClick={() => movePhoto(i, 1)}><ArrowRight className="size-4" /></button>
                    </span>
                    <button type="button" className={iconButton} aria-label={`Retirer la photo ${i + 1}`} onClick={() => removePhoto(i)}><Trash2 className="size-4 text-bad" /></button>
                  </div>
                </li>
              ))}
              <li>
                <label className="grid aspect-4/3 cursor-pointer place-content-center justify-items-center gap-2 rounded-lg border border-dashed border-[#9aa1af] text-center font-semibold text-brand focus-within:outline-2 focus-within:outline-brand hover:bg-brand-soft">
                  <ImagePlus className="size-6" aria-hidden="true" />Ajouter des photos
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={addPhotos} />
                </label>
              </li>
            </ul>
          </Panel>
          <Panel title="Équipements">
            <ul className="mb-3 flex flex-wrap gap-2">
              {v.amenities.map((a) => <li key={a}><button type="button" onClick={() => f.set("amenities", v.amenities.filter((x) => x !== a))} className="flex min-h-9 items-center gap-2 rounded-lg bg-brand-soft px-3 font-medium text-brand hover:bg-bad-soft hover:text-bad" aria-label={`Retirer ${a}`}>{a}<Trash2 className="size-3.5" /></button></li>)}
            </ul>
            <div className="flex gap-2">
              <Input aria-label="Nouvel équipement" placeholder="Ex. Lave-linge" value={amenity} onChange={(e) => setAmenity(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addAmenity(); } }} />
              <Button variant="secondary" onClick={addAmenity}>Ajouter</Button>
            </div>
          </Panel>
        </>}
        side={<>
          <Panel title="Visibilité"><Switch label="Publié sur le site" checked={v.published} onChange={(x) => f.set("published", x)} /></Panel>
          <Panel title="Logement">
            <div className="grid gap-4">
              <Field label="Partenaire"><Select placeholder="Choisir" options={partnerOptions(db)} {...f.bind("partnerId")} /></Field>
              <Field label="Type"><Select options={options(LODGING_TYPES)} {...f.bind("type")} /></Field>
              <Field label="Quartier"><Input {...f.bind("area")} /></Field>
              <Field label="Ville"><Input {...f.bind("city")} /></Field>
              <div className="grid grid-cols-2 gap-3"><Field label="Voyageurs"><NumberInput {...f.number("guests")} /></Field><Field label="Chambres"><NumberInput {...f.number("bedrooms")} /></Field></div>
            </div>
          </Panel>
          <Panel title="Prix (FCFA)">
            <div className="grid gap-4">
              <Field label="Prix par nuit" hint={v.price > 0 ? eur(v.price) : undefined}><NumberInput {...f.number("price")} /></Field>
              <Field label="Caution"><NumberInput {...f.number("caution")} /></Field>
              <Field label="Frais de ménage"><NumberInput {...f.number("cleaningFee")} /></Field>
              <Field label="Personnes incluses"><NumberInput {...f.number("includedGuests")} /></Field>
              <Field label="Personne en plus, par nuit"><NumberInput {...f.number("extraGuestFee")} /></Field>
            </div>
          </Panel>
        </>}
      />
    </form>
  );
}
