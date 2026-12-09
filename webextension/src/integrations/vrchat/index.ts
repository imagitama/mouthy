import {
  clickButtonWithText,
  waitForElemWithText,
  setTextInputValue,
  setTextareaValue,
  setFileInputToDataUrl,
  findElemOrThrow,
  findChildOrThrow,
  findElemWithText,
  appendPerformances,
} from '../helpers'
import { EventData } from '@/types'

const formatForPicker = (date: Date): string => {
  const pad = (n: number): string => String(n).padStart(2, '0')

  const year = date.getFullYear()
  const month = pad(date.getMonth() + 1)
  const day = pad(date.getDate())
  const hours = pad(date.getHours())
  const minutes = pad(date.getMinutes())

  return `${year}-${month}-${day}T${hours}:${minutes}`
}

const addTags = async (tags: string[]): Promise<void> => {
  // console.debug('vrchat :: addTags', tags)

  const inputElem = await findElemOrThrow<HTMLInputElement>('#input__tags')
  const containerElem = inputElem.parentElement!.parentElement!

  const buttonElem = await findChildOrThrow<HTMLButtonElement>(
    containerElem,
    'button',
  )
  if (!buttonElem) throw new Error('No add tag button')

  buttonElem.disabled = false

  for (const tag of tags) {
    // console.debug(
    //   'vrchat :: addTags.add',
    //   tag,
    //   inputElem,
    //   containerElem,
    //   buttonElem,
    // )
    await setTextInputValue(inputElem, tag)

    buttonElem.click()
  }

  // console.debug('vrchat :: addTags.done')
}

export default async function (eventData: EventData) {
  const createButton = await findElemWithText<HTMLButtonElement>(
    'button',
    'Create Event',
  )
  if (!createButton) throw new Error('No create button')

  createButton.click()

  await waitForElemWithText('h4', 'Create Event')

  await setTextInputValue('#input__title', eventData.fields.name)

  await setTextInputValue(
    '#input__startsAt',
    formatForPicker(new Date(eventData.fields.startsat)),
  )
  await setTextInputValue(
    '#input__endsAt',
    formatForPicker(new Date(eventData.fields.endsat)),
  )

  // TODO: set category

  const desc = eventData.fields.settings?.appendPerformancesToDescription
    ? await appendPerformances(
        eventData.fields.description,
        eventData.fields.performances,
        eventData.fields.settings.timezone,
      )
    : eventData.fields.description

  await setTextareaValue('#input__description', desc)

  // TODO: append genres to desc

  await clickButtonWithText('More Settings')

  await addTags(eventData.fields.tags)

  if (eventData.poster) {
    console.debug('vrchat :: clicking upload thumbnail button')

    const btn = await waitForElemWithText<HTMLButtonElement>(
      'button',
      'Upload Thumbnail',
    )
    btn.click()

    console.debug('vrchat :: setting image input...')

    await setFileInputToDataUrl('#image__input', eventData.poster.dataUrl)
  }

  console.debug('vrchat :: all done!')

  // TODO: concat performers and add to desc?
}
