import { useState } from "react";

export default function BlogForm({ blog, onSave, onCancel, busy, error }) {
  const [titel, setTitel] = useState(blog?.titel ?? "");
  const [inhoud, setInhoud] = useState(blog?.inhoud ?? "");
  const [publicatiedatum, setPublicatiedatum] = useState(blog?.publicatiedatum ?? "");
  const [fout, setFout] = useState("");

  async function submit(event) {
    event.preventDefault();

    if (titel.trim().length < 5 || titel.trim().length > 75) {
      setFout("Titel moet tussen de 5 en 75 tekens zijn.");
      return;
    }
    if (inhoud.trim().length < 10 || inhoud.trim().length > 1000) {
      setFout("Inhoud moet tussen de 10 en 1000 tekens zijn.");
      return;
    }
    if (!publicatiedatum) {
      setFout("Publicatiedatum is verplicht.");
      return;
    }

    setFout("");
    await onSave({
      titel: titel.trim(),
      inhoud: inhoud.trim(),
      publicatiedatum,
    });
  }

  return (
    <form onSubmit={submit} className="form form-card" noValidate>
      <h2>{blog ? "Blogpost wijzigen" : "Nieuwe blogpost"}</h2>

      <label htmlFor="titel">Titel</label>
      <input id="titel" value={titel} onChange={e => setTitel(e.target.value)} disabled={busy} autoFocus />

      <label htmlFor="inhoud">Inhoud</label>
      <textarea id="inhoud" value={inhoud} onChange={e => setInhoud(e.target.value)} disabled={busy} />

      <label htmlFor="publicatiedatum">Publicatiedatum</label>
      <input id="publicatiedatum" type="date" value={publicatiedatum}
        onChange={e => setPublicatiedatum(e.target.value)} disabled={busy} />

      <div className="form-acties">
        <button type="submit" disabled={busy}>{busy ? "Bezig…" : "Opslaan"}</button>
        <button type="button" className="knop-secundair" onClick={onCancel} disabled={busy}>Annuleren</button>
      </div>

      {(fout || error) && <span role="alert" className="form-melding form-melding--fout">{fout || error}</span>}
    </form>
  );
}
