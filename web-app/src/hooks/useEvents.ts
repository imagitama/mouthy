import { EventFields } from '@/modules/events'
import useMouthy, { EventInfo } from './useMouthy'

const useEvents = (): [
  EventInfo[],
  (event: EventFields) => void,
  (index: number) => void,
  () => void
] => {
  const [data, storeData] = useMouthy()

  const addEvent = (event: EventFields) =>
    storeData({
      ...data,
      events: (data.events || []).concat({
        createdat: new Date().toISOString(),
        event,
      }),
    })
  const removeEventByIndex = (index: number) =>
    storeData({
      ...data,
      events: (data.events || []).filter((_, i) => i !== index),
    })

  const clearAll = () =>
    storeData({
      ...data,
      events: [],
    })

  const eventsToReturn = [...(data.events || [])]
  eventsToReturn.sort((eventA, eventB) =>
    eventB.createdat.localeCompare(eventA.createdat)
  )

  return [eventsToReturn, addEvent, removeEventByIndex, clearAll]
}

export default useEvents
