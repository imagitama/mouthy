import { ContentMessageType, LATEST_VERSION, sendMessage } from '@/extension'
import useStorage from './useStorage'
import { EventFields } from '@/modules/events'

export interface StoredIntegrationData {
  name: string
  label: string
  rawValue: any
  value: any
}

export interface EventInfo {
  event: EventFields
  createdat: string // iso
}

export interface StoredData {
  extensionVersion: string
  enabled: boolean
  integrations: StoredIntegrationData[]
  isBeta: boolean // user opted in to beta stuff
  saveEventsInBrowser: boolean
  events: EventInfo[]
}

export const defaultData: StoredData = {
  extensionVersion: LATEST_VERSION,
  enabled: true,
  integrations: [],
  isBeta: false,
  saveEventsInBrowser: true,
  events: [],
}

const STORAGE_KEY = 'mouthy'

const useMouthy = (): [StoredData, (newVal: StoredData) => void] => {
  const [data, store] = useStorage<StoredData>(STORAGE_KEY, defaultData)

  const storeAndNotify = (newData: StoredData) => {
    console.debug(`useMouthy.storeAndNotify`, newData)
    store(newData)
    const integrationsToSend = newData.integrations.filter(
      (integ, index, arr) =>
        arr.findIndex((i) => i.name === integ.name) === index
    )
    sendMessage(ContentMessageType.DataChanged, {
      data: {
        ...newData,
        integrations: integrationsToSend,
      },
    })
  }

  // console.debug(`useMouthy`, data)

  return [data, storeAndNotify]
}

export default useMouthy
