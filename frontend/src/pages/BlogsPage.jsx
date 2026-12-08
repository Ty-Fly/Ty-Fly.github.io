import { useEffect, useState } from "react";
import BlogCard from "../components/BlogCard.jsx";
import { getBlogs } from "../api/blogs.js";

export default function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    const c = new AbortController();

    async function load() {
      try {
        const data = await getBlogs(c.signal);
        if (c.signal.aborted) return;
        setBlogs(data);
        setStatus(data.length > 0 ? "success" : "empty");
      } catch (error) {
        if (c.signal.aborted) return;
        setError(error.message);
        setStatus("error");
      }
    }

    load();
    return () => c.abort();
  }, []);

  return (
    <>
      <section className="content-card" aria-labelledby="blogs-title">
        <h1 id="blogs-title">Blog</h1>
        <p>
          Korte berichten over mijn voortgang, de technieken die ik gebruik en
          de fouten die ik onderweg maak.
        </p>

        {status === "loading" && <p role="status">Blogposts laden…</p>}
        {status === "error" && (
          <p role="alert">De blogposts konden niet worden geladen. {error}</p>
        )}
        {status === "empty" && <p>Er zijn nog geen blogposts.</p>}
      </section>

      {status === "success" && (
        <section className="list-container" aria-label="Blogposts">
          {blogs.map((blog) => (
            <BlogCard key={blog.id} blog={blog} />
          ))}
        </section>
      )}
    </>
  );
}
