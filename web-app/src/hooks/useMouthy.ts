import { ContentMessageType, LATEST_VERSION, sendMessage } from '@/extension'
import useStorage from './useStorage'

export interface StoredIntegrationData {
  name: string
  rawValue: any
  value: any
}

export interface StoredData {
  extensionVersion: string
  enabled: boolean
  integrations: StoredIntegrationData[]
  isBeta: boolean // user opted in to beta stuff
  saveEventsInBrowser: boolean
}

export const defaultData: StoredData = {
  extensionVersion: LATEST_VERSION,
  enabled: true,
  integrations: [],
  isBeta: false,
  saveEventsInBrowser: true,
}

const STORAGE_KEY = 'mouthy'

const useMouthy = (): [StoredData, (newVal: StoredData) => void] => {
  const [data, store] = useStorage<StoredData>(STORAGE_KEY, defaultData)

  const storeAndNotify = (newData: StoredData) => {
    console.debug(`useMouthy.storeAndNotify`, newData)
    store(newData)
    sendMessage(ContentMessageType.DataChanged, { data: newData })
  }

  // console.debug(`useMouthy`, data)

  return [data, storeAndNotify]
}

export default useMouthy
