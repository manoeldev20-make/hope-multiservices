import { ImageOff, Upload } from "lucide-react";
import { useRef, useState } from "react";
import sitePhotos from "~/data/sitePhotos.json";
import { useAction } from "~/hooks/useAction";
import { useResource } from "~/hooks/useResource";
import { photoFile, photoFocus, photoUrl, uploadPhoto, withFocus } from "~/lib/photo";
import { Button, Empty, Modal, Tabs, cx } from "./ui";

/** Photo avec le même cadrage que sur le site. contain : image entière (logos, voitures détourées). */
export function PhotoThumb({ value, contain, className }) {
  const { x, y } = photoFocus(value);
  return (
    <span className={cx("grid shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-surface text-muted", className)}>
      {value ? <img src={photoUrl(value)} alt="" loading="lazy" className={cx("size-full", contain ? "object-contain p-1" : "object-cover")} style={contain ? undefined : { objectPosition: `${x}% ${y}%` }} /> : <ImageOff className="size-5" aria-hidden="true" />}
    </span>
  );
}

/** Fenêtre de choix : envoyer une photo, en reprendre une, puis indiquer le point à garder visible. Plusieurs photos d'un coup : PhotoGrid. */
export function PhotoPicker({ label, value, contain, onChange, onClose }) {
  const [draft, setDraft] = useState(value);
  const [view, setView] = useState("equipe");
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  const run = useAction();
  const uploaded = useResource("/media");
  const choose = (photo) => setDraft(contain ? photo : `${photo}#50,50`);
  const upload = async (file) => {
    if (!file) return;
    setBusy(true);
    const result = await run(() => uploadPhoto(file), "Photo envoyée.");
    setBusy(false);
    if (!result.ok) return;
    choose(result.data.photo);
    uploaded.reload();
  };
  const lists = {
    equipe: uploaded.data?.data.map((m) => ({ photo: m.photo, name: m.name })) ?? [],
    site: sitePhotos.photos.map((name) => ({ photo: `site:${name}`, name })),
    logos: sitePhotos.logos.map((name) => ({ photo: `site:${name}`, name })),
  };
  return (
    <Modal title={label} size="lg" onClose={onClose}>
      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-3">
          {draft ? <FocusPreview value={draft} contain={contain} onChange={setDraft} /> : <div className="grid h-48 place-items-center rounded-xl border border-dashed border-[#c5cad4] text-muted">Aucune photo choisie</div>}
          <Button icon={Upload} variant="secondary" disabled={busy} onClick={() => input.current.click()}>{busy ? "Envoi en cours…" : "Envoyer une photo"}</Button>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Fichier de la photo" className="hidden" onChange={(e) => { upload(e.target.files[0]); e.target.value = ""; }} />
          <p className="text-xs text-muted">JPG, PNG ou WebP. La photo est réduite et allégée avant l'envoi.</p>
        </div>
        <div>
          <Tabs label="Photos proposées" value={view} onChange={setView} items={[{ value: "equipe", label: "Envoyées", count: lists.equipe.length }, { value: "site", label: "Du site" }, { value: "logos", label: "Logos" }]} />
          {lists[view].length ? (
            <ul className="grid max-h-80 grid-cols-3 gap-2 overflow-y-auto p-1">
              {lists[view].map(({ photo, name }) => (
                <li key={photo}>
                  <button type="button" aria-label={name} aria-pressed={photoFile(draft) === photo} onClick={() => choose(photo)} className={cx("block w-full rounded-lg", photoFile(draft) === photo && "ring-3 ring-gold")}>
                    <PhotoThumb value={photo} contain={contain || view === "logos"} className="aspect-4/3 w-full" />
                  </button>
                </li>
              ))}
            </ul>
          ) : <Empty>Aucune photo envoyée pour le moment.</Empty>}
        </div>
      </div>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>Annuler</Button>
        <Button disabled={!draft || busy} onClick={() => { onChange(draft); onClose(); }}>Utiliser cette photo</Button>
      </div>
    </Modal>
  );
}

/** Photo entière ; un clic (ou les réglettes) place le point qui reste visible quand le site la recadre. */
export function FocusPreview({ value, contain, onChange }) {
  const { x, y } = photoFocus(value);
  const move = (next) => onChange(withFocus(value, { x, y, ...next }));
  const range = (axis, label, position) => (
    <label className="flex items-center gap-3 text-xs text-muted">
      <span className="w-20">{label}</span>
      <input type="range" min="0" max="100" step="5" value={position} onChange={(e) => move({ [axis]: e.target.valueAsNumber })} className="min-w-0 flex-1 accent-brand" />
    </label>
  );
  if (contain) return <img src={photoUrl(value)} alt="" className="max-h-64 w-full rounded-xl border border-line bg-surface object-contain p-3" />;
  return (
    <>
      <div className="relative mx-auto w-fit cursor-crosshair overflow-hidden rounded-xl" onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        move({ x: ((e.clientX - box.left) / box.width) * 100, y: ((e.clientY - box.top) / box.height) * 100 });
      }}>
        <img src={photoUrl(value)} alt="" className="max-h-64 w-auto" />
        <span aria-hidden="true" className="pointer-events-none absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-3 border-white bg-gold/70 shadow-[0_0_0_1px_rgb(0_0_0/0.35)]" style={{ left: `${x}%`, top: `${y}%` }} />
      </div>
      <p className="text-xs text-muted">Cliquez sur l'endroit à garder visible : le site recadre la photo selon l'écran.</p>
      {range("x", "Horizontal", x)}
      {range("y", "Vertical", y)}
    </>
  );
}
