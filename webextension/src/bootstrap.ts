import { showDialog } from './dialogs'
import { clearEventData, getEventData } from './integrations/helpers'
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
    'Mouthy has some event data it can pre-fill with. Do you want to apply it?',
    async () => {
      try {
        console.log('[WebExtension.integration] Loading...', { eventData })

        await run(eventData)

        await showNotification('Pre-fill was successful!', {
          type: NotificationType.Success,
        })

        console.log('[WebExtension.integration] Done')
      } catch (err) {
        console.error(`[WebExtension.integration] Failed:`, err)

        await showNotification((err as Error).message, {
          type: NotificationType.Error,
        })
      }
    },
    async () => {
      try {
        await clearEventData()
      } catch (err) {
        console.error(`[WebExtension.integration] Failed:`, err)

        await showNotification((err as Error).message, {
          type: NotificationType.Error,
        })
      }
    },
  )
}
