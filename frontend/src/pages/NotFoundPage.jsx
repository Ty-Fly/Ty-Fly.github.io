import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <section className="content-card">
      <h1>Pagina niet gevonden</h1>
      <p>De pagina die je zoekt bestaat niet (meer).</p>
      <Link to="/">Terug naar home</Link>
    </section>
  );
}