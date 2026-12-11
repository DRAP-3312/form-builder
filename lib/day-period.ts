export type DayPeriod = "morning" | "afternoon" | "evening";

const REFRESH_INTERVAL_MS = 60_000;

export function subscribeToClock(onChange: () => void) {
  const intervalId = setInterval(onChange, REFRESH_INTERVAL_MS);
  return () => clearInterval(intervalId);
}

export function readDayPeriod(): DayPeriod {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return "morning";
  }
  if (hour >= 12 && hour < 19) {
    return "afternoon";
  }
  return "evening";
}

export function readServerDayPeriod(): null {
  return null;
}
