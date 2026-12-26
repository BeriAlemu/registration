import { useMemo } from 'react';

const COLORS = ['#B8301F', '#2B4558', '#E5A85A', '#F4E9D8', '#2F5A41'];

export default function Confetti({ count = 46 }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = Math.random() * Math.PI * 2;
        const dist = 120 + Math.random() * 220;
        return {
          background: COLORS[i % COLORS.length],
          '--tx': `${Math.cos(angle) * dist}px`,
          '--ty': `${Math.sin(angle) * dist + 120}px`,
          '--rot': `${Math.random() * 720 - 360}deg`,
          animationDelay: `${Math.random() * 0.15}s`,
        };
      }),
    [count]
  );
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((style, i) => (
        <i key={i} style={style} />
      ))}
    </div>
  );
}
