import { describe, it, expect } from 'vitest';
import { calculateOldHeckScore, describeScoring } from './scoring';
import type { Scoring } from './types';

describe('calculateOldHeckScore', () => {
  describe('Regular bids (not blind)', () => {
    it('should calculate correct score for made bid of 0', () => {
      expect(calculateOldHeckScore(0, true, false)).toBe(10);
    });

    it('should calculate correct score for missed bid of 0', () => {
      expect(calculateOldHeckScore(0, false, false)).toBe(-10);
    });

    it('should calculate correct score for made bid of 1', () => {
      expect(calculateOldHeckScore(1, true, false)).toBe(11);
    });

    it('should calculate correct score for missed bid of 1', () => {
      expect(calculateOldHeckScore(1, false, false)).toBe(-11);
    });

    it('should calculate correct score for made bid of 3', () => {
      expect(calculateOldHeckScore(3, true, false)).toBe(19);
    });

    it('should calculate correct score for missed bid of 3', () => {
      expect(calculateOldHeckScore(3, false, false)).toBe(-19);
    });

    it('should calculate correct score for made bid of 5', () => {
      expect(calculateOldHeckScore(5, true, false)).toBe(35);
    });

    it('should calculate correct score for missed bid of 5', () => {
      expect(calculateOldHeckScore(5, false, false)).toBe(-35);
    });
  });

  describe('Blind bids (2x multiplier)', () => {
    it('should calculate correct score for blind made bid of 0', () => {
      expect(calculateOldHeckScore(0, true, true)).toBe(20);
    });

    it('should calculate correct score for blind missed bid of 0', () => {
      expect(calculateOldHeckScore(0, false, true)).toBe(-20);
    });

    it('should calculate correct score for blind made bid of 1', () => {
      expect(calculateOldHeckScore(1, true, true)).toBe(22);
    });

    it('should calculate correct score for blind missed bid of 1', () => {
      expect(calculateOldHeckScore(1, false, true)).toBe(-22);
    });

    it('should calculate correct score for blind made bid of 3', () => {
      expect(calculateOldHeckScore(3, true, true)).toBe(38);
    });

    it('should calculate correct score for blind missed bid of 3', () => {
      expect(calculateOldHeckScore(3, false, true)).toBe(-38);
    });

    it('should calculate correct score for blind made bid of 5', () => {
      expect(calculateOldHeckScore(5, true, true)).toBe(70);
    });

    it('should calculate correct score for blind missed bid of 5', () => {
      expect(calculateOldHeckScore(5, false, true)).toBe(-70);
    });
  });

  describe('Edge cases', () => {
    it('should handle large bid values', () => {
      expect(calculateOldHeckScore(10, true, false)).toBe(110);
      expect(calculateOldHeckScore(10, false, false)).toBe(-110);
    });

    it('should handle blind bid with large values', () => {
      expect(calculateOldHeckScore(10, true, true)).toBe(220);
      expect(calculateOldHeckScore(10, false, true)).toBe(-220);
    });
  });
});

describe('scoring choices', () => {
  const cases: [Scoring['made'], Scoring['missed'], number[]][] = [
    // Bid 3 made, bid 3 missed, bid 0 missed, blind bid 3 missed
    ['squared', 'same', [19, -19, -10, -38]],
    ['squared', 'without-ten', [19, -9, 0, -18]],
    ['squared', 'zero', [19, 0, 0, 0]],
    ['plain', 'same', [13, -13, -10, -26]],
    ['plain', 'without-ten', [13, -3, 0, -6]],
    ['plain', 'zero', [13, 0, 0, 0]],
  ];

  it.each(cases)('should score made "%s" and missed "%s"', (made, missed, expected) => {
    const scoring = { made, missed };
    expect([
      calculateOldHeckScore(3, true, false, scoring),
      calculateOldHeckScore(3, false, false, scoring),
      calculateOldHeckScore(0, false, false, scoring),
      calculateOldHeckScore(3, false, true, scoring),
    ]).toEqual(expected);
  });

  it('should describe what a bid is worth', () => {
    expect(describeScoring(3)).toBe('+19 / −19');
    expect(describeScoring(3, { made: 'plain', missed: 'zero' })).toBe('+13 / 0');
  });
});
