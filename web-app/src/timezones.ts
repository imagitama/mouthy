import moment from 'moment-timezone'

export interface TimezoneOption {
  /** IANA identifier, e.g. "Australia/Perth" */
  value: string
  /** Offset from UTC in minutes at the reference date */
  offset: number
  /** User-friendly label e.g. "GMT+8 Australia/Perth" */
  label: string
}

function formatOffset(minutes: number): string {
  if (minutes === 0) return 'GMT'
  const sign = minutes < 0 ? '-' : '+'
  const abs = Math.abs(minutes)
  const h = Math.floor(abs / 60)
  const m = abs % 60
  return `GMT${sign}${h}${m ? ':' + String(m).padStart(2, '0') : ''}`
}

export function buildTimezoneOptions(now?: Date): TimezoneOption[] {
  return moment.tz
    .names()
    .filter(
      (tz) =>
        (tz.includes('/') || tz === 'UTC') &&
        !tz.startsWith('Etc/') &&
        !tz.startsWith('US/')
    )
    .map((tz): TimezoneOption => {
      const offset = moment(now).clone().tz(tz).utcOffset()
      return {
        value: tz,
        offset,
        label: `${formatOffset(offset)} ${tz.replace(/_/g, ' ')}`,
      }
    })
    .sort((a, b) => a.offset - b.offset || a.value.localeCompare(b.value))
}
