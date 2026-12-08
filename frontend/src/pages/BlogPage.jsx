import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getBlog } from "../api/blogs.js";

export default function BlogPage() {
  const { blogId } = useParams();
  const [blog, setBlog] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const c = new AbortController();

    async function load() {
      setStatus("loading");
      try {
        const data = await getBlog(blogId, c.signal);
        if (c.signal.aborted) return;        
        setBlog(data);
        setStatus("success");
      } catch (error) {
        if (c.signal.aborted) return;         
        setStatus(error.status === 404 ? "notfound" : "error");
      }
    }

    load();
    return () => c.abort();                    
  }, [blogId]);

  if (status === "loading") return <p role="status">Blogpost laden…</p>;
  if (status === "error") return <p role="alert">Ophalen mislukt. Probeer het later opnieuw.</p>;
  if (status === "notfound") {
    return (
      <section className="content-card">
        <h1>Blogpost niet gevonden</h1>
        <p>Er bestaat geen blogpost met id {blogId}.</p>
        <Link to="/blogs">Terug naar blogs</Link>
      </section>
    );
  }

  return (
    <article className="content-card">
      <h1>{blog.titel}</h1>
      <p className="subtitle">
        <time dateTime={blog.publicatiedatum}>{blog.publicatiedatum}</time>
      </p>
      <p style={{ whiteSpace: "pre-line" }}>{blog.inhoud}</p>
      <Link to="/blogs">Terug naar blogs</Link>
    </article>
  );
}