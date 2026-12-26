/** Logo | 5 KILO FELLOWSHIP / FRESH BATCH, as on the posters. */
export default function Lockup({ href = '#top', light = false, label }) {
  return (
    <a className={`lockup${light ? ' lockup--light' : ''}`} href={href} aria-label={label}>
      <img src={light ? '/assets/logo-light.png' : '/assets/logo-dark.png'} alt="" width="33" height="40" />
      <span className="lockup__rule" aria-hidden="true" />
      <span className="lockup__text">
        <strong>5 KILO FELLOWSHIP</strong>
        <small>FRESH BATCH</small>
      </span>
    </a>
  );
}
