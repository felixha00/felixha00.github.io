/** Where Felix is, for the live cards and the weather API. */
export const place = {
    city: process.env.NEXT_PUBLIC_MY_CITY || "Toronto",
    timeZone: process.env.NEXT_PUBLIC_MY_TIMEZONE || "America/Toronto",
    latitude: Number(process.env.NEXT_PUBLIC_MY_LAT || 43.6532),
    longitude: Number(process.env.NEXT_PUBLIC_MY_LNG || -79.3832),
};
