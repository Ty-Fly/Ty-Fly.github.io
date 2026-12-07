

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
  loadProjects(controller.signal).catch(error => {
    if (error.name !== "AbortError") { setError(error.message); setStatus("error"); }
  });
  return () => controller.abort();
}, []);

{status === "loading" && <p role="status">Projecten laden…</p>}
{status === "error"   && <p>De projectenlijst is nu niet beschikbaar.</p>}
{status === "empty"   && <p>Er zijn nog geen projecten.</p>}
{status === "success" && projects.map(p => <ProjectCard key={p.id} project={p} />)}