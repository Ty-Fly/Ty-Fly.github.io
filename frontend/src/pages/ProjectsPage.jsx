import { useEffect, useState } from "react";
import ProjectCard from "../components/ProjectCard.jsx";
import { getProjects } from "../api/projects.js";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  async function loadProjects(signal) {
    const data = await getProjects(signal);
    if (signal?.aborted) return;
    setProjects(data);
    setStatus(data.length > 0 ? "success" : "empty");
  }

  useEffect(() => {
    const controller = new AbortController();
    loadProjects(controller.signal).catch((error) => {
      if (error.name !== "AbortError") {
        setError(error.message);
        setStatus("error");
      }
    });
    return () => controller.abort(); 
  }, []);

  const [zoekterm, setZoekterm] = useState("");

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

        {status === "loading" && <p role="status">Projecten laden…</p>}
        {status === "error" && (
          <p role="alert">De projecten konden niet worden geladen. {error}</p>
        )}
        {status === "empty" && <p>Er zijn nog geen projecten.</p>}
        {status === "success" && gefilterd.length === 0 && (
          <p role="status">Geen projecten gevonden voor "{zoekterm}".</p>
        )}
      </section>

      {status === "success" && (
        <section className="list-container" aria-label="Projectenlijst">
          {gefilterd.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </section>
      )}
    </>
  );
}
