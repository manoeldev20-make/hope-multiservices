import { ArrowLeft, ArrowRight, Images, Pencil, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useToast } from "./feedback";
import { samePhoto, uploadPhoto } from "~/lib/photo";
import { FocusPreview, PhotoPicker, PhotoThumb } from "./PhotoPicker";
import { Badge, Button, Check, Input, Modal, cx } from "./ui";

/**
 * Plusieurs photos [{ src, alt: { fr, en }, contain }] : en envoyer une ou plusieurs à la fois, les glisser dans l'ordre,
 * les recadrer et les décrire. main / onMain : photo choisie pour la carte du catalogue.
 */
export function PhotoGrid({ field, photos, onChange, reset, main, onMain }) {
  const toast = useToast();
  const input = useRef(null);
  const [progress, setProgress] = useState(null); // { done, total } pendant l'envoi
  const [dropping, setDropping] = useState(false);
  const [dragged, setDragged] = useState(null);
  const [editing, setEditing] = useState(null);
  const [picking, setPicking] = useState(false);
  // L'envoi dure : à la fin, on ajoute aux photos et au formulaire du moment, pas à ceux du départ
  const latest = useRef(null);
  latest.current = { photos, onChange };
  const add = (...list) => latest.current.onChange([...latest.current.photos, ...list.map((src) => ({ ...structuredClone(field.blank), src }))]);
  const send = async (files) => {
    const list = [...files].filter((f) => f.type.startsWith("image/"));
    if (!list.length || progress) return;
    const failed = [];
    const sent = [];
    for (const [i, file] of list.entries()) {
      setProgress({ done: i, total: list.length });
      try {
        sent.push(`${(await uploadPhoto(file)).photo}#50,50`);
      } catch (error) {
        failed.push(list.length > 1 ? `${file.name} : ${error.message}` : error.message);
      }
    }
    setProgress(null);
    if (sent.length) add(...sent);
    if (failed.length) toast(failed.join(" "), "error");
    else toast(sent.length > 1 ? `${sent.length} photos ajoutées.` : "Photo ajoutée.");
  };
  const move = (from, to) => {
    if (to < 0 || to >= photos.length || from === to) return;
    const next = [...photos];
    next.splice(to, 0, next.splice(from, 1)[0]);
    onChange(next);
  };
  const edit = (i, changes) => onChange(photos.map((p, j) => (j === i ? { ...p, ...changes } : p)));
  const small = "grid size-9 place-items-center rounded-md bg-white/95 text-brand shadow-sm hover:bg-brand-soft disabled:opacity-40";

  return (
    <div onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setDropping(true); } }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDropping(false); }} onDrop={(e) => { if (e.dataTransfer.files.length) { e.preventDefault(); send(e.dataTransfer.files); } setDropping(false); }}>
      <div className="mb-2 flex min-h-9 flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">{field.label} <span className="font-normal text-muted">({photos.length})</span></p>
        <div className="flex flex-wrap items-center gap-2">
          {reset}
          <Button small variant="ghost" icon={Images} onClick={() => setPicking(true)}>Reprendre une photo</Button>
        </div>
      </div>
      {field.hint && <p className="mb-2 text-xs text-muted">{field.hint}</p>}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((photo, i) => {
          const card = onMain && samePhoto(photo.src, main);
          return (
            <li
              key={`${photo.src}-${i}`}
              draggable
              onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; setDragged(i); }}
              onDragOver={(e) => { if (dragged !== null) e.preventDefault(); }}
              onDrop={() => { if (dragged !== null) move(dragged, i); }}
              onDragEnd={() => setDragged(null)}
              className={cx("relative cursor-grab overflow-hidden rounded-lg active:cursor-grabbing", dragged === i && "opacity-40", card && "ring-3 ring-gold")}
            >
              <PhotoThumb value={photo.src} contain={photo.contain} className="aspect-4/3 w-full" />
              <span className="absolute top-2 left-2">
                {card ? <Badge tone="gold" label="Photo de la carte" /> : onMain ? <button type="button" onClick={() => onMain(photo.src)} className="rounded-md bg-white/95 px-2 py-1 text-xs font-semibold text-brand shadow-sm hover:bg-brand-soft">Mettre sur la carte</button> : i === 0 && <Badge tone="gold" label="En premier" />}
              </span>
              <div className="absolute inset-x-2 bottom-2 flex justify-between gap-1">
                <span className="flex gap-1">
                  <button type="button" className={small} aria-label={`Avancer la photo ${i + 1}`} disabled={!i} onClick={() => move(i, i - 1)}><ArrowLeft className="size-4" /></button>
                  <button type="button" className={small} aria-label={`Reculer la photo ${i + 1}`} disabled={i === photos.length - 1} onClick={() => move(i, i + 1)}><ArrowRight className="size-4" /></button>
                </span>
                <span className="flex gap-1">
                  <button type="button" className={small} aria-label={`Recadrer ou décrire la photo ${i + 1}`} onClick={() => setEditing(i)}><Pencil className="size-4" /></button>
                  <button type="button" className={small} aria-label={`Retirer la photo ${i + 1}`} onClick={() => onChange(photos.filter((_, j) => j !== i))}><Trash2 className="size-4 text-bad" /></button>
                </span>
              </div>
            </li>
          );
        })}
        <li>
          <button type="button" disabled={Boolean(progress)} onClick={() => input.current.click()} className={cx("grid aspect-4/3 w-full place-content-center justify-items-center gap-1.5 rounded-lg border border-dashed px-2 text-center font-semibold text-brand hover:bg-brand-soft", dropping ? "border-brand bg-brand-soft" : "border-[#9aa1af]")}>
            <Upload className="size-6" aria-hidden="true" />
            {progress ? `Envoi ${progress.done + 1} sur ${progress.total}…` : "Importer des photos"}
            <span className="text-xs font-normal text-muted">Une ou plusieurs, ou glissez-les ici</span>
          </button>
          <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="Fichiers des photos" className="hidden" onChange={(e) => { send(e.target.files); e.target.value = ""; }} />
        </li>
      </ul>
      {picking && <PhotoPicker label="Reprendre une photo" onChange={add} onClose={() => setPicking(false)} />}
      {editing !== null && photos[editing] && <PhotoEdit photo={photos[editing]} described={"alt" in field.blank} onSave={(changes) => { edit(editing, changes); if (onMain && samePhoto(photos[editing].src, main)) onMain(changes.src); }} onClose={() => setEditing(null)} />}
    </div>
  );
}

function PhotoEdit({ photo, described, onSave, onClose }) {
  const [draft, setDraft] = useState(photo);
  const alt = (lang) => ({ lang, value: draft.alt?.[lang] ?? "", onChange: (e) => setDraft({ ...draft, alt: { ...draft.alt, [lang]: e.target.value } }) });
  return (
    <Modal title="Recadrer ou décrire" onClose={onClose}>
      <div className="grid gap-4">
        <FocusPreview value={draft.src} contain={draft.contain} onChange={(src) => setDraft({ ...draft, src })} />
        {described && <>
          <Check label="Montrer la photo en entier (objet détouré, affiche)" checked={Boolean(draft.contain)} onChange={(e) => setDraft({ ...draft, contain: e.target.checked })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1"><span className="font-semibold">Description en français</span><Input {...alt("fr")} /></label>
            <label className="grid gap-1"><span className="font-semibold">Description en anglais</span><Input {...alt("en")} /></label>
          </div>
          <p className="text-xs text-muted">Lue aux personnes qui ne voient pas la photo, et par Google.</p>
        </>}
      </div>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>Annuler</Button>
        <Button onClick={() => { onSave(draft); onClose(); }}>Valider</Button>
      </div>
    </Modal>
  );
}
