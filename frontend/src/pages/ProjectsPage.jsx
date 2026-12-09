import { useEffect, useState } from "react";
import ProjectCard from "../components/ProjectCard.jsx";
import ProjectForm from "../components/ProjectForm.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../api/projects.js";

export default function ProjectsPage() {
  const { user, canEdit } = useAuth();
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [zoekterm, setZoekterm] = useState("");

  const [editing, setEditing] = useState(undefined);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [versie, setVersie] = useState(0);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 4000);
    return () => clearTimeout(timer);
  }, [message]);
  
  useEffect(() => {
    const c = new AbortController();

    async function load() {
      try {
        const data = await getProjects(c.signal);
        if (c.signal.aborted) return;
        setProjects(data);
        setStatus(data.length > 0 ? "success" : "empty");
      } catch (error) {
        if (c.signal.aborted) return;
        setError(error.message);
        setStatus("error");
      }
    }

    load();
    return () => c.abort();
  }, [versie]);

  function openForm(project) {
    setEditing(project);
    setMessage("");
    setActionError("");
  }

  async function saveProject(project) {
    setBusy(true);
    setMessage("");
    setActionError("");
    try {
      if (editing) {
        await updateProject(editing.id, project);
      } else {
        await createProject(project);
      }
      setEditing(undefined);
      setVersie((v) => v + 1);
      setMessage(editing ? "Project gewijzigd." : "Project toegevoegd.");
    } catch (error) {
      const apiFouten = Object.values(error.errors ?? {}).flat();
      setActionError(
        apiFouten.length > 0 ? apiFouten.join(" ") : error.message,
      );
    } finally {
      setBusy(false);
    }
  }

  async function removeProject(project) {
    if (!window.confirm(`Project "${project.titel}" verwijderen?`)) return;
    setBusy(true);
    setMessage("");
    setActionError("");
    try {
      await deleteProject(project.id);
      setVersie((v) => v + 1);
      setMessage(`Project "${project.titel}" verwijderd.`);
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusy(false);
    }
  }

  const gefilterd = projects.filter((project) =>
    project.titel.toLowerCase().includes(zoekterm.trim().toLowerCase()),
  );

  return (
    <>
      <section className="content-card" aria-labelledby="projects-title">
        <h1 id="projects-title">Projecten</h1>
        <p>
          Een projectenlijst met een overzicht van mijn school en persoonlijke
          projecten.
        </p>

        <label htmlFor="search" className="visually-hidden">
          Zoek op projectnaam
        </label>
        <input
          type="search"
          id="search"
          placeholder="Zoek naar project naam"
          value={zoekterm}
          onChange={(e) => setZoekterm(e.target.value)}
        />

        {canEdit && editing === undefined && (
          <button
            type="button"
            className="knop"
            onClick={() => openForm(null)}
            disabled={busy}
          >
            Nieuw project
          </button>
        )}

        {user && !canEdit && (
          <p className="form-melding">
            Je bent ingelogd als Gast: je kunt alleen de projecten bekijken.
          </p>
        )}

        {message && (
          <p role="status" className="form-melding form-melding--goed">
            {message}
          </p>
        )}
        {actionError && editing === undefined && (
          <p role="alert" className="form-melding form-melding--fout">
            {actionError}
          </p>
        )}

        {status === "loading" && <p role="status">Projecten laden…</p>}
        {status === "error" && (
          <p role="alert">De projecten konden niet worden geladen. {error}</p>
        )}
        {status === "empty" && <p>Er zijn nog geen projecten.</p>}
        {status === "success" && gefilterd.length === 0 && (
          <p role="status">Geen projecten gevonden voor "{zoekterm}".</p>
        )}
      </section>

      {canEdit && editing !== undefined && (
        <ProjectForm
          key={editing?.id ?? "nieuw"}
          project={editing}
          onSave={saveProject}
          onCancel={() => setEditing(undefined)}
          busy={busy}
          error={actionError}
        />
      )}

      {status === "success" && (
        <section className="list-container" aria-label="Projectenlijst">
          {gefilterd.map((project) => (
            <div key={project.id} className="card-wrapper">
              <ProjectCard project={project} />
              {canEdit && (
                <div className="card-acties">
                  <button
                    type="button"
                    className="knop-secundair"
                    onClick={() => openForm(project)}
                    disabled={busy}
                  >
                    Wijzigen
                    <span className="visually-hidden"> {project.titel}</span>
                  </button>
                  <button
                    type="button"
                    className="knop-gevaar"
                    onClick={() => removeProject(project)}
                    disabled={busy}
                  >
                    Verwijderen
                    <span className="visually-hidden"> {project.titel}</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </section>
      )}
    </>
  );
}
