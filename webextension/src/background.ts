import { Message, BackgroundMessageType, BackgroundStoredData } from './types'

const handle = async (
  msg: Message,
  sender: chrome.runtime.MessageSender,
): Promise<any> => {
  console.debug(`[WebExtension.background] handle`, msg)

  switch (msg.type) {
    case BackgroundMessageType.NewStoredData:
      console.debug(`[WebExtension.onMessage] storing stored data...`)
      const payload1: Partial<BackgroundStoredData> = {
        storedData: msg.storedData,
      }
      await browser.storage.local.set(payload1)
      return

    case BackgroundMessageType.NewEventData:
      console.debug(`[WebExtension.onMessage] storing event data...`)
      const payload2: Partial<BackgroundStoredData> = {
        eventData: msg.eventData,
      }
      await browser.storage.local.set(payload2)
      return

    default:
      console.error(`Unknown type "${(msg as any).type}"`)
  }
}

browser.runtime.onMessage.addListener((msg: Message, sender, sendResponse) => {
  handle(msg, sender).then(sendResponse)
  return true
})

console.debug('[WebExtension.background] Running')
