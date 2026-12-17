export const MISSION_HOURS = 24;
export const MISSION_MS = MISSION_HOURS * 60 * 60 * 1000;
export const TIME_ZONE = 'Asia/Kolkata';
type Fact<T> = { readonly status: 'pending' } | { readonly status: 'confirmed'; readonly value: T };
export const pending = { status: 'pending' } as const;
export type MissionWindow = { readonly startsAt: string; readonly endsAt: string };
export type Registration =
  | { readonly status: 'closed' | 'completed' }
  | { readonly status: 'open'; readonly applyUrl: string; readonly rules: string; readonly privacyUrl: string };
type ActivityCategory = 'check-in' | 'briefing' | 'hack-start' | 'build' | 'hack-end' | 'judging' | 'closing';
export interface Activity {
  readonly id: string;
  readonly day: 4 | 5;
  readonly title: string;
  readonly description: string;
  readonly category: ActivityCategory;
  readonly timing: Fact<{ readonly startsAt: string; readonly endsAt?: string }>;
  readonly location?: string;
}
interface Track {
  readonly title: string;
  readonly description: string;
  readonly problemStatements?: readonly string[];
  readonly eligibility?: string;
  readonly partner?: string;
}
interface Edition {
  readonly hackingWindow: Fact<MissionWindow>;
  readonly registration: Registration;
  readonly days: readonly { day: 4 | 5; world: string; title: string; image: string; date: Fact<string> }[];
  readonly activities: readonly Activity[];
  readonly tracks: Fact<readonly Track[]>;
  readonly prizes: Fact<readonly string[]>;
}
export const edition: Edition = {
  hackingWindow: pending,
  registration: { status: 'closed' },
  days: [
    { day: 4, world: 'Aurora', title: 'Mission launch', image: '/mission/aurora.avif', date: pending },
    { day: 5, world: 'Zenith', title: 'Mission completion', image: '/mission/zenith.avif', date: pending },
  ],
  activities: [
    { id: 'check-in', day: 4, title: 'Check-in and briefing', description: 'Opening activities before the hacking window.', category: 'check-in', timing: pending },
    { id: 'launch', day: 4, title: 'Hacking begins', description: 'The 24-hour build window opens.', category: 'hack-start', timing: pending },
    { id: 'overnight', day: 4, title: 'Overnight development', description: 'The build window carries into Day 5.', category: 'build', timing: pending },
    { id: 'final-build', day: 5, title: 'Final development', description: 'Time to test and prepare your project.', category: 'build', timing: pending },
    { id: 'deadline', day: 5, title: 'Hacking ends', description: 'The 24-hour build window closes.', category: 'hack-end', timing: pending },
    { id: 'closing', day: 5, title: 'Judging and closing', description: 'Formats and times will be announced.', category: 'judging', timing: pending },
  ],
  tracks: pending,
  prizes: pending,
};

const offsetTime = /T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;
export function missionBounds(window: MissionWindow) {
  if (!offsetTime.test(window.startsAt) || !offsetTime.test(window.endsAt)) return null;
  const start = Date.parse(window.startsAt);
  const end = Date.parse(window.endsAt);
  return Number.isFinite(start) && end - start === MISSION_MS ? { start, end } : null;
}
export function missionState(window: MissionWindow | undefined, now: number) {
  const bounds = window && missionBounds(window);
  if (!bounds || !Number.isFinite(now)) return { status: 'announcement' } as const;
  if (now < bounds.start) return { status: 'countdown', remaining: bounds.start - now } as const;
  if (now < bounds.end) return { status: 'live', remaining: bounds.end - now } as const;
  return { status: 'complete' } as const;
}
export function orderedActivities(day: Activity['day'], activities: readonly Activity[]) {
  return activities.filter(activity => activity.day === day).sort((first, second) => {
    const a = first.timing.status === 'confirmed' ? Date.parse(first.timing.value.startsAt) : Infinity;
    const b = second.timing.status === 'confirmed' ? Date.parse(second.timing.value.startsAt) : Infinity;
    return a === b ? 0 : a - b;
  });
}
export function applicationLink(registration: Registration): string | undefined {
  if (registration.status !== 'open' || !registration.rules.trim()) return;
  try {
    const apply = new URL(registration.applyUrl);
    const privacy = new URL(registration.privacyUrl);
    if ([apply, privacy].every(url => url.protocol === 'https:' && !url.username && !url.password)) return apply.href;
  } catch { /* Incomplete links leave the public application gate closed. */ }
}
export const registrationLink = applicationLink(edition.registration);
export const registrationStatus = registrationLink ? 'Registration open'
  : edition.registration.status === 'completed' ? 'Registration complete' : 'Registration closed';
export const localDate = new Intl.DateTimeFormat('en-IN', { timeZone: TIME_ZONE, dateStyle: 'long' });
export const localTime = new Intl.DateTimeFormat('en-IN', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hour12: true });
