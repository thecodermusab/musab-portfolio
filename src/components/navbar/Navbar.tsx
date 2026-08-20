import { NavLink } from 'react-router-dom';
import { FaGithub, FaStar } from 'react-icons/fa';
import './Navbar.css';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/projects', label: 'Projects' },
  { to: '/blogs', label: 'Blog' },
  { to: '/resume', label: 'Resume' },
  { to: '/uses', label: 'Uses' },
];

const REPO_URL = 'https://github.com/thecodermusab/musab-portfolio';

function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-inner container">
        <nav className="navbar-links">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `navbar-link${isActive ? ' navbar-link-active' : ''}`}
              end={link.to === '/'}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <a className="navbar-star" href={REPO_URL} target="_blank" rel="noreferrer">
          <FaGithub /> <FaStar className="navbar-star-icon" /> Open-source
        </a>
      </div>
    </header>
  );
}

export default Navbar;
