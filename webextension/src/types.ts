export enum BackgroundMessageType {
  NewEventData = 'NewEventData',
  NewStoredData = 'NewStoredData',
  ShowNotification = 'ShowNotification',
}

export interface MessageBase {
  type: BackgroundMessageType
}

export interface ImageInfo {
  name: string
  type: string
  dataUrl: string
}

export interface NewStoredDataMessage extends MessageBase {
  type: BackgroundMessageType.NewStoredData
  storedData: StoredData
}
export interface NewEventDataMessage extends MessageBase {
  type: BackgroundMessageType.NewEventData
  eventData: EventData
}

export type Message = NewStoredDataMessage | NewEventDataMessage

export interface StoredIntegrationData {
  name: string
  rawValue: any
  value: any
}

export interface StoredData {
  extensionVersion: string
  enabled: boolean
  integrations: StoredIntegrationData[]
}

export interface EventData {
  fields: EventFields
  poster: null | {
    dataUrl: string
    fileName: string
  }
}

export interface BackgroundStoredData {
  storedData: StoredData
  eventData: EventData
}

// copied from lippy web-app
export interface PerformanceFields extends Record<string, any> {
  eventid: string // uuid
  // performerid: string | null
  name: string
  startsat: string // date
  endsat: string // date
  genres: string[]
}

// copied from lippy web-app
export enum EventCategory {
  Music = 'music',
  Other = 'other',
}

export interface EventSettings {
  timezone: string | undefined
  appendPerformancesToDescription: boolean | undefined
}

export const defaultEventSettings: EventSettings = {
  timezone: undefined,
  appendPerformancesToDescription: true,
}

// copied from lippy web-app
export interface EventFields extends Record<string, unknown> {
  // clubid: string
  vrchatinstanceid: string | null // null to find VRC group instance
  name: string
  description: string
  category: EventCategory
  sourceurl: string
  thumbnailurl: string
  posterurl: string | null
  // attachmentids: string[]
  isadult: boolean
  startsat: string // date
  endsat: string // date
  // slug: string
  // isbackground: boolean
  genres: string[]
  tags: string[]
  // new
  performances: PerformanceFields[]
  settings: EventSettings | null
}
