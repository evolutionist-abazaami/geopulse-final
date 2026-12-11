import { describe, expect, it } from "vitest";
import { buildWeatherTrendData, type WeatherTrendObservation } from "./earlyWarning";

describe("buildWeatherTrendData", () => {
  it("uses only the selected region and returns its newest points chronologically", () => {
    const observations: WeatherTrendObservation[] = Array.from({ length: 35 }, (_, index) => ({
      region_name: "Accra",
      observation_date: new Date(Date.UTC(2026, 11, 1, index)).toISOString(),
      temperature_c: index,
      rainfall_mm: null,
      soil_moisture: null,
      wind_speed_kmh: null,
    }));
    observations.push({
      region_name: "Lagos",
      observation_date: new Date(Date.UTC(2026, 11, 1, 36)).toISOString(),
      temperature_c: 99,
      rainfall_mm: null,
      soil_moisture: null,
      wind_speed_kmh: null,
    });

    const result = buildWeatherTrendData(observations, "temperature_c", "Accra");

    expect(result).toHaveLength(30);
    expect(result.map((point) => point.value)).toEqual(
      Array.from({ length: 30 }, (_, index) => index + 5),
    );
  });
});
