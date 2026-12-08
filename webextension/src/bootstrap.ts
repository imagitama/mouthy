import { showDialog } from './dialogs'
import { getEventData } from './integrations/helpers'
import { NotificationType, showNotification } from './notifications'
import { EventData } from './types'

export const bootstrap = async (
  run: (eventData: EventData) => Promise<void>,
) => {
  const eventData = await getEventData()

  if (!eventData) {
    console.log('[WebExtension.integration] No event data')
    return
  }

  await showDialog(
    'Mouthy has some event data it can import. Do you want to import it?',
    async () => {
      try {
        console.log('[WebExtension.integration] Loading...', { eventData })
        await run(eventData)

        console.log('[WebExtension.integration] Done')
      } catch (err) {
        console.error(`[WebExtension.integration] Failed:`, err)

        await showNotification((err as Error).message, {
          type: NotificationType.Error,
        })
      }
    },
  )
}
