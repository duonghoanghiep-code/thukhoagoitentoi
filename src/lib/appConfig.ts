/**
 * Central, admin-tunable configuration. Rules that may change with university
 * regulations or product decisions live here, never inline in components.
 */
export const appConfig = {
  timezone: 'Asia/Ho_Chi_Minh',
  /** A "study day" starts at this local hour (01:00) and lasts 24h. */
  dayStartHour: 1,
  defaultProgramCredits: 136,
  streak: {
    /** Minimum activity for a day to count. */
    minReviews: 10,
    minActiveMinutes: 5,
    /** Earn one freeze per this many real study days in a row. */
    daysPerFreeze: 7,
    /** Freeze capacity by current streak length (inclusive lower bound). */
    freezeCapacity: [
      { minStreak: 200, capacity: 4 },
      { minStreak: 100, capacity: 3 },
      { minStreak: 30, capacity: 2 },
      { minStreak: 7, capacity: 1 },
      { minStreak: 0, capacity: 0 },
    ],
    milestones: [7, 14, 30, 50, 100, 200, 365],
    atRiskFromHour: 21,
  },
} as const;
