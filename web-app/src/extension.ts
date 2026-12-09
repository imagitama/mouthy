import * as semver from 'semver'
import { WEBSITE_FULL_URL } from './config'
import { inDevelopment } from './environment'

// TODO: find out how to get the "latest" version OR just upload to somewhere
export const LATEST_VERSION = '1.0.0'
export const FIREFOX_EXTENSION_URL =
  'https://addons.mozilla.org/firefox/downloads/file/5368012/736ab8caea69475f8331-1.0.0.xpi'
export const CHROME_EXTENSION_URL = ''

export const LATEST_BETA_VERSION = '1.2.0.1'
export const CHROME_BETA_EXTENSION_URL = `${
  inDevelopment() ? 'http://localhost:3000' : WEBSITE_FULL_URL
}/assets/betas/mouthy-${LATEST_BETA_VERSION}_chrome_beta.zip`
export const FIREFOX_BETA_EXTENSION_URL = `${
  inDevelopment() ? 'http://localhost:3000' : WEBSITE_FULL_URL
}/assets/betas/mouthy-${LATEST_BETA_VERSION}_firefox_beta.zip`

export const sendMessage = (
  type: ContentMessageType,
  extraFields: Record<string, any>
) => {
  window.postMessage(
    { source: CONTENT_MESSAGE_SOURCE, type, ...extraFields },
    window.location.origin
  )
}

// copied with webapp
export const CONTENT_MESSAGE_SOURCE = 'Mouthy'

// copied with webapp
export enum ContentMessageType {
  PageLoaded = 'PageLoaded',
  DataChanged = 'DataChanged',
  NewEventData = 'NewEventData',
}

export const getIsVersionOutdated = (version: string): boolean | null => {
  if (!version) return null

  const current = semver.coerce(version)
  if (!current) return true

  const latest = semver.parse(LATEST_VERSION)!

  if (current.major === latest.major && current.minor < latest.minor)
    return true

  return false
}

export const getIsVersionVeryOutdated = (version: string): boolean | null => {
  if (!version) return null

  const current = semver.coerce(version)
  if (!current) return true

  const latest = semver.parse(LATEST_VERSION)!

  if (current.major < latest.major) return true

  return false
}
