import HangingOrnaments from './HangingOrnaments';

/**
 * A moon gate looking out on a snowy Christmas evening. The artwork is drawn by scripts/art;
 * text and ornaments are placed in the artwork's own units (--k in styles.css), so they stay
 * inside the gate at every screen size.
 */
// Keep srcSet and sizes the same as the preload links in index.html.
export default function Hero({ onPickTeam }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__stage">
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet="/assets/hero-tall-small.webp 700w, /assets/hero-tall.webp 1000w" sizes="max(100vw, 53vh)" width="1000" height="1900" />
          <img className="hero__art" src="/assets/hero-wide.webp" srcSet="/assets/hero-wide-small.webp 1400w, /assets/hero-wide.webp 2000w" sizes="max(100vw, 160vh)" alt="" width="2000" height="1250" fetchPriority="high" />
        </picture>
        <HangingOrnaments onPickTeam={onPickTeam} />
        <div className="hero__content">
          <p className="hero__greeting">Merry Christmas</p>
          <h1 id="hero-title" className="hero__title">
            Find Your Place.
            <br />
            Make an Impact.
          </h1>
          <p className="hero__lead">This season, come serve, grow and belong with us.</p>
          <div className="hero__actions">
            <a className="btn btn--red" href="#preference">
              Join the Club
            </a>
            <a className="btn btn--ghost" href="#teams">
              See the teams
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
