import { place } from "@/config/place";
import { fetchUpstream, liveRoute } from "@/live/upstream";
import type { Forecast, Weather } from "@/live/weather";

async function readWeather(): Promise<Weather> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(place.latitude));
  url.searchParams.set("longitude", String(place.longitude));
  url.searchParams.set("current", "temperature_2m,weather_code,apparent_temperature,wind_speed_10m");
  url.searchParams.set("hourly", "temperature_2m");
  url.searchParams.set("daily", "sunrise,sunset,daylight_duration");
  url.searchParams.set("timezone", place.timeZone);
  url.searchParams.set("forecast_days", "1");

  const { current, hourly, daily } = await fetchUpstream<Forecast>("Open-Meteo", url);
  return { current, hourly, daily, city: place.city };
}

export const GET = liveRoute(readWeather, { cacheSeconds: 30 * 60 });
