import { createLiveData } from "./use-live-data";
import type { Weather } from "./weather";

/** Shared, because the time card shows the sun from the same forecast as the weather card. */
export const useWeather = createLiveData<Weather>("/api/weather");
