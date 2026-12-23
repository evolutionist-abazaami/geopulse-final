export type WeatherTrendMetric =
  | "temperature_c"
  | "rainfall_mm"
  | "soil_moisture"
  | "wind_speed_kmh";

export interface WeatherTrendObservation {
  region_name: string;
  observation_date: string;
  temperature_c: number | null;
  rainfall_mm: number | null;
  soil_moisture: number | null;
  wind_speed_kmh: number | null;
}

export function buildWeatherTrendData(
  observations: WeatherTrendObservation[],
  metric: WeatherTrendMetric,
  regionName: string,
  limit = 30,
) {
  if (!Number.isInteger(limit) || limit <= 0) return [];

  return observations
    .flatMap((observation) => {
      const value = observation[metric];
      const timestamp = Date.parse(observation.observation_date);
      if (
        observation.region_name !== regionName ||
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        !Number.isFinite(timestamp)
      ) {
        return [];
      }

      return [{ observation, timestamp, value }];
    })
    .sort((a, b) => a.timestamp - b.timestamp)
    .slice(-limit)
    .map(({ observation, timestamp, value }) => ({
      date: new Date(timestamp).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      value,
    }));
}
