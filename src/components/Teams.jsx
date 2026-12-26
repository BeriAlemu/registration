import { TEAMS } from '../data/teams';
import { useReveal } from '../hooks';
import TeamIcon from './TeamIcon';

export default function Teams({ onJoin, flashId }) {
  const head = useReveal();
  return (
    <section className="teams" id="teams" aria-labelledby="teams-title">
      <div className="snowcap" aria-hidden="true" />
      <div className="container">
        <header className="section-head reveal" ref={head}>
          <h2 id="teams-title" className="section-title">
            Choose where you’ll serve
          </h2>
          <blockquote className="verse">
            “Just as a body, though one, has many parts, but all its many parts form one body, so it is with Christ.”
            <cite>1 Corinthians 12:12</cite>
          </blockquote>
        </header>
        <div className="teams__grid">
          {TEAMS.map((team, i) => (
            <TeamCard key={team.id} team={team} index={i} onJoin={onJoin} flash={flashId === team.id} />
          ))}
        </div>
      </div>
    </section>
  );
}

function TeamCard({ team, index, onJoin, flash }) {
  const ref = useReveal();
  return (
    <article
      ref={ref}
      className={`team reveal${flash ? ' is-flash' : ''}`}
      id={`team-${team.id}`}
      style={{ '--rd': `${(index % 4) * 0.08}s` }}
      aria-labelledby={`team-${team.id}-name`}
    >
      <div className="team__icon">
        <TeamIcon team={team} size={28} />
      </div>
      <h3 className="team__name" id={`team-${team.id}-name`}>
        {team.name}
      </h3>
      <p className="team__tag">{team.tagline}</p>
      <p className="team__desc">{team.description}</p>
      <p className="team__good">
        <b>Good for</b>
        {team.goodFor}
      </p>
      <button className="team__join" type="button" onClick={() => onJoin(team.id)}>
        Join this team <span aria-hidden="true">→</span>
      </button>
    </article>
  );
}
