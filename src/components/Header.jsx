import { SearchBar } from './SearchBar.jsx';

const LOGO_URL = new URL('../../cshsavp_logo.svg', import.meta.url).href;

export function Header({ view, videos, years, onHome, onBrowse }) {
  return (
    <header className="topbar">
      <button className="brand brand-button" type="button" onClick={onHome} title="CSHS AVP home">
        <img className="brand-logo" src={LOGO_URL} alt="CSHS AVP logo" />
        <div>
          <p className="eyebrow">College Station High School</p>
          <h1>Audio Video Production</h1>
        </div>
      </button>

      <SearchBar videos={videos} years={years} onBrowse={onBrowse} />

      <nav className="top-nav" aria-label="Primary">
        <button className={`nav-chip ${view === 'home' ? 'active' : ''}`} type="button" onClick={onHome}>
          Home
        </button>
        <button className={`nav-chip ${view === 'browse' ? 'active' : ''}`} type="button" onClick={() => onBrowse()}>
          Browse
        </button>
      </nav>
    </header>
  );
}
