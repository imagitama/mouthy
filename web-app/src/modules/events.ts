import { PerformanceFields } from './performances'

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

export interface EventFields extends Record<string, unknown> {
  // clubid: string;
  vrchatinstanceid: string | null // null to find VRC group instance
  name: string
  description: string
  // category: EventCategory;
  // sourceurl: string;
  // thumbnailurl: string;
  // posterurl: string | null;
  posterurl: File | null
  // attachmentids: string[];
  isadult: boolean
  startsat: string // date
  endsat: string // date
  // slug: string;
  // isbackground: boolean
  genres: string[]
  tags: string[]
  performances: PerformanceFields[]
  settings: EventSettings | null
}

export interface Event extends EventFields {}
