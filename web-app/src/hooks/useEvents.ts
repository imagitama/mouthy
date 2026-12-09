import { EventFields } from '@/modules/events'
import useStorage from './useStorage'

const STORAGE_KEY = 'events'

const defaultVal = {
  events: [],
}

export interface EventInfo {
  event: EventFields
  createdat: string // iso
}

const useEvents = (): [
  EventInfo[],
  (event: EventFields) => void,
  (index: number) => void,
  () => void
] => {
  const [data, storeData] = useStorage<{ events: EventInfo[] }>(
    STORAGE_KEY,
    defaultVal
  )

  const addEvent = (event: EventFields) =>
    storeData({
      events: data.events.concat({
        createdat: new Date().toISOString(),
        event,
      }),
    })
  const removeEventByIndex = (index: number) =>
    storeData({
      events: data.events.filter((_, i) => i !== index),
    })

  const clearAll = () => storeData(defaultVal)

  const eventsToReturn = [...data.events]
  eventsToReturn.sort((eventA, eventB) =>
    eventB.createdat.localeCompare(eventA.createdat)
  )

  return [eventsToReturn, addEvent, removeEventByIndex, clearAll]
}

export default useEvents
