import {
  HAZARD_SEVERITY_RATIO_THRESHOLDS,
  MAX_HAZARD_OBSERVATION_AGE_MS,
  MAX_HAZARD_OBSERVATION_FUTURE_SKEW_MS,
} from "./analysis-constants.ts";

export type HazardSeverity = "low" | "moderate" | "high" | "critical";

export function determineHazardSeverity(value: number, threshold: number): HazardSeverity {
  const ratio = Math.abs(value - threshold) / Math.max(Math.abs(threshold), 1);
  if (ratio > HAZARD_SEVERITY_RATIO_THRESHOLDS.critical) return "critical";
  if (ratio > HAZARD_SEVERITY_RATIO_THRESHOLDS.high) return "high";
  if (ratio > HAZARD_SEVERITY_RATIO_THRESHOLDS.moderate) return "moderate";
  return "low";
}

export function distanceKilometers(
  latitudeA: number,
  longitudeA: number,
  latitudeB: number,
  longitudeB: number,
): number {
  const earthRadiusKm = 6371;
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const latitudeDelta = radians(latitudeB - latitudeA);
  const longitudeDelta = radians(longitudeB - longitudeA);
  const haversine = Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(latitudeA)) * Math.cos(radians(latitudeB)) *
    Math.sin(longitudeDelta / 2) ** 2;
  return 2 * earthRadiusKm * Math.asin(Math.sqrt(haversine));
}

export function getProviderObservationTime(observation: Record<string, unknown>): string | null {
  const rawData = observation.raw_data;
  if (!rawData || typeof rawData !== "object" || Array.isArray(rawData)) return null;
  const current = (rawData as Record<string, unknown>).current;
  if (!current || typeof current !== "object" || Array.isArray(current)) return null;
  const time = (current as Record<string, unknown>).time;
  return typeof time === "string" && time.trim() ? time : null;
}

export function getProviderObservationTimestamp(observation: Record<string, unknown>): number | null {
  const rawData = observation.raw_data;
  if (!rawData || typeof rawData !== "object" || Array.isArray(rawData)) return null;

  const providerTime = getProviderObservationTime(observation);
  if (!providerTime) return null;

  const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(providerTime);
  const parsedTime = Date.parse(hasTimezone ? providerTime : `${providerTime}Z`);
  if (!Number.isFinite(parsedTime)) return null;
  if (hasTimezone) return parsedTime;

  const utcOffsetSeconds = (rawData as Record<string, unknown>).utc_offset_seconds;
  if (
    typeof utcOffsetSeconds !== "number" ||
    !Number.isFinite(utcOffsetSeconds) ||
    Math.abs(utcOffsetSeconds) > 14 * 60 * 60
  ) {
    return null;
  }

  return parsedTime - utcOffsetSeconds * 1000;
}

export function isProviderObservationFresh(
  observation: Record<string, unknown>,
  nowMs = Date.now(),
): boolean {
  const providerTimestamp = getProviderObservationTimestamp(observation);
  if (providerTimestamp === null || !Number.isFinite(nowMs)) return false;

  const ageMs = nowMs - providerTimestamp;
  return ageMs >= -MAX_HAZARD_OBSERVATION_FUTURE_SKEW_MS
    && ageMs <= MAX_HAZARD_OBSERVATION_AGE_MS;
}

export type HazardThresholdTransition = "triggered" | "cleared" | "unchanged";

export function getHazardThresholdTransition(
  wasTriggered: boolean,
  isTriggered: boolean,
): HazardThresholdTransition {
  if (!wasTriggered && isTriggered) return "triggered";
  if (wasTriggered && !isTriggered) return "cleared";
  return "unchanged";
}
