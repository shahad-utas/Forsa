// Location helpers. No API key needed: the map is an OpenStreetMap embed.
const EARTH_KM = 6371;
const rad = (d) => (d * Math.PI) / 180;

export const hasCoords = (p) => Number.isFinite(p?.lat) && Number.isFinite(p?.lng);

// straight-line distance in km between two { lat, lng } points (haversine formula)
export function distanceKm(a, b) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.sqrt(h));
}

export function formatKm(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
}

export const directionsUrl = (p) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
export const mapLinkUrl = (p) => `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lng}#map=16/${p.lat}/${p.lng}`;
export function mapEmbedUrl(p) {
  const d = 0.006; // about 600 m around the marker
  const bbox = [p.lng - d, p.lat - d, p.lng + d, p.lat + d].join(",");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${p.lat}%2C${p.lng}`;
}
