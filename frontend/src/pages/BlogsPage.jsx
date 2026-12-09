import { useEffect, useState } from "react";
import BlogCard from "../components/BlogCard.jsx";
import BlogForm from "../components/BlogForm.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { getBlogs, createBlog, updateBlog, deleteBlog } from "../api/blogs.js";

export default function BlogsPage() {
  const { user, canEdit } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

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
  }, [versie]);

  function openForm(blog) {
    setEditing(blog);
    setMessage("");
    setActionError("");
  }

  async function saveBlog(blog) {
    setBusy(true);
    setMessage("");
    setActionError("");
    try {
      if (editing) {
        await updateBlog(editing.id, blog);
      } else {
        await createBlog(blog);
      }
      setEditing(undefined);
      setVersie((v) => v + 1);
      setMessage(editing ? "Blogpost gewijzigd." : "Blogpost toegevoegd.");
    } catch (error) {
      const apiFouten = Object.values(error.errors ?? {}).flat();
      setActionError(
        apiFouten.length > 0 ? apiFouten.join(" ") : error.message,
      );
    } finally {
      setBusy(false);
    }
  }

  async function removeBlog(blog) {
    if (!window.confirm(`Blogpost "${blog.titel}" verwijderen?`)) return;
    setBusy(true);
    setMessage("");
    setActionError("");
    try {
      await deleteBlog(blog.id);
      setVersie((v) => v + 1);
      setMessage(`Blogpost "${blog.titel}" verwijderd.`);
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="content-card" aria-labelledby="blogs-title">
        <h1 id="blogs-title">Blog</h1>
        <p>
          Korte berichten over mijn voortgang, de technieken die ik gebruik en
          de fouten die ik onderweg maak.
        </p>

        {canEdit && editing === undefined && (
          <button
            type="button"
            className="knop"
            onClick={() => openForm(null)}
            disabled={busy}
          >
            Nieuwe blogpost
          </button>
        )}

        {user && !canEdit && (
          <p className="form-melding">
            Je bent ingelogd als Gast: je kunt alleen de blogs bekijken.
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

        {status === "loading" && <p role="status">Blogposts laden…</p>}
        {status === "error" && (
          <p role="alert">De blogposts konden niet worden geladen. {error}</p>
        )}
        {status === "empty" && <p>Er zijn nog geen blogposts.</p>}
      </section>

      {canEdit && editing !== undefined && (
        <BlogForm
          key={editing?.id ?? "nieuw"}
          blog={editing}
          onSave={saveBlog}
          onCancel={() => setEditing(undefined)}
          busy={busy}
          error={actionError}
        />
      )}

      {status === "success" && (
        <section className="list-container" aria-label="Blogposts">
          {blogs.map((blog) => (
            <div key={blog.id} className="card-wrapper">
              <BlogCard blog={blog} />
              {canEdit && (
                <div className="card-acties">
                  <button
                    type="button"
                    className="knop-secundair"
                    onClick={() => openForm(blog)}
                    disabled={busy}
                  >
                    Wijzigen
                    <span className="visually-hidden"> {blog.titel}</span>
                  </button>
                  <button
                    type="button"
                    className="knop-gevaar"
                    onClick={() => removeBlog(blog)}
                    disabled={busy}
                  >
                    Verwijderen
                    <span className="visually-hidden"> {blog.titel}</span>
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
