import { studyDayOf, msUntilDayEnds } from './studyDay';

// Vietnam is UTC+7, so 00:45 local on 20 Dec = 17:45 UTC on 19 Dec.
describe('studyDayOf', () => {
  it('counts 00:45 local as the previous study day', () => {
    expect(studyDayOf(new Date('2026-12-19T17:45:00Z'))).toBe('2026-12-19');
  });
  it('starts a new study day at exactly 01:00 local', () => {
    expect(studyDayOf(new Date('2026-12-19T18:00:00Z'))).toBe('2026-12-20');
  });
  it('keeps late evening on the same day', () => {
    expect(studyDayOf(new Date('2026-12-19T16:59:00Z'))).toBe('2026-12-19');
  });
  it('handles month and year rollover', () => {
    expect(studyDayOf(new Date('2026-12-31T17:30:00Z'))).toBe('2026-12-31');
    expect(studyDayOf(new Date('2026-12-31T18:30:00Z'))).toBe('2027-01-01');
  });
});

describe('msUntilDayEnds', () => {
  it('is 2 hours at 23:00 local', () => {
    expect(msUntilDayEnds(new Date('2026-12-19T16:00:00Z'))).toBe(2 * 3600 * 1000);
  });
  it('is 30 minutes at 00:30 local', () => {
    expect(msUntilDayEnds(new Date('2026-12-19T17:30:00Z'))).toBe(30 * 60 * 1000);
  });
});
