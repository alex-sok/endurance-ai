// Keep instants in UTC. Group them by the visitor's calendar day, not the
// host's day, even when a change of time zone moves a slot into another month.
export function dayGroups(starts: number[], zone: string) {
  const date = new Intl.DateTimeFormat("sv-SE", { timeZone: zone });
  const days = new Map<string, number[]>();
  for (const start of starts) {
    const key = date.format(start);
    const group = days.get(key) ?? [];
    group.push(start);
    days.set(key, group);
  }
  return { days, date };
}

export function calendarLabel(day: string, format: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-US", { ...format, timeZone: "UTC" }).format(new Date(day));
}

export function clock(zone: string, twelveHour: boolean) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: zone, hour: "numeric", minute: "2-digit", hourCycle: twelveHour ? "h12" : "h23",
  });
}

export function zoneLabel(zone: string, start: number) {
  if (zone === "UTC") return "Coordinated Universal Time (UTC)";
  function zonePart(timeZoneName: "longGeneric" | "longOffset") {
    return new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName })
      .formatToParts(start).find(part => part.type === "timeZoneName")?.value;
  }
  const name = zonePart("longGeneric") || zone.replaceAll("_", " ");
  const offset = zonePart("longOffset")?.replace("GMT", "UTC");
  return offset && name !== offset ? `${name} (${offset})` : name;
}
