import { Link } from "react-router";

export default function BlogCard({ blog }) {
  return (
    <article className="blog-card">
      <h2>{blog.titel}</h2>
      <p><time dateTime={blog.publicatiedatum}>{blog.publicatiedatum}</time></p>
      <p>{blog.inhoud.length > 150 ? blog.inhoud.slice(0, 150) + "…" : blog.inhoud}</p>
      <Link to={`/blogs/${blog.id}`}>
        Lees verder<span className="visually-hidden"> over {blog.titel}</span>
      </Link>
    </article>
  );
}