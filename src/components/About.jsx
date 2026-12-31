import { useReveal } from '../hooks';

const STEPS = [
  { n: '01', title: 'Explore', text: 'Read what each of the eight teams does.' },
  { n: '02', title: 'Choose', text: 'Pick up to two teams that fit your gifts and heart.' },
  { n: '03', title: 'Send your preference', text: 'Leave your name and phone. A team leader will call you.' },
];

export default function About() {
  const intro = useReveal();
  const steps = useReveal();
  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <div className="container about__grid">
        <div className="about__intro reveal" ref={intro}>
          <h2 id="about-title" className="section-title">
            A family of students who <span className="accent">see, live and witness</span> Jesus together.
          </h2>
          <p className="about__text">
            5 Kilo Fellowship brings Christian students around 5 Kilo, Addis Ababa, together to worship, pray and
            study the Word. Every week we meet as one family, and our teams are where that family comes to life.
            Whatever your gift, there’s a place for it here.
          </p>
        </div>
        <ol className="steps reveal" ref={steps}>
          {STEPS.map((s) => (
            <li key={s.n}>
              <span className="steps__n">{s.n}</span>
              <div>
                <strong>{s.title}</strong>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
