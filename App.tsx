import { useCallback, useEffect, useReducer, useState } from 'react';
import type { GameId, MatchConfig, Settings, TeamsData } from './types/game.ts';
import { matchReducer } from './state/matchReducer.ts';
import { DEFAULT_CONFIG, DEFAULT_SETTINGS, DEFAULT_TEAMS, KEYS, load, loadMatch, save } from './utils/storage.ts';
import { setSound } from './utils/sound.ts';
import Home from './components/Home.tsx';
import TeamSetup from './components/TeamSetup.tsx';
import MatchSetup from './components/MatchSetup.tsx';
import MatchScreen from './components/MatchScreen.tsx';
import MatchResults from './components/MatchResults.tsx';
import Rules from './components/Rules.tsx';
import SettingsScreen from './components/SettingsScreen.tsx';
import Confirm, { type Ask } from './components/Confirm.tsx';

type Route = 'home' | 'teams' | 'plan' | 'match' | 'rules' | 'games' | 'options';
const ROUTES: Route[] = ['home', 'teams', 'plan', 'match', 'rules', 'games', 'options'];
const readRoute = (): Route => ROUTES.find((r) => `#${r}` === location.hash) ?? 'home';
const go = (r: Route) => { location.hash = r; };

export default function App() {
  const [route, setRoute] = useState<Route>(readRoute);
  const [teams, setTeams] = useState<TeamsData>(() => load(KEYS.teams, DEFAULT_TEAMS));
  const [settings, setSettings] = useState<Settings>(() => load(KEYS.settings, DEFAULT_SETTINGS));
  const [config, setConfig] = useState<MatchConfig>(() => load(KEYS.config, DEFAULT_CONFIG));
  const [match, dispatch] = useReducer(matchReducer, null, loadMatch);
  const [ask, setAsk] = useState<Ask | null>(null);
  const close = useCallback(() => setAsk(null), []);

  useEffect(() => {
    const onHash = () => { setRoute(readRoute()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => save(KEYS.teams, teams), [teams]);
  useEffect(() => save(KEYS.config, config), [config]);
  useEffect(() => {
    save(KEYS.settings, settings);
    setSound(settings.sound);
    document.documentElement.dataset.motion = settings.animations ? 'on' : 'off';
    document.documentElement.dataset.backdrop = settings.backdrop;
  }, [settings]);
  useEffect(() => {
    save(KEYS.match, match);
    if (match) save(KEYS.seen, match.seen);
  }, [match]);
  useEffect(() => {
    // العداد يقف لو خرجت من شاشة الماتش
    if (route !== 'match') dispatch({ type: 'timerPause', now: Date.now() });
  }, [route]);

  const live = match !== null && match.phase !== 'finished';

  const kickoff = (cfg: MatchConfig) => {
    dispatch({ type: 'start', config: cfg, settings, seen: load<string[]>(KEYS.seen, []), now: Date.now() });
    go('match');
  };

  /** يسأل قبل ما يمسح ماتش شغال */
  const replacing = (action: () => void) =>
    live
      ? setAsk({ title: 'فيه ماتش شغال', body: 'لو بدأت ماتش جديد، النتيجة الحالية هتتمسح.', yes: 'ماتش جديد', onYes: () => { dispatch({ type: 'load', state: null }); action(); } })
      : action();

  const playOnly = (id: GameId) => replacing(() => { setConfig({ ...config, games: [id] }); go('teams'); });

  let screen;
  if (route === 'teams') screen = <TeamSetup data={teams} onChange={setTeams} />;
  else if (route === 'plan') screen = <MatchSetup config={config} onChange={setConfig} onKickoff={() => replacing(() => kickoff(config))} />;
  else if (route === 'rules') screen = <Rules />;
  else if (route === 'games') screen = <Rules onPlay={playOnly} />;
  else if (route === 'options') {
    screen = (
      <SettingsScreen settings={settings} onSettings={setSettings} teams={teams} onTeams={setTeams} hasMatch={match !== null}
        onReset={() => setAsk({ title: 'تمسح الماتش المحفوظ؟', body: 'النتيجة والتقدم هيتمسحوا ومش هيرجعوا.', yes: 'امسح', onYes: () => dispatch({ type: 'load', state: null }) })} />
    );
  } else if (route === 'match' && match) {
    screen = match.phase === 'finished'
      ? <MatchResults match={match} teams={teams} settings={settings} dispatch={dispatch}
          onAgain={() => kickoff(match.config)} onHome={() => { dispatch({ type: 'load', state: null }); go('home'); }} />
      : <MatchScreen match={match} teams={teams} settings={settings} dispatch={dispatch} confirm={setAsk} />;
  } else {
    screen = <Home canResume={live} onStart={() => replacing(() => go('teams'))} />;
  }

  return (
    <>
      {screen}
      {ask && <Confirm ask={ask} onClose={close} />}
    </>
  );
}
