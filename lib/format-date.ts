const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

/**
 * Format a YYYY-MM-DD date string without timezone shift.
 * Parses parts directly to avoid Date timezone issues that cause hydration mismatches.
 */
export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number)
  return `${MONTHS[month - 1]} ${day}, ${year}`
}

export function formatDateLong(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number)
  const d = new Date(year, month - 1, day)
  return `${DAYS[d.getDay()]}, ${MONTHS_LONG[month - 1]} ${day}, ${year}`
}
