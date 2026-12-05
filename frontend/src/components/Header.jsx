import { useState } from "react";
import { NavLink } from "react-router";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const sluit = () => setMenuOpen(false);

  return (
    <header>
      <nav
        className={menuOpen ? "topnav responsive" : "topnav"}
        id="myTopnav"
        aria-label="Hoofdmenu"
      >
        <div className="logo">
          <b>Portfolio</b>
        </div>

        <NavLink to="/" end onClick={sluit}>Home</NavLink>
        <NavLink to="/about" onClick={sluit}>About me</NavLink>
        <NavLink to="/blogs" onClick={sluit}>Blog</NavLink>
        <NavLink to="/projects" onClick={sluit}>Projecten</NavLink>

        <button
          type="button"
          className="icon"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Menu sluiten" : "Menu openen"}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <i className="fa fa-bars" aria-hidden="true"></i>
        </button>
      </nav>
    </header>
  );
}
