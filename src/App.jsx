import { useCallback, useState } from 'react';
import Nav from './components/Nav';
import Hero from './components/Hero';
import About from './components/About';
import Teams from './components/Teams';
import Register from './components/Register';
import ChristmasBand from './components/ChristmasBand';
import Footer from './components/Footer';
import Snowfall from './components/Snowfall';
import { scrollToId } from './hooks';
import { MAX_TEAMS } from './data/teams';

export default function App() {
  const [teams, setTeams] = useState([]); // chosen team ids, at most MAX_TEAMS
  const [focusSignal, setFocusSignal] = useState(0);
  const [flashId, setFlashId] = useState(null);

  const toggleTeam = useCallback((id) => {
    setTeams((cur) => {
      if (cur.includes(id)) return cur.filter((t) => t !== id);
      return cur.length < MAX_TEAMS ? [...cur, id] : cur;
    });
  }, []);

  // "Choose this team" on a card: select it and go to the form.
  const chooseTeam = useCallback((id) => {
    toggleTeam(id);
    setFocusSignal((n) => n + 1);
    scrollToId('preference');
  }, [toggleTeam]);

  const clearTeams = useCallback(() => setTeams([]), []);

  // A team bauble in the hero: show that team's card.
  const showTeam = useCallback((id) => {
    scrollToId(`team-${id}`, 'center');
    setFlashId(null);
    requestAnimationFrame(() => setFlashId(id));
    setTimeout(() => setFlashId((cur) => (cur === id ? null : cur)), 1700);
  }, []);

  return (
    <>
      <a className="skip-link" href="#preference">Skip to the preference form</a>
      <Nav />
      <main id="top">
        <Hero onPickTeam={showTeam} />
        <About />
        <Teams chosen={teams} onChoose={chooseTeam} onRemove={toggleTeam} flashId={flashId} />
        <Register teams={teams} onToggleTeam={toggleTeam} onClearTeams={clearTeams} focusSignal={focusSignal} />
        <ChristmasBand />
      </main>
      <Footer />
      <Snowfall />
    </>
  );
}
