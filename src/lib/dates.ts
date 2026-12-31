import type { WeddingEvent } from '../config/wedding'

const zone = 'Asia/Kolkata'
const f = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-IN', { timeZone: zone, ...o }).format(new Date(iso))

export const dayNumber = (iso: string) => f(iso, { day: 'numeric' })
export const monthName = (iso: string) => f(iso, { month: 'long' })
export const yearNumber = (iso: string) => f(iso, { year: 'numeric' })
export const weekday = (iso: string) => f(iso, { weekday: 'long' })
export const longDate = (iso: string) => `${weekday(iso)}, ${dayNumber(iso)} ${monthName(iso)}`
export const clock = (iso: string) => f(iso, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?([ap])\.?m\.?/i, (_, l: string) => ` ${l.toLowerCase()}m`)

const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '')
const clean = (s: string) => s.replace(/([,;\\])/g, '\\$1')

/** Downloads an .ics file that Apple, Google and Outlook calendars all open. */
export function addToCalendar(event: WeddingEvent, couple: string, place: string) {
  const start = new Date(event.start)
  const end = new Date(start.getTime() + event.hours * 3_600_000)
  const body = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//wedding-invitation//EN', 'BEGIN:VEVENT',
    `UID:${event.id}-${stamp(start)}@wedding-invitation`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${clean(`${event.name}: ${couple}`)}`, ...(place ? [`LOCATION:${clean(place)}`] : []),
    `DESCRIPTION:${clean(`Dress: ${event.dress}`)}`, 'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `${event.id}.ics` })
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
