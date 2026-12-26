import { useReveal } from '../hooks';
import Lockup from './Lockup';

export default function Footer() {
  const cta = useReveal();
  return (
    <footer className="footer">
      <div className="container footer__cta reveal" ref={cta}>
        <h2 className="footer__title">There’s a place for you here.</h2>
        <a className="btn btn--red" href="#register">
          Join a Team <span aria-hidden="true">→</span>
        </a>
      </div>
      <div className="container footer__grid">
        <div>
          <Lockup light />
          <p className="footer__msg">
            Come as you are. Grow in the Word, pray together and serve with others who are walking the same road.
            Merry Christmas and a blessed New Year from all of us.
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="footer__head">Explore</p>
          <ul>
            <li><a href="#about">About us</a></li>
            <li><a href="#teams">Our teams</a></li>
            <li><a href="#register">Register</a></li>
          </ul>
          {/* Add contact links here once confirmed, e.g. <a href="https://t.me/...">Telegram</a> */}
        </nav>
      </div>
      <div className="container footer__bottom">
        <span>#5KECSF · #Hope_Of_The_Kingdom</span>
        <span>© {new Date().getFullYear()} 5 Kilo Evangelical Christian Students Fellowship</span>
      </div>
    </footer>
  );
}
