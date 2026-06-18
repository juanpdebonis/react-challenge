export function formatSlot(
  startsAtIso: string,
  options: Intl.DateTimeFormatOptions = {},
): string {
  const date = new Date(startsAtIso);
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    ...options,
  }).format(date);
}

export function formatAppointmentTime(
  startsAtIso: string,
  officeTimeZone: string,
): string {
  const officeTime = formatSlot(startsAtIso, {
    timeZone: officeTimeZone,
    timeZoneName: "short",
  });
  const userTime = formatSlot(startsAtIso, {
    timeZoneName: "short",
  });

  return officeTime === userTime
    ? officeTime
    : `${officeTime} office time / ${userTime} your time`;
}
