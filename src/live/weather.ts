/** The parts of Open-Meteo's forecast the site shows. Times are local to the place, as `YYYY-MM-DDTHH:MM`. */
export type Forecast = {
    current: {
        temperature_2m: number;
        weather_code: number;
        apparent_temperature: number;
        wind_speed_10m: number;
    };
    /** Today, one value an hour. */
    hourly: { temperature_2m: number[] };
    /** Today, as lists of one. */
    daily: { sunrise: string[]; sunset: string[]; daylight_duration: number[] };
};

/** What `/api/weather` answers. */
export type Weather = Forecast & { city: string };
