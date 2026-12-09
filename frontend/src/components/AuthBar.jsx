import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext.jsx";

export default function AuthBar() {
  const { user, authStatus, logout } = useAuth();
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  async function handleLogout() {
    try {
      await logout();
      setMessage("Je bent uitgelogd.");
    } catch {
      setMessage("Uitloggen gaf een fout; je sessie is lokaal gewist.");
    }
    navigate("/");
  }

  if (authStatus === "loading") {
    return (
      <div className="auth-bar" role="status">
        <span className="auth-email">Aanmeldstatus controleren…</span>
      </div>
    );
  }

  return (
    <div className="auth-bar" aria-label="Account">
      {message && (
        <span role="status" className="auth-melding">
          {message}
        </span>
      )}

      {user ? (
        <>
          <span className="auth-user">
            <span className="role-badge">{user.roles.join(", ")}</span>
            <span className="auth-email" title={user.email}>
              {user.email}
            </span>
          </span>
          <button type="button" className="auth-link" onClick={handleLogout}>
            Uitloggen
          </button>
        </>
      ) : (
        <>
          <NavLink
            to="/login"
            className="auth-link"
            onClick={() => setMessage("")}
          >
            Inloggen
          </NavLink>
          <NavLink
            to="/register"
            className="auth-link auth-link--primary"
            onClick={() => setMessage("")}
          >
            Registreren
          </NavLink>
        </>
      )}
    </div>
  );
}
