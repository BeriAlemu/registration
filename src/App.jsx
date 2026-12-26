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

export default function App() {
  const [team, setTeam] = useState('');
  const [focusSignal, setFocusSignal] = useState(0);
  const [flashId, setFlashId] = useState(null);

  // "Join this team" on a card: pre-select it and go to the form.
  const joinTeam = useCallback((id) => {
    setTeam(id);
    setFocusSignal((n) => n + 1);
    scrollToId('register');
  }, []);

  // A team bauble in the hero: show that team's card.
  const showTeam = useCallback((id) => {
    scrollToId(`team-${id}`, 'center');
    setFlashId(null);
    requestAnimationFrame(() => setFlashId(id));
    setTimeout(() => setFlashId((cur) => (cur === id ? null : cur)), 1700);
  }, []);

  return (
    <>
      <a className="skip-link" href="#register">Skip to registration</a>
      <Nav />
      <main id="top">
        <Hero onPickTeam={showTeam} />
        <About />
        <Teams onJoin={joinTeam} flashId={flashId} />
        <Register team={team} onTeamChange={setTeam} focusSignal={focusSignal} />
        <ChristmasBand />
      </main>
      <Footer />
      <Snowfall />
    </>
  );
}
