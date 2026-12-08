import { useState } from "react";

export default function ProjectForm({ project, onSave, onCancel, busy, error }) {
  const [titel, setTitel] = useState(project?.titel ?? "");
  const [beschrijving, setBeschrijving] = useState(project?.beschrijving ?? "");
  const [categorie, setCategorie] = useState(project?.categorie ?? "");
  const [githubUrl, setGithubUrl] = useState(project?.githubUrl ?? "");
  const [datum, setDatum] = useState(project?.datum ?? "");
  const [fout, setFout] = useState("");

  async function submit(event) {
    event.preventDefault();

    if (titel.trim().length < 5 || titel.trim().length > 75) {
      setFout("Titel moet tussen de 5 en 75 tekens zijn.");
      return;
    }
    if (beschrijving.trim().length < 10 || beschrijving.trim().length > 1000) {
      setFout("Beschrijving moet tussen de 10 en 1000 tekens zijn.");
      return;
    }
    if (categorie.trim().length < 1 || categorie.trim().length > 25) {
      setFout("Categorie moet tussen de 1 en 25 tekens zijn.");
      return;
    }
    if (!datum) {
      setFout("Datum is verplicht.");
      return;
    }

    setFout("");
    await onSave({
      titel: titel.trim(),
      beschrijving: beschrijving.trim(),
      categorie: categorie.trim(),
      githubUrl: githubUrl.trim() || null,   
      datum,
    });
  }

  return (
    <form onSubmit={submit} className="form form-card" noValidate>
      <h2>{project ? "Project wijzigen" : "Nieuw project"}</h2>

      <label htmlFor="titel">Titel</label>
      <input id="titel" value={titel} onChange={e => setTitel(e.target.value)} disabled={busy} autoFocus />

      <label htmlFor="beschrijving">Beschrijving</label>
      <textarea id="beschrijving" value={beschrijving} onChange={e => setBeschrijving(e.target.value)} disabled={busy} />

      <label htmlFor="categorie">Categorie</label>
      <input id="categorie" value={categorie} onChange={e => setCategorie(e.target.value)} disabled={busy} />

      <label htmlFor="githubUrl">GitHub-URL (optioneel)</label>
      <input id="githubUrl" type="url" value={githubUrl} onChange={e => setGithubUrl(e.target.value)} disabled={busy} />

      <label htmlFor="datum">Datum</label>
      <input id="datum" type="date" value={datum} onChange={e => setDatum(e.target.value)} disabled={busy} />

      <div className="form-acties">
        <button type="submit" disabled={busy}>{busy ? "Bezig…" : "Opslaan"}</button>
        <button type="button" className="knop-secundair" onClick={onCancel} disabled={busy}>Annuleren</button>
      </div>

      {(fout || error) && <span role="alert" className="form-melding form-melding--fout">{fout || error}</span>}
    </form>
  );
}
