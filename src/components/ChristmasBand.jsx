import { useReveal } from '../hooks';

/** Red Christmas band: snow-capped lettering over pines, then the Christmas verse. */
export default function ChristmasBand() {
  const ref = useReveal();
  return (
    <section className="xmas" aria-labelledby="xmas-title">
      <div className="snowcap" aria-hidden="true" />
      <div className="container xmas__inner reveal" ref={ref}>
        <h2 id="xmas-title" className="xmas__title">
          <img src="/assets/merry-christmas.webp" alt="Merry Christmas" width="1600" height="1010" loading="lazy" />
        </h2>
        <blockquote className="xmas__verse">
          “For unto us a child is born, unto us a son is given… and his name shall be called Wonderful, Counsellor,
          The mighty God, The everlasting Father, The Prince of Peace.”
          <cite>Isaiah 9:6</cite>
        </blockquote>
      </div>
    </section>
  );
}
