'use client';

import { useEffect } from 'react';

function startMotion() {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || location.hash) return;
  try {
    if (sessionStorage.getItem('hacknsut-intro-27')) return;
    sessionStorage.setItem('hacknsut-intro-27', 'seen');
  } catch {
    return;
  }
  const finish = () => {
    document.documentElement.classList.remove('orbital-intro');
    document.removeEventListener('keydown', finish);
    document.removeEventListener('pointerdown', finish);
    window.removeEventListener('pagehide', finish);
    preference.removeEventListener('change', finish);
  };
  document.documentElement.classList.add('orbital-intro');
  document.addEventListener('keydown', finish, { once: true });
  document.addEventListener('pointerdown', finish, { once: true });
  window.addEventListener('pagehide', finish, { once: true });
  preference.addEventListener('change', finish, { once: true });
  const timer = window.setTimeout(finish, 1100);
  return () => {
    window.clearTimeout(timer);
    finish();
  };
}

export function Intro() {
  useEffect(startMotion, []);
  return <div className="intro-cover" aria-hidden="true">
    <svg viewBox="0 0 500 250" className="intro-orbit" fill="none">
      <ellipse cx="250" cy="125" rx="230" ry="83" transform="rotate(-13 250 125)" pathLength="1" />
    </svg>
    <img src="/mission/official-mark.png" width="66" height="66" alt="" />
    <img src="/mission/wordmark.svg" width="877" height="104" alt="" />
    <span>Mission Control</span>
  </div>;
}
