import { EventData, PerformanceFields } from '@/types'
import {
  findElems,
  selectRadioByName,
  setFileInputToDataUrl,
  setTextareaValue,
  setTextareaValueByName,
  setTextInputValue,
  setTextInputValueByName,
  waitForElem,
} from '../helpers'

function toDatetimeLocal(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    date.getFullYear() +
    '-' +
    pad(date.getMonth() + 1) +
    '-' +
    pad(date.getDate()) +
    'T' +
    pad(date.getHours()) +
    ':' +
    pad(date.getMinutes())
  )
}

function getEventId(url: string): string | null {
  const match = new URL(url).pathname.match(/\/event\/detail\/(\d+)/)
  return match ? match[1] : null
}

const getPerfDurationMins = (perf: PerformanceFields): number =>
  Math.round(
    (new Date(perf.endsat).getTime() - new Date(perf.startsat).getTime()) /
      60000,
  )

const setPerformers = async (perfs: PerformanceFields[]): Promise<void> => {
  // console.debug(`setPerformers`, perfs)

  const nameInputs = await findElems<HTMLTextAreaElement>(
    'textarea[type="search"][placeholder="Performers"]',
  )

  if (!nameInputs.length) throw new Error('No performer name inputs')
  if (nameInputs.length !== perfs.length)
    throw new Error(`Name input count ${nameInputs.length} not ${perfs.length}`)

  const durationInputs = await findElems<HTMLInputElement>(
    'input[id$="duration"]',
  )

  if (!durationInputs.length) throw new Error('No performer duration inputs')
  if (durationInputs.length !== perfs.length)
    throw new Error(
      `Duration input count ${durationInputs.length} not ${perfs.length}`,
    )

  for (let i = 0; i < perfs.length; i++) {
    const perf = perfs[i]

    const nameInput = nameInputs[i]
    await setTextareaValue(nameInput, perf.name)

    const durationInput = durationInputs[i]
    await setTextInputValue(durationInput, getPerfDurationMins(perf).toString())
  }

  // console.debug('setPerformers.done')
}

const getMinsBeforeFirstPerf = (eventData: EventData): number => {
  const { startsat, performances } = eventData.fields
  if (!performances.length) return 0

  const startsAt = new Date(startsat).getTime()
  const firstPerformanceStartsAt = new Date(performances[0].startsat).getTime()

  return Math.round((firstPerformanceStartsAt - startsAt) / 60000)
}

export default async (eventData: EventData) => {
  const eventId = getEventId(window.location.href)

  // console.debug(`vrc.tl eventId=${eventId || 'none'}`)

  if (!eventId) {
    await setTextInputValueByName('name', eventData.fields.name)
    await setTextInputValueByName(
      'start',
      toDatetimeLocal(new Date(eventData.fields.performances[0].startsat)),
    )
    await setTextInputValueByName(
      'slots',
      eventData.fields.performances.length.toString(),
    )

    // console.debug('Waiting for user to save event...')
  } else {
    await setTextInputValueByName(
      'start',
      toDatetimeLocal(
        new Date(
          eventData.fields.performances.length
            ? eventData.fields.performances[0].startsat
            : eventData.fields.startsat,
        ),
      ),
    )

    await setTextareaValueByName('description', eventData.fields.description)

    const minsBeforeFirstPerf = getMinsBeforeFirstPerf(eventData)

    // console.debug('got mins:', minsBeforeFirstPerf)

    await setTextInputValueByName(
      'instanceOpenMinutesBeforeStart',
      minsBeforeFirstPerf.toString(),
    )

    await setPerformers(eventData.fields.performances)

    await selectRadioByName('posterType', 0)

    if (eventData.poster) {
      // console.debug('setting poster...')

      const fileUploadElem = await waitForElem<HTMLInputElement>(
        'input[name="posterUpload"]',
      )

      await setFileInputToDataUrl(
        fileUploadElem,
        eventData.poster.dataUrl,
        eventData.poster.fileName,
      )

      // console.debug('poster all set!')
    }

    await selectRadioByName('flags[1]', eventData.fields.isadult ? 0 : 1)
  }
}
