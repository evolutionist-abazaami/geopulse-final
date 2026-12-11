export interface SharedLocation {
  lat: number;
  lng: number;
  accuracyMeters: number;
  capturedAt: string;
}

export function isSharedLocation(value: unknown): value is SharedLocation {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;

  const candidate = value as Record<string, unknown>;
  const { lat, lng, accuracyMeters, capturedAt } = candidate;

  return typeof lat === "number" && Number.isFinite(lat) && lat >= -90 && lat <= 90
    && typeof lng === "number" && Number.isFinite(lng) && lng >= -180 && lng <= 180
    && typeof accuracyMeters === "number" && Number.isFinite(accuracyMeters)
    && accuracyMeters >= 0 && accuracyMeters <= 100_000
    && typeof capturedAt === "string" && capturedAt.length <= 40
    && Number.isFinite(Date.parse(capturedAt));
}

export function formatSharedLocation(location: SharedLocation): string {
  return `\n\nThe user explicitly enabled live location sharing. Their latest browser location fix is approximately ${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}, with reported accuracy of about ${Math.round(location.accuracyMeters)} meters, captured at ${location.capturedAt}. Use it when relevant to their question. This is an approximate point, not a verified street address; state uncertainty and do not claim exact address-level location.`;
}
