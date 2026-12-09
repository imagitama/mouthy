import integrationInfos from './integrations'
import { BackgroundMessageType, EventData, StoredData } from './types'

let storedData: StoredData | null = null
let eventData: EventData | null = null

// copied with webapp
const CONTENT_MESSAGE_SOURCE = 'Mouthy'

// copied with webapp
enum ContentMessageType {
  PageLoaded = 'PageLoaded',
  DataChanged = 'DataChanged',
  NewEventData = 'NewEventData',
}

const createButton = (label: string): HTMLElement => {
  console.debug(`[WebExtension.page-script] createButton`, label)
  const elem = document.createElement('button')
  elem.textContent = `Open ${label} tab`
  return elem
}

const replaceButtons = () => {
  console.debug(
    '[WebExtension.page-script] replaceButtons',
    storedData,
    eventData,
  )

  const container = document.getElementById('extension-buttons')
  if (!container) throw new Error('Missing id=extension-buttons')

  container.replaceChildren()

  if (!storedData) {
    console.warn('[WebExtension.page-script] No stored data - skipping')
    return
  }

  if (!storedData.enabled) {
    console.warn('[WebExtension.page-script] Disabled - skipping')
    const span = document.createElement('span')
    span.textContent = 'Warning: Extension disabled'
    container.appendChild(span)
    return
  }

  if (!storedData.integrations.length) {
    const span = document.createElement('span')
    span.textContent = 'Warning: No clubs defined'
    container.appendChild(span)
    return
  }

  if (!eventData) {
    const span = document.createElement('span')
    span.textContent = 'Warning: No event created yet'
    container.appendChild(span)
    return
  }

  const span = document.createElement('span')
  span.textContent = `Event "${eventData.fields.name}"`
  container.appendChild(span)

  for (const storedIntegrationData of storedData.integrations) {
    const integrationInfo = integrationInfos.find(
      (info) => info.name === storedIntegrationData.name,
    )
    if (!integrationInfo) {
      console.warn(
        `Could not find matching integration info for "${storedIntegrationData.name}" - skipping`,
      )
      continue
    }

    const elem = createButton(integrationInfo.label)
    elem.addEventListener('click', () => {
      const createEventUrl =
        integrationInfo.createEventUrl ||
        integrationInfo.getCreateEventUrl!(storedIntegrationData.value)

      console.debug(
        `[WebExtension.page-script] button.click`,
        integrationInfo.name,
        integrationInfo,
        createEventUrl,
      )

      window.open(createEventUrl, '_blank', 'noopener,noreferrer')
    })

    container.appendChild(elem)
  }

  console.debug('[WebExtension.page-script] replaceButtons.done')
}

const hydrateData = async () => {
  const result = await browser.storage.local.get(['storedData', 'eventData'])

  console.debug(`[WebExtension.page-script] hydrateData`, result)

  if (result.storedData) {
    storedData = result.storedData
  }

  if (result.eventData) {
    eventData = result.eventData
  }
}

const onNewStoredData = async (newStoredData: StoredData) => {
  console.debug(`[WebExtension.page-script] onNewStoredData`, newStoredData)

  storedData = newStoredData

  // TODO: confirm why we do this
  await browser.runtime.sendMessage({
    type: BackgroundMessageType.NewStoredData,
    storedData: newStoredData,
  })
}

const onNewEventData = async (newEventData: EventData) => {
  console.debug(`[WebExtension.page-script] onNewEventData`, newEventData)

  eventData = newEventData

  // TODO: confirm why we do this
  await browser.runtime.sendMessage({
    type: BackgroundMessageType.NewEventData,
    eventData: newEventData,
  })

  // await showNotification(`Event "${eventData.fields.name}" ready for import`)
}

window.addEventListener('message', async (event) => {
  if (event.source !== window) return
  if (event.data?.source !== CONTENT_MESSAGE_SOURCE) return

  console.debug(
    `[WebExtension.page-script] ${event.data.type} data:`,
    event.data,
  )

  switch (event.data.type) {
    case ContentMessageType.PageLoaded:
      await hydrateData()
      insertExtensionVersion()
      replaceButtons()
      break
    case ContentMessageType.DataChanged:
      onNewStoredData(event.data.data)
      replaceButtons()
      break
    case ContentMessageType.NewEventData:
      onNewEventData(event.data.eventData)
      replaceButtons()
      break
    default:
      throw new Error(`Unknown type "${event.data.type}"`)
  }
})

const insertExtensionVersion = () => {
  const version = browser.runtime.getManifest().version

  console.debug(`[WebExtension.page-script] insertExtensionVersion`, version)

  const parent = document.getElementById('extension-installed-version')
  if (parent) parent.style = 'display: block;'
  else console.warn('Missing id=extension-installed-version')

  const versionOutput = document.getElementById(
    'extension-installed-version-number',
  )
  if (versionOutput) versionOutput.innerText = version
  else console.warn('Missing extension-installed-version-number')
}
