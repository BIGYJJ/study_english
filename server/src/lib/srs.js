// SM-2 spaced repetition algorithm
// Based on the SuperMemo SM-2 algorithm

/**
 * @param {number} quality - User rating 0-3 (0=forgot, 1=hard, 2=good, 3=easy)
 * @param {object} card - Current card state { stage, easeFactor, intervalDays, repetitions }
 * @returns {object} Updated card state
 */
export function sm2(quality, card) {
  let { stage, easeFactor, intervalDays, repetitions } = card;

  if (quality < 2) {
    // Failed — reset
    return {
      stage: 0,
      easeFactor: Math.max(1.3, easeFactor - 0.2),
      intervalDays: 0,
      repetitions: 0,
    };
  }

  // Passed
  const newEaseFactor = Math.max(
    1.3,
    easeFactor + (0.1 - (3 - quality) * (0.08 + (3 - quality) * 0.02))
  );

  let newInterval;
  const reps = repetitions + 1;

  if (reps === 1) {
    newInterval = 1;       // 1st review → 1 day
  } else if (reps === 2) {
    newInterval = 3;       // 2nd review → 3 days
  } else if (reps === 3) {
    newInterval = 6;       // 3rd review → 6 days
  } else {
    newInterval = Math.round(intervalDays * newEaseFactor);
  }

  return {
    stage: Math.min(stage + 1, 6),
    easeFactor: newEaseFactor,
    intervalDays: newInterval,
    repetitions: reps,
  };
}

/**
 * Get next review date string (ISO) from interval in days
 */
export function nextReviewDate(intervalDays) {
  const d = new Date();
  d.setDate(d.getDate() + intervalDays);
  return d.toISOString().slice(0, 19).replace("T", " ");
}
