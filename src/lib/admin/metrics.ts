/** Formats a period-over-period change as a signed percentage, e.g. "+12.5%". */
export function formatPercentChange(current: number, previous: number) {
  if (previous <= 0) {
    return current > 0 ? "+100%" : "0%";
  }
  const pct = ((current - previous) / previous) * 100;
  const rounded = Math.round(pct * 10) / 10;
  return `${rounded >= 0 ? "+" : ""}${rounded}%`;
}

export function changeDirection(current: number, previous: number) {
  return current >= previous ? ("up" as const) : ("down" as const);
}
