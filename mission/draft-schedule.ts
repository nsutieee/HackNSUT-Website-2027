// Organizer planning only. Intentionally excluded from the public app dependency graph.
const aurora = [
  ['09:00', 'Participant check-in'], ['10:00', 'Opening ceremony'],
  ['11:00', 'Mission briefing'], ['12:00', 'Hacking begins'],
  ['14:00', 'Lunch'], ['17:00', 'Mentor checkpoint'],
  ['20:00', 'Dinner'], ['23:00', 'Overnight development'],
] as const;
const zenith = [
  ['00:00', 'Midnight development'], ['03:00', 'Optional mentor checkpoint'],
  ['07:00', 'Breakfast'], ['09:00', 'Final development and testing'],
  ['11:00', 'Submission preparation'], ['12:00', 'Hacking ends'],
  ['13:00', 'Project demonstrations and judging'], ['16:00', 'Results and closing ceremony'],
] as const;
export const draftSchedule = { status: 'draft', timeZone: 'Asia/Kolkata', 4: aurora, 5: zenith } as const;
