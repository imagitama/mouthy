export interface PerformanceFields extends Record<string, any> {
  // eventid: string // uuid
  // performerid: string | null
  name: string | null
  startsat: string // date
  endsat: string // date
  genres: string[]
}
