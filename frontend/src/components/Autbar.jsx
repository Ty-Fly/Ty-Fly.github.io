import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext.jsx";

export default function AuthBar() {
  const { user, authStatus, logout } = useAuth();
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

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
        Aanmeldstatus controleren…
      </div>
    );
  }

  return (
    <div className="auth-bar">
      {message && <span role="status">{message}</span>}
      {user ? (
        <>
          <span>
            Ingelogd als {user.email}
          </span>
          <button type="button" onClick={handleLogout}>
            Uitloggen
          </button>
        </>
      ) : (
        <>
          <Link to="/login" onClick={() => setMessage("")}>
            Inloggen
          </Link>
          <Link to="/register" onClick={() => setMessage("")}>
            Registreren
          </Link>
        </>
      )}
    </div>
  );
}
