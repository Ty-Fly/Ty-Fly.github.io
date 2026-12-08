import { Link } from "react-router";

export default function ProjectCard({ project }) {
  return (
    <article className="project-card">
      <img src="/img/PLACEHOLDER-IMAGE-1.png" alt="" />
      <div>
        <h2>{project.titel}</h2>
        <p>{project.beschrijving}</p>
        <ul className="project-tags">
          <li>Categorie:</li>
          <li>{project.categorie.toUpperCase()}</li>
          <li>· {project.datum}</li>
        </ul>
        <Link to={`/projects/${project.id}`}>
          Bekijk project
          <span className="visually-hidden"> {project.titel}</span>
        </Link>
      </div>
    </article>
  );
}
