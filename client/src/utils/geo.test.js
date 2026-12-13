import { distanceKm, formatKm, hasCoords, directionsUrl, mapEmbedUrl } from './geo';

const campus = { lat: 24.3491, lng: 56.7047 };
const muscat = { lat: 23.588, lng: 58.3829 };

test('distance between the same point is zero', () => {
  expect(distanceKm(campus, campus)).toBe(0);
});

test('distance campus to Muscat is about 190 km and is the same both ways', () => {
  expect(distanceKm(campus, muscat)).toBeCloseTo(190, -1); // within 5 km
  expect(distanceKm(campus, muscat)).toBeCloseTo(distanceKm(muscat, campus), 6);
});

test('formatKm shows metres under 1 km and rounds longer distances', () => {
  expect(formatKm(0.45)).toBe('450 m');
  expect(formatKm(3.14159)).toBe('3.1 km');
  expect(formatKm(176.4)).toBe('176 km');
});

test('hasCoords needs two real numbers', () => {
  expect(hasCoords(campus)).toBe(true);
  expect(hasCoords({ lat: '24', lng: 56 })).toBe(false);
  expect(hasCoords({ lat: 24 })).toBe(false);
  expect(hasCoords(null)).toBe(false);
});

test('map links contain the event position', () => {
  expect(directionsUrl(campus)).toContain('destination=24.3491,56.7047');
  expect(mapEmbedUrl(campus)).toContain('marker=24.3491%2C56.7047');
});
