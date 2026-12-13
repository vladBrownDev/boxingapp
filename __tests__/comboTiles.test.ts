import { fitTiles } from '../src/components/ComboTiles';

// Mirrors the constants in ComboTiles: tile = art + 2×8 padding; label row = 6 gap + 34.
const tileWidth = (art: number) => art + 16;
const tileHeight = (art: number) => art + 16 + 6 + 34;
const GAP = 8;

describe('fitTiles', () => {
  const screens = [
    { width: 296, height: 220 }, // small phone, little room left
    { width: 366, height: 330 }, // typical phone
    { width: 400, height: 520 }, // tall phone
  ];

  it.each(screens)('fits 1–10 steps inside $width×$height', ({ width, height }) => {
    for (let count = 1; count <= 10; count++) {
      const { cols, art } = fitTiles(count, width, height);
      const rows = Math.ceil(count / cols);
      expect(cols * tileWidth(art) + (cols - 1) * GAP).toBeLessThanOrEqual(width);
      expect(rows * tileHeight(art) + (rows - 1) * GAP).toBeLessThanOrEqual(height);
    }
  });

  it('keeps short combos on one row with large tiles', () => {
    expect(fitTiles(2, 366, 330)).toEqual({ cols: 2, art: 140 });
    expect(fitTiles(3, 366, 330).cols).toBe(3);
  });

  it('uses more columns as combos get longer', () => {
    expect(fitTiles(5, 366, 330).cols).toBeGreaterThanOrEqual(3);
    expect(fitTiles(10, 366, 330).cols).toBeGreaterThanOrEqual(4);
  });
});

it('balances rows instead of leaving one tile alone', () => {
  for (const [w, h] of [[366, 330], [366, 420], [400, 520]]) {
    const { cols } = fitTiles(4, w, h);
    expect([2, 4]).toContain(cols);
  }
});
