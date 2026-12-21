import { fetchUpstream, liveRoute } from "@/live/upstream";

const TZ = process.env.NEXT_PUBLIC_MY_TIMEZONE || "America/Toronto";
const LAT = process.env.NEXT_PUBLIC_MY_LAT || "43.6532";
const LNG = process.env.NEXT_PUBLIC_MY_LNG || "-79.3832";
const CITY = process.env.NEXT_PUBLIC_MY_CITY || "Toronto";

const CACHE_SECONDS = 1800;

async function readWeather() {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", LAT);
  url.searchParams.set("longitude", LNG);
  url.searchParams.set(
    "current",
    "temperature_2m,weather_code,apparent_temperature,wind_speed_10m"
  );
  url.searchParams.set("hourly", "temperature_2m");
  url.searchParams.set("timezone", TZ);
  url.searchParams.set("forecast_days", "1");

  const data = await fetchUpstream<object>("open-meteo", url, { next: { revalidate: CACHE_SECONDS } });
  return { ...data, city: CITY, timezone: TZ };
}

export const GET = liveRoute(readWeather, { cacheSeconds: CACHE_SECONDS });
