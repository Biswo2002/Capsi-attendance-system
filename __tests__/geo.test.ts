import {
  formatDistance,
  haversineDistanceMeters,
  isWithinRadius,
} from '$/utils/geo';

describe('geo utils', () => {
  const office = { latitude: 22.5726, longitude: 88.3639 };

  it('returns ~0 for the same point', () => {
    expect(haversineDistanceMeters(office, office)).toBeLessThan(1);
  });

  it('treats a nearby point as inside 100 m', () => {
    const nearby = { latitude: 22.5727, longitude: 88.364 };
    expect(isWithinRadius(nearby, office, 100)).toBe(true);
  });

  it('treats a far point as outside 100 m', () => {
    const far = { latitude: 22.6, longitude: 88.4 };
    expect(isWithinRadius(far, office, 100)).toBe(false);
  });

  it('formats meters and kilometers', () => {
    expect(formatDistance(42)).toBe('42 m');
    expect(formatDistance(1500)).toBe('1.5 km');
  });
});
