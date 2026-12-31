import { TEAMS } from '../data/teams';

/*
  One bauble per team, hung from the inside of the gate. Pressing it shows that team's card.
  `x` is the distance from the centre of the gate and `drop` the thread length, both as a
  fraction of the gate's radius. The CSS works out where the gate's edge is.
*/
const PLACES = [
  { x: -0.77, drop: 0.08, tone: 'navy' },
  { x: -0.55, drop: 0.06, tone: 'gold' },
  { x: -0.33, drop: 0.11, tone: 'red' },
  { x: -0.11, drop: 0.05, tone: 'pine' },
  { x: 0.11, drop: 0.11, tone: 'gold' },
  { x: 0.33, drop: 0.05, tone: 'navy' },
  { x: 0.55, drop: 0.06, tone: 'red' },
  { x: 0.77, drop: 0.08, tone: 'pine' },
];

export default function HangingOrnaments({ onPickTeam }) {
  return (
    <div className="hero__ornaments">
      <OrnamentDefs />
      {TEAMS.map((team, i) => {
        const p = PLACES[i % PLACES.length];
        const style = {
          '--x': p.x,
          '--rim': (1 - Math.sqrt(1 - p.x * p.x)).toFixed(4),
          '--drop': p.drop,
          '--delay': `${(-i * 1.3).toFixed(1)}s`,
          '--dur': `${5 + (i % 3)}s`,
        };
        return (
          <button key={team.id} type="button" className="orn" style={style} onClick={() => onPickTeam(team.id)} aria-label={`See the ${team.name}`}>
            <Bauble tone={p.tone} team={team} />
            <span className="orn__tip" aria-hidden="true">{team.name}</span>
          </button>
        );
      })}
    </div>
  );
}

const TONES = {
  red: ['#f2765a', '#c0301d', '#6b120c'],
  pine: ['#6fa083', '#2f5a41', '#12291d'],
  navy: ['#6d8a99', '#2b4558', '#122230'],
  gold: ['#fff1c4', '#d4a84b', '#80591a'],
};

function OrnamentDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {Object.entries(TONES).map(([name, [hi, mid, lo]]) => (
          <radialGradient key={name} id={`orn-${name}`} cx=".35" cy=".3" r=".75">
            <stop offset="0" stopColor={hi} />
            <stop offset=".45" stopColor={mid} />
            <stop offset="1" stopColor={lo} />
          </radialGradient>
        ))}
        <linearGradient id="orn-cap" x1="0" x2="1">
          <stop offset="0" stopColor="#8a6a25" />
          <stop offset=".45" stopColor="#f3d98b" />
          <stop offset="1" stopColor="#8a6a25" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function Bauble({ tone, team }) {
  return (
    <svg className="orn__art" viewBox="0 0 100 128" aria-hidden="true">
      <circle cx="50" cy="6" r="5" fill="none" stroke="#c9a54a" strokeWidth="2" />
      <rect x="38" y="11" width="24" height="14" rx="2.5" fill="url(#orn-cap)" />
      <circle cx="50" cy="76" r="48" fill={`url(#orn-${tone})`} />
      {/* frosted band */}
      <path d="M4 70 Q50 92 96 70" stroke="rgba(255,255,255,.6)" strokeWidth="2.4" strokeDasharray="0.5 6" strokeLinecap="round" fill="none" />
      <path d="M8 96 Q50 114 92 96" stroke="rgba(255,255,255,.35)" strokeWidth="1.4" strokeDasharray="0.5 5" strokeLinecap="round" fill="none" />
      {/* snow on top */}
      <path d="M22 40 Q50 22 78 40 Q73 46 66 42 Q60 48 52 43 Q44 48 37 43 Q29 47 22 40Z" fill="#fff" opacity=".95" />
      <ellipse cx="32" cy="62" rx="9" ry="16" fill="#fff" opacity=".35" transform="rotate(32 32 62)" />
      {team && (
        <g transform="translate(32 60) scale(1.5)" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity=".92">
          {team.icon}
        </g>
      )}
    </svg>
  );
}
