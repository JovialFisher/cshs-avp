import { FacebookIcon, InstagramIcon, XIcon, YouTubeIcon } from './Icons.jsx';
import { formatDateTime } from '../lib/format.js';

const LOGO_URL = new URL('../../cshsavp_logo.svg', import.meta.url).href;

const SOCIAL_LINKS = [
  {
    href: 'https://www.youtube.com/channel/UC9pfHZog-NiELpBPsYiYX5g',
    label: 'Open CSHS AVP on YouTube',
    Icon: YouTubeIcon
  },
  { href: 'https://www.instagram.com/cshsavp/', label: 'Open CSHS AVP on Instagram', Icon: InstagramIcon },
  { href: 'https://www.facebook.com/cshsavp/', label: 'Open CSHS AVP on Facebook', Icon: FacebookIcon },
  { href: 'https://x.com/cshsavp', label: 'Open CSHS AVP on X', Icon: XIcon }
];

export function SiteFooter({ onHome, onBrowse, onScrollTop, videoCount, updatedAt }) {
  const updated = formatDateTime(updatedAt);

  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <img className="footer-brand-logo" src={LOGO_URL} alt="" aria-hidden="true" />
        <div>
          <p className="footer-copy">College Station High School Audio Video Production</p>
          <p className="colophon">
            {videoCount} {videoCount === 1 ? 'video' : 'videos'}
            {updated ? ` · updated ${updated}` : ''}
            <span className="key-hint"> · press / to search</span>
          </p>
        </div>
      </div>

      <nav className="footer-nav" aria-label="Footer">
        <button className="nav-chip" type="button" onClick={onHome}>
          Home
        </button>
        <button className="nav-chip" type="button" onClick={() => onBrowse()}>
          Browse
        </button>
        <button className="nav-chip" type="button" onClick={onScrollTop}>
          Back to top
        </button>
      </nav>

      <div className="social-links">
        {SOCIAL_LINKS.map(({ href, label, Icon }) => (
          <a key={href} className="social-link" href={href} target="_blank" rel="noreferrer" aria-label={label}>
            <Icon />
          </a>
        ))}
      </div>
    </footer>
  );
}
