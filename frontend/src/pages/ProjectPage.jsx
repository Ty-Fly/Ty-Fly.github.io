import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getProject } from "../api/projects.js";

export default function ProjectPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const c = new AbortController();

    async function load() {
      setStatus("loading");
      try {
        const data = await getProject(projectId, c.signal);
        if (c.signal.aborted) return;
        setProject(data);
        setStatus("success");
      } catch (error) {
        if (c.signal.aborted) return;
        setStatus(error.status === 404 ? "notfound" : "error");
      }
    }

    load();
    return () => c.abort();
  }, [projectId]);

  if (status === "loading") return <p role="status">Project laden…</p>;
  if (status === "error") return <p role="alert">Ophalen mislukt. Probeer het later opnieuw.</p>;
  if (status === "notfound") {
    return (
      <section className="content-card">
        <h1>Project niet gevonden</h1>
        <p>Er bestaat geen project met id {projectId}.</p>
        <Link to="/projects">Terug naar projecten</Link>
      </section>
    );
  }

  return (
    <article className="content-card">
      <p className="subtitle">{project.categorie} · {project.datum}</p>
      <h1>{project.titel}</h1>
      <p>{project.beschrijving}</p>
      {project.githubUrl && (
        <p><a href={project.githubUrl} target="_blank" rel="noreferrer">Bekijk op GitHub</a></p>
      )}
      <Link to="/projects">Terug naar projecten</Link>
    </article>
  );
}