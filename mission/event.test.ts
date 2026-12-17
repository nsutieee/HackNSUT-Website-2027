import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applicationLink, MISSION_MS, edition, missionBounds, missionState, orderedActivities } from './event.js';
import { draftSchedule } from './draft-schedule.js';

const start = '2099-02-01T12:00:00+05:30';
const end = '2099-02-02T12:00:00+05:30';
const window = { startsAt: start, endsAt: end };

test('public schedule and registration are pending and draft remains separate', () => {
  assert.deepEqual(edition.days.map(day => day.world), ['Aurora', 'Zenith']);
  assert.equal(edition.hackingWindow.status, 'pending');
  assert.equal(applicationLink(edition.registration), undefined);
  assert.ok(edition.activities.every(activity => activity.timing.status === 'pending'));
  assert.equal(draftSchedule.status, 'draft');
  assert.equal(draftSchedule[4][3][0], draftSchedule[5][5][0]);
  assert.deepEqual(orderedActivities(4, edition.activities).map(activity => activity.id), ['check-in', 'launch', 'overnight']);
});
test('timer uses absolute 24 hour bounds and transitions exactly on deadline', () => {
  const at = Date.parse(start);
  assert.deepEqual(missionBounds(window), { start: at, end: at + MISSION_MS });
  assert.deepEqual(missionState(undefined, at), { status: 'announcement' });
  assert.deepEqual(missionState(window, at - 1000), { status: 'countdown', remaining: 1000 });
  assert.deepEqual(missionState(window, at), { status: 'live', remaining: MISSION_MS });
  assert.deepEqual(missionState(window, at + MISSION_MS), { status: 'complete' });
  assert.equal(missionBounds({ startsAt: start, endsAt: start }), null);
  assert.equal(missionBounds({ startsAt: start.slice(0, -6), endsAt: end }), null);
});
test('application handoff fails closed for invalid or incomplete configuration', () => {
  const approvedFixture = { status: 'open', applyUrl: 'https://example.test/apply', rules: 'Fixture eligibility', privacyUrl: 'https://example.test/privacy' } as const;
  assert.equal(applicationLink(approvedFixture), approvedFixture.applyUrl);
  assert.equal(applicationLink({ ...approvedFixture, applyUrl: 'javascript:alert(1)' }), undefined);
  assert.equal(applicationLink({ ...approvedFixture, rules: ' ' }), undefined);
  assert.equal(applicationLink({ ...approvedFixture, privacyUrl: 'https://secret@example.test' }), undefined);
});
