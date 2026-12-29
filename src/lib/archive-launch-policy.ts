// The campaign clock starts only when a release operator sets an explicit UTC
// launch time. Merely deploying code must never start a promotion or charging.
export function archiveLaunchWaiver(start: string | undefined, now = new Date()) {
  if (!start || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(start)) return null
  const startsAt = new Date(start)
  if (!Number.isFinite(startsAt.getTime()) || startsAt.toISOString() !== start.replace("Z", ".000Z")) return null
  const endsAt = new Date(startsAt.getTime() + 30 * 24 * 60 * 60 * 1000)
  if (now < startsAt || now >= endsAt || !Number.isFinite(now.getTime())) return null
  return { startsAt: startsAt.toISOString(), endsAt: endsAt.toISOString() }
}
