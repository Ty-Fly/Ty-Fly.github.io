import { Link } from "react-router";

export default function Footer() {
  return (
    <footer id="myFooter">
      <p>© 2026 Cheryl van Gils. All rights reserved. versie 3</p>
      <ul id="footer-links">
        <li><Link to="/about">About me</Link></li>
        <li><Link to="/blogs">Blog</Link></li>
        <li><Link to="/projects">Projecten</Link></li>
      </ul>
    </footer>
  );
}
