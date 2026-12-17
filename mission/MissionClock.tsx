'use client';

import { useEffect, useState } from 'react';
import { MISSION_HOURS, edition, missionState } from './event';

export function MissionClock() {
  const confirmed = edition.hackingWindow.status === 'confirmed' ? edition.hackingWindow.value : undefined;
  const [now, setNow] = useState<number>();
  useEffect(() => {
    if (!confirmed) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [confirmed]);
  const state = missionState(confirmed, now ?? NaN);
  const seconds = state.status === 'countdown' || state.status === 'live'
    ? Math.ceil(state.remaining / 1000)
    : null;
  const label = state.status === 'countdown' ? 'Until hacking begins'
    : state.status === 'live' ? 'Build time remaining'
    : state.status === 'complete' ? 'Build window complete' : 'Hours to build';
  const display = seconds === null ? String(MISSION_HOURS) : [
    Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60,
  ].map(value => String(value).padStart(2, '0')).join(':');
  return <div className="mission-clock" data-state={state.status}>
    <div className="clock-scale" aria-hidden="true" />
    <div className="clock-value"><b>{display}</b><span>{label}</span></div>
  </div>;
}

