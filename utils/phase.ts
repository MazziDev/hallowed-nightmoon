import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

type PhaseName =
  | "New Moon"
  | "Waxing Crescent"
  | "First Quarter"
  | "Waxing Gibbous"
  | "Full Moon"
  | "Waning Gibbous"
  | "Last Quarter"
  | "Waning Crescent";

export interface MoonPhaseResult {
  phase: PhaseName;
  illumination: number;
  age: number;
  emoji: string;
}

const PHASES: Array<{ limit: number; name: PhaseName; emoji: string }> = [
  { limit: 1.84566, name: "New Moon", emoji: "🌑" },
  { limit: 5.53699, name: "Waxing Crescent", emoji: "🌒" },
  { limit: 9.22831, name: "First Quarter", emoji: "🌓" },
  { limit: 12.91963, name: "Waxing Gibbous", emoji: "🌔" },
  { limit: 16.61096, name: "Full Moon", emoji: "🌕" },
  { limit: 20.30228, name: "Waning Gibbous", emoji: "🌖" },
  { limit: 23.99361, name: "Last Quarter", emoji: "🌗" },
  { limit: 27.68493, name: "Waning Crescent", emoji: "🌘" },
];

dayjs.extend(utc);

export function getMoonPhase(input: string | Date): MoonPhaseResult {
  const date = dayjs(input).utc(true);
  const year = date.year();
  const month = date.month() + 1;
  const day = date.date();

  // Simple Conway algorithm for moon phase approximation.
  const e = month <= 2 ? year - 1 : year;
  const m = month <= 2 ? month + 12 : month;

  const jd =
    Math.floor(365.25 * (e + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day -
    1524.5;

  const daysSinceNewMoon = jd - 2451549.5;
  const synodicMonth = 29.53058867;
  const normalizedAge = daysSinceNewMoon % synodicMonth;
  const age = normalizedAge < 0 ? normalizedAge + synodicMonth : normalizedAge;
  const illumination = Math.round((1 - Math.cos((age / synodicMonth) * Math.PI * 2)) * 50) / 100;

  const phase =
    PHASES.find((entry) => age <= entry.limit)?.name ?? PHASES[0].name;
  const emoji = PHASES.find((entry) => entry.name === phase)?.emoji ?? "🌑";

  return {
    phase,
    illumination,
    age,
    emoji,
  };
}
