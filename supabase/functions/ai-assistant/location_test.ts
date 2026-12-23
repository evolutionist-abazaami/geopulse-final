import { formatSharedLocation, isSharedLocation } from "./location.ts";

Deno.test("accepts valid live coordinates and accuracy", () => {
  const location = {
    lat: 5.6037,
    lng: -0.187,
    accuracyMeters: 12,
    capturedAt: "2026-12-11T18:00:00.000Z",
  };

  if (!isSharedLocation(location)) throw new Error("Expected location to be valid.");
});

Deno.test("rejects out-of-range or malformed location data", () => {
  if (isSharedLocation({ lat: 91, lng: 0, accuracyMeters: 10, capturedAt: "2026-12-11T18:00:00.000Z" })) {
    throw new Error("Expected out-of-range latitude to be rejected.");
  }
  if (isSharedLocation({ lat: 5, lng: 0, accuracyMeters: 10, capturedAt: "not-a-date" })) {
    throw new Error("Expected an invalid timestamp to be rejected.");
  }
});

Deno.test("formats shared coordinates as approximate location context", () => {
  const context = formatSharedLocation({
    lat: 5.6037,
    lng: -0.187,
    accuracyMeters: 12,
    capturedAt: "2026-12-11T18:00:00.000Z",
  });

  if (!context.includes("5.60370, -0.18700")) throw new Error("Coordinates are missing from the context.");
  if (!context.includes("not a verified street address")) {
    throw new Error("Location uncertainty guidance is missing.");
  }
});
