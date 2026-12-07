import { Link } from "react-router";

export default function ProjectCard({ project }) {
  return (
    <article className="content-card">
      <p className="subtitle">
        {project.categorie} · {project.datum}
      </p>
      <h2>{project.titel}</h2>
      <Link to={`/projects/${project.id}`}>Bekijk project</Link>
    </article>
  );
}
