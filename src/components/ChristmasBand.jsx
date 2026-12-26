import { useReveal } from '../hooks';

/** Red Christmas band: snow-capped lettering over pines. */
export default function ChristmasBand() {
  const ref = useReveal();
  return (
    <section className="xmas" aria-labelledby="xmas-title">
      <div className="snowcap" aria-hidden="true" />
      <div className="container xmas__inner reveal" ref={ref}>
        <h2 id="xmas-title" className="xmas__title">
          <img src="/assets/merry-christmas.webp" alt="Merry Christmas" width="1600" height="1010" loading="lazy" />
        </h2>
      </div>
    </section>
  );
}
