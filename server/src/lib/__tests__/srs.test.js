import { describe, it, expect, beforeAll } from "vitest";

let sm2, nextReviewDate;

beforeAll(async () => {
  const mod = await import("../srs.js");
  sm2 = mod.sm2;
  nextReviewDate = mod.nextReviewDate;
});

describe("sm2", () => {
  const newCard = {
    stage: 0,
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
  };

  const learningCard = {
    stage: 3,
    easeFactor: 2.5,
    intervalDays: 6,
    repetitions: 3,
  };

  // ── quality 0 (forgot) ──
  it("resets stage to 0 and decreases easeFactor on quality=0 (forgot)", () => {
    const result = sm2(0, learningCard);
    expect(result.stage).toBe(0);
    expect(result.easeFactor).toBe(2.3);
    expect(result.intervalDays).toBe(0);
    expect(result.repetitions).toBe(0);
  });

  // ── quality 1 (hard) ──
  it("resets stage to 0 and decreases easeFactor on quality=1 (hard)", () => {
    const result = sm2(1, learningCard);
    expect(result.stage).toBe(0);
    expect(result.intervalDays).toBe(0);
    expect(result.repetitions).toBe(0);
  });

  // ── quality 2 (good) ──
  it("increments stage and calculates correct interval on quality=2 (good)", () => {
    const result = sm2(2, learningCard);
    expect(result.stage).toBe(4);
    expect(result.intervalDays).toBe(15);
    expect(result.repetitions).toBe(4);
  });

  // ── quality 3 (easy) ──
  it("increments stage and increases easeFactor on quality=3 (easy)", () => {
    const result = sm2(3, learningCard);
    expect(result.stage).toBe(4);
    expect(result.easeFactor).toBeCloseTo(2.6, 1);
    expect(result.intervalDays).toBe(16);
    expect(result.repetitions).toBe(4);
  });

  // ── new card: first review ──
  it("sets interval to 1 day after first successful review (repetitions: 0)", () => {
    const result = sm2(2, newCard);
    expect(result.stage).toBe(1);
    expect(result.intervalDays).toBe(1);
    expect(result.repetitions).toBe(1);
  });

  it("sets interval to 3 days after second successful review (repetitions: 1)", () => {
    const card = { ...newCard, stage: 1, repetitions: 1, intervalDays: 1 };
    const result = sm2(2, card);
    expect(result.intervalDays).toBe(3);
    expect(result.repetitions).toBe(2);
  });

  it("sets interval to 6 days after third successful review (repetitions: 2)", () => {
    const card = { ...newCard, stage: 2, repetitions: 2, intervalDays: 3 };
    const result = sm2(2, card);
    expect(result.intervalDays).toBe(6);
    expect(result.repetitions).toBe(3);
  });

  // ── boundaries ──
  it("caps stage at 6 (mastered)", () => {
    const card = { ...newCard, stage: 6, repetitions: 5, intervalDays: 30, easeFactor: 2.5 };
    const result = sm2(3, card);
    expect(result.stage).toBe(6);
  });

  it("keeps easeFactor at minimum 1.3", () => {
    const card = { ...newCard, easeFactor: 1.3 };
    const result = sm2(0, card);
    expect(result.easeFactor).toBe(1.3);
  });
});

describe("nextReviewDate", () => {
  it("returns today's date for intervalDays=0", () => {
    const result = nextReviewDate(0);
    const today = new Date().toISOString().slice(0, 10);
    expect(result.slice(0, 10)).toBe(today);
  });

  it("returns a future date for intervalDays > 0", () => {
    const result = nextReviewDate(3);
    const future = new Date();
    future.setDate(future.getDate() + 3);
    const expected = future.toISOString().slice(0, 10);
    expect(result.slice(0, 10)).toBe(expected);
  });
});
