import { EventData, PerformanceFields } from '@/types'
import {
  clickButton,
  clickButtonWithText,
  findElem,
  findElemOrThrow,
  findElems,
  findElemWithText,
  selectRadioByName,
  setAttr,
  setFileInputToDataUrl,
  setSelectValue,
  setTextareaValue,
  setTextareaValueByName,
  setTextInputValue,
  setTextInputValueByName,
  waitForElem,
} from '../helpers'

function getDateStrInLocalTimezone(date: string | Date): string {
  const d = new Date(date)
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function getTimeStrInLocalTimezone(date: string | Date): string {
  const d = new Date(date)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

const getEventStartTimeStrInLocalTimezone = (
  eventStartsAt: string,
  perfs: PerformanceFields[],
): string => {
  if (!perfs.length) return getTimeStrInLocalTimezone(eventStartsAt)

  const firstPerf = perfs[0]

  if (firstPerf.startsat === eventStartsAt)
    return getTimeStrInLocalTimezone(eventStartsAt)

  return getTimeStrInLocalTimezone(firstPerf.startsat)
}

const formatGenre = (genre: string) => genre.replaceAll('_', ' ')

const setGenre = async (genres: string[]): Promise<void> => {
  console.debug(`vrcpop :: add genre`, { genres })

  // TODO: map lippy style genres to vrc pop style

  // events can only have a single genre sadly
  const bestGenre = formatGenre(genres[0])

  const bestGenreBtn = await findElemWithText<HTMLButtonElement>(
    'button',
    bestGenre,
    {
      ignoreCase: true,
    },
  )

  if (bestGenreBtn) {
    console.debug(`vrcpop :: has our genre "${bestGenreBtn}" - clicking`)
    bestGenreBtn.click()
  } else {
    console.debug(`vrcpop :: does NOT have our - setting as custom`)

    await clickButtonWithText('Custom genre', { ignoreCase: true })

    // typing in just sets it without any button click
    await setTextInputValue('#cg-name-event', bestGenre)
  }
}

const setPerformances = async (perfs: PerformanceFields[]): Promise<void> => {
  for (let i = 0; i < perfs.length; i++) {
    const perf = perfs[i]

    const parent = await findElemOrThrow<HTMLDivElement>(
      `[data-set-index="${i}"]`,
    )

    await setTextInputValue(
      '.set-start-time',
      getTimeStrInLocalTimezone(perf.startsat),
      { parent },
    )
    await setTextInputValue(
      '.set-end-time',
      getTimeStrInLocalTimezone(perf.endsat),
      { parent },
    )
    await setTextInputValue('.dj-input', perf.name, { parent })

    if (perf.genres?.length) {
      const bestGenre = formatGenre(perf.genres[0])

      if (
        // TODO: map lippy style genres to vrc pop style

        !(await setSelectValue('.genre-select', bestGenre, {
          parent,
          ignoreCase: true,
        }))
      ) {
        console.debug('vrc.pop :: setting custom genre', bestGenre)

        await clickButtonWithText('Custom genre', { parent })

        await setTextInputValue(`#cg-name-set-${i}`, bestGenre, { parent })

        console.debug('vrc.pop :: setting custom genre DONE')
      }
    }
  }
}

export default async (eventData: EventData) => {
  await setTextInputValue('#evt-name', eventData.fields.name)

  const dateStr = getDateStrInLocalTimezone(eventData.fields.startsat)
  await setTextInputValue('#evt-date', dateStr)

  const startTimeStr = getEventStartTimeStrInLocalTimezone(
    eventData.fields.startsat,
    eventData.fields.performances,
  )
  await setTextInputValue('#evt-time', startTimeStr)

  await setAttr('[data-opt="description"]', 'open', true)
  await setTextareaValue('#evt-description', eventData.fields.description)

  if (eventData.fields.genres.length) await setGenre(eventData.fields.genres)

  await setAttr('[data-opt="doors"]', 'open', true)

  const timeStr = getTimeStrInLocalTimezone(eventData.fields.startsat)
  await setTextInputValue('#evt-doors-open', timeStr)

  // TODO: set timezone using event.settings.timezone? Was intended for adding perfs to desc

  if (eventData.poster)
    await setFileInputToDataUrl('#flyer-file-input', eventData.poster.dataUrl)

  await clickButton('button[data-step-nav="2"]')

  await setTextInputValue(
    '#evt-set-count',
    eventData.fields.performances.length.toString(),
  )

  await setPerformances(eventData.fields.performances)
}
