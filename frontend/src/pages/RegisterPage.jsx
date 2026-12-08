import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { register } from "../api/auth.js";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setErrors([]);
    try {
      await register({ email, password });
      navigate("/login", { state: { message: "Account aangemaakt met de rol Gast. Log nu in." } });
    } catch (error) {
      const details = Object.values(error.errors ?? {}).flat();
      setErrors(details.length > 0 ? details : [error.message]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="content-card form-page" aria-labelledby="register-title">
      <h1 id="register-title">Registreren</h1>
      <p>Een nieuw account krijgt de rol Gast. Die rol bepaalt de API, niet jij.</p>

      <form onSubmit={submit} className="form">
        <div className="form-group">
          <label htmlFor="register-email">E-mailadres</label>
          <input id="register-email" type="email" autoComplete="email" required
            value={email} onChange={e => setEmail(e.target.value)} disabled={busy} />
        </div>
        <div className="form-group">
          <label htmlFor="register-password">Wachtwoord</label>
          <input id="register-password" type="password" autoComplete="new-password"
            minLength="6" required aria-describedby="password-hint"
            value={password} onChange={e => setPassword(e.target.value)} disabled={busy} />
          <small id="password-hint">
            Minimaal 6 tekens, met een hoofdletter, een kleine letter, een cijfer en een leesteken.
          </small>
        </div>
        {errors.length > 0 && (
          <ul role="alert" className="form-fout">
            {errors.map(message => <li key={message}>{message}</li>)}
          </ul>
        )}
        <button type="submit" disabled={busy}>{busy ? "Bezig…" : "Account maken"}</button>
      </form>

      <p>Al een account? <Link to="/login">Inloggen</Link></p>
    </section>
  );
}