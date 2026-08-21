import { NavLink } from 'react-router-dom';
import { FaGithub, FaStar } from 'react-icons/fa';
import Tooltip from '../tooltip/Tooltip';
import { useContent } from '../../contexts/ContentContext';
import './Navbar.css';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/projects', label: 'Projects' },
  { to: '/blogs', label: 'Blog' },
  { to: '/resume', label: 'Resume' },
  { to: '/uses', label: 'Uses' },
];

function Navbar() {
  const { profile } = useContent().content;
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
        <Tooltip text={profile.starTooltip} position="bottom">
          <a className="navbar-star" href={profile.githubUrl} target="_blank" rel="noreferrer">
            <FaGithub aria-hidden="true" />{' '}
            <FaStar className="navbar-star-icon" aria-hidden="true" /> Open-source
          </a>
        </Tooltip>
      </div>
    </header>
  );
}

export default Navbar;
