import { MAX_TEAMS, TEAMS } from '../data/teams';
import { useReveal } from '../hooks';
import TeamIcon from './TeamIcon';

export default function Teams({ chosen, onChoose, onRemove, flashId }) {
  const head = useReveal();
  return (
    <section className="teams" id="teams" aria-labelledby="teams-title">
      <div className="snowcap" aria-hidden="true" />
      <div className="container">
        <header className="section-head reveal" ref={head}>
          <h2 id="teams-title" className="section-title">
            Choose where you’ll serve
          </h2>
        </header>
        <div className="teams__grid">
          {TEAMS.map((team, i) => (
            <TeamCard
              key={team.id}
              team={team}
              index={i}
              selected={chosen.includes(team.id)}
              full={chosen.length >= MAX_TEAMS}
              onChoose={onChoose}
              onRemove={onRemove}
              flash={flashId === team.id}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function TeamCard({ team, index, selected, full, onChoose, onRemove, flash }) {
  const ref = useReveal();
  const [intro, ...more] = team.description;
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
      {team.tag && <p className="team__tag">{team.tag}</p>}
      <p className="team__desc">{intro}</p>
      <details className="team__more">
        <summary>Read more<span className="sr-only"> about the {team.name}</span></summary>
        {more.map((p) => (
          <p className="team__desc" key={p}>{p}</p>
        ))}
      </details>
      <dl className="team__facts">
        {team.programs.map((p) => (
          <div key={p.name}>
            <dt>{p.name}</dt>
            <dd>{p.when}</dd>
            {p.where && <dd>{p.where}</dd>}
          </div>
        ))}
        <div>
          <dt>Contacts</dt>
          {team.contacts.map((c) => (
            <dd key={c.phone}>
              {c.name} <a href={`tel:${c.phone}`}>{c.phone}</a>
            </dd>
          ))}
        </div>
      </dl>
      {selected ? (
        <button className="team__join" type="button" onClick={() => onRemove(team.id)}>
          ✓ Chosen (remove)
        </button>
      ) : (
        <button className="team__join" type="button" disabled={full} onClick={() => onChoose(team.id)}>
          {full ? 'Two teams already chosen' : <>Choose this team <span aria-hidden="true">→</span></>}
        </button>
      )}
    </article>
  );
}
