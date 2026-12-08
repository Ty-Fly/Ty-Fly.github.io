import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext.jsx";

export default function LoginPage() {
  const location = useLocation();
  const melding = location.state?.message;             
  const [email, setEmail] = useState(location.state?.email ?? "");   
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login({ email, password });
      navigate("/projects");
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="content-card form-page" aria-labelledby="login-title">
      <h1 id="login-title">Inloggen</h1>

      <form onSubmit={submit} className="form">
        <div className="form-group">
          <label htmlFor="login-email">E-mailadres</label>
          <input id="login-email" type="email" autoComplete="email" required
            value={email} onChange={e => setEmail(e.target.value)} disabled={busy} />
        </div>
        <div className="form-group">
          <label htmlFor="login-password">Wachtwoord</label>
          <input id="login-password" type="password" autoComplete="current-password" required
            value={password} onChange={e => setPassword(e.target.value)} disabled={busy} />
        </div>
        <button type="submit" disabled={busy}>{busy ? "Bezig…" : "Inloggen"}</button>
        {error ? (
          <span role="alert" className="form-melding form-melding--fout">{error}</span>
        ) : (
          melding && <span role="status" className="form-melding form-melding--goed">{melding}</span>
        )}
      </form>

      <p>Nog geen account? <Link to="/register">Registreren</Link></p>
    </section>
  );
}