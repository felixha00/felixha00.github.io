// Where the sun and moon are, from low-precision formulas that are good enough to read on a card.

const SYNODIC_DAYS = 29.53058867;
const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

export type MoonData = {
  fraction: number;
  illumination: number;
  phaseName: string;
};

export type Solstice = {
  date: Date;
  name: string;
};

// Low-precision Meeus solstice formula (valid 1000–3000 CE, accurate to within a day).
function solsticeJDE(year: number, solstice: "june" | "december"): number {
  const Y = (year - 2000) / 1000;
  if (solstice === "june") {
    return 2451716.56767 + 365241.62603 * Y + 0.00325 * Y ** 2 + 0.00888 * Y ** 3 - 0.0003 * Y ** 4;
  }
  return 2451900.05952 + 365242.74049 * Y - 0.06223 * Y ** 2 - 0.00823 * Y ** 3 + 0.00032 * Y ** 4;
}

function jdeToDate(jde: number): Date {
  return new Date((jde - 2440587.5) * 86400000);
}

export function nextSolstice(now: Date, isNorthernHemisphere: boolean): Solstice {
  const year = now.getUTCFullYear();
  const candidates: { date: Date; month: "june" | "december" }[] = [
    { date: jdeToDate(solsticeJDE(year, "june")), month: "june" },
    { date: jdeToDate(solsticeJDE(year, "december")), month: "december" },
    { date: jdeToDate(solsticeJDE(year + 1, "june")), month: "june" },
  ];
  const next = candidates.find((c) => c.date.getTime() > now.getTime()) ?? candidates[candidates.length - 1]!;
  const isSummer = isNorthernHemisphere ? next.month === "june" : next.month === "december";
  return { date: next.date, name: isSummer ? "Summer Solstice" : "Winter Solstice" };
}

export function getMoonPhase(date: Date): MoonData {
  const JD = date.getTime() / 86400000 + 2440587.5;
  const KNOWN_NEW_MOON_JD = 2451550.1;
  let raw = (JD - KNOWN_NEW_MOON_JD) % SYNODIC_DAYS;
  if (raw < 0) raw += SYNODIC_DAYS;
  const fraction = raw / SYNODIC_DAYS;
  const illumination = Math.round(((1 - Math.cos(fraction * 2 * Math.PI)) / 2) * 100);

  let phaseName: string;
  if (fraction < 0.025 || fraction >= 0.975) phaseName = "New Moon";
  else if (fraction < 0.225) phaseName = "Waxing Crescent";
  else if (fraction < 0.275) phaseName = "First Quarter";
  else if (fraction < 0.475) phaseName = "Waxing Gibbous";
  else if (fraction < 0.525) phaseName = "Full Moon";
  else if (fraction < 0.725) phaseName = "Waning Gibbous";
  else if (fraction < 0.775) phaseName = "Last Quarter";
  else phaseName = "Waning Crescent";

  return { fraction, illumination, phaseName };
}

export function daysUntilPhase(fraction: number, targetFraction: number): number {
  const delta = (((targetFraction - fraction) % 1) + 1) % 1;
  return Math.round(delta * SYNODIC_DAYS);
}

export function calcSolarElevation(lat: number, lng: number, date: Date): number {
  const JD = date.getTime() / 86400000 + 2440587.5;
  const n = JD - 2451545.0;
  const L = (280.46 + 0.9856474 * n) % 360;
  const g = (357.528 + 0.9856003 * n) % 360;
  const lambda = L + 1.915 * Math.sin(g * RAD) + 0.02 * Math.sin(2 * g * RAD);
  const epsilon = 23.439 - 0.0000004 * n;
  const alpha = Math.atan2(
    Math.cos(epsilon * RAD) * Math.sin(lambda * RAD),
    Math.cos(lambda * RAD)
  );
  const delta = Math.asin(Math.sin(epsilon * RAD) * Math.sin(lambda * RAD));
  const UT = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  const GMST = (6.697375 + 0.0657098242 * n + UT) % 24;
  const LST = GMST + lng / 15;
  const H = (LST * 15 - alpha * DEG) % 360;
  return (
    Math.round(
      Math.asin(
        Math.sin(lat * RAD) * Math.sin(delta) +
        Math.cos(lat * RAD) * Math.cos(delta) * Math.cos(H * RAD)
      ) *
      DEG *
      10
    ) / 10
  );
}
