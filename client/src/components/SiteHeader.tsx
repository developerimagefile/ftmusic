import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <div className="brand-left">
          <NavLink to="/chords" className="brand-logo-link" aria-label="Flame Tree Music Home">
            <img
              src="/images/FlameTreeMusicWebLogo.png"
              alt="Flame Tree Music"
              className="brand-badge"
            />
          </NavLink>
          <span className="brand-wordmark">FLAME TREE MUSIC</span>
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Primary navigation">
          <span className="nav-subtitle">See and Hear</span>
          <div className="nav-links">
            <NavLink
              to="/chords"
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Chords
            </NavLink>
            <NavLink
              to="/scales"
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Scales
            </NavLink>
            <NavLink
              to="/examples"
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Examples
            </NavLink>
          </div>
        </nav>

        <div className="brand-right">
          <div className="also-see">
            <span className="also-see-label">Also see</span>
            <a
              href="https://www.flametreemusic.com/"
              target="_blank"
              rel="noreferrer"
              className="also-see-link"
            >
              Flame Tree Music Portal
            </a>
            <a
              href="https://www.flametreepublishing.com/music-book-list.html"
              target="_blank"
              rel="noreferrer"
              className="also-see-link"
            >
              Flame Tree Publishing
            </a>
          </div>
          <a
            href="https://www.flametreepublishing.com/music-book-list.html"
            target="_blank"
            rel="noreferrer"
            aria-label="Flame Tree Publishing"
          >
            <img
              src="/images/flameTree_logo.png"
              alt="Flame Tree Publishing"
              className="publishing-logo"
            />
          </a>
        </div>
      </div>
    </header>
  );
}
