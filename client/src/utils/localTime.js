// What time it is on each neighbor's side of the world.

const BEDTIME = 22; // 10 pm
const WAKE_UP = 7; // 7 am

// The hour right now in a timezone, from 0 (midnight) to 23
export function hourIn(timezone, now) {
  const hour = new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: timezone }).format(now);
  return Number(hour);
}

// The clock over the door, like "5:10 pm"
export function clockIn(timezone, now) {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: timezone })
    .format(now)
    .toLowerCase();
}

export function isAsleep(hour) {
  return hour >= BEDTIME || hour < WAKE_UP;
}

// Which sky to paint behind the house
export function skyAt(hour) {
  if (hour < 6 || hour >= 21) return "night";
  if (hour < 8) return "dusk"; // sunrise uses the same colors as sunset
  if (hour < 17) return "day";
  if (hour < 19) return "golden";
  return "dusk";
}

// "America/Mexico_City" becomes "Mexico City"
export function cityOf(timezone) {
  return timezone.split("/").at(-1).replaceAll("_", " ");
}
