import { EventFields } from '@/modules/events'
import lippy from './lippy'
import vrctl from './vrc-tl'
import vrchat from './vrchat'
import vrcpop from './vrcpop'

export type CompatibilityValue = boolean | [boolean, string]

export interface Compatibility {
  fields: {
    [K in keyof Omit<EventFields, 'settings'>]: CompatibilityValue
  }
  otherFields?: string[]
}

export interface Integration {
  name: string
  label: string
  getClubId: (url: string) => string | null
  exampleUrl: string
  compatibility: Compatibility
  isBeta?: boolean
}

const integrations: Integration[] = [vrchat, lippy, vrctl, vrcpop]

export default integrations
