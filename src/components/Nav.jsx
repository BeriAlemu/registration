import { useEffect, useState } from 'react';
import { useActiveSection, useScrolledPast } from '../hooks';
import Lockup from './Lockup';

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'teams', label: 'Teams' },
  { id: 'preference', label: 'Preference' },
];
const SECTION_IDS = ['about', 'teams', 'preference'];

export default function Nav() {
  const scrolled = useScrolledPast(40);
  const active = useActiveSection(SECTION_IDS);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const close = () => setOpen(false);

  return (
    <header className={`nav${scrolled || open ? ' is-solid' : ''}`}>
      <div className="nav__inner">
        <Lockup light={!scrolled && !open} href="#top" label="5 Kilo Fellowship, back to top" />
        <nav aria-label="Main">
          <ul className="nav__links">
            {LINKS.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`} className={active === l.id ? 'is-active' : undefined}>
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <a className="btn btn--small btn--red" href="#preference">
                Join the Club
              </a>
            </li>
          </ul>
        </nav>
        <button
          className="nav__toggle"
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="sr-only">Menu</span>
          <span className="nav__burger" aria-hidden="true" />
        </button>
      </div>
      <div className="nav__mobile" id="mobile-menu" hidden={!open}>
        {LINKS.map((l) => (
          <a key={l.id} href={`#${l.id}`} onClick={close}>
            {l.label}
          </a>
        ))}
        <a className="btn btn--red" href="#preference" onClick={close}>
          Join the Club
        </a>
      </div>
    </header>
  );
}
