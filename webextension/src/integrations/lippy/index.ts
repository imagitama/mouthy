import {
  setTextInputValueByName,
  setCheckboxValueByName,
  clickButtonWithText,
  clickButtonWithName,
  waitForElem,
  setTextareaValueByName,
  getDataUrlAsDataTransfer,
  getIsFirefoxContentScript,
} from '../helpers'
import { EventData } from '@/types'

const addGenres = async (genres: string[]) => {
  // console.debug(`addGenres`, genres)
  for (const genre of genres) {
    await setTextInputValueByName('genres', genre)
    await clickButtonWithName('genres_btn')
  }
}
const addTags = async (tags: string[]) => {
  // console.debug(`addTags`, tags)
  for (const tag of tags) {
    await setTextInputValueByName('tags', tag)
    await clickButtonWithName('tags_btn')
  }
}

const formatForPicker = (date: Date): string => {
  const pad = (n: number) => String(n).padStart(2, '0')
  let h = date.getHours()
  const ampm = h >= 12 ? 'PM' : 'AM'
  h = h % 12 || 12

  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(h)}:${pad(date.getMinutes())} ${ampm}`
}

const setDragAndDropToDataUrl = async (
  elem: HTMLElement,
  dataUrl: string,
  filename: string,
) => {
  const w = window.wrappedJSObject!
  const dt = await getDataUrlAsDataTransfer(dataUrl, filename)
  const isFirefoxContentScript = getIsFirefoxContentScript()

  for (const type of ['dragenter', 'dragover', 'drop']) {
    if (isFirefoxContentScript) {
      const eventOpts = new w.Object() as DragEventInit
      eventOpts.bubbles = true
      eventOpts.cancelable = true
      eventOpts.dataTransfer = dt

      const ev = new w.DragEvent(type, eventOpts)
      elem.wrappedJSObject!.dispatchEvent(ev)
    } else {
      const eventOpts: DragEventInit = {
        bubbles: true,
        cancelable: true,
        dataTransfer: dt,
      }

      const ev = new DragEvent(type, eventOpts)
      elem.dispatchEvent(ev)
    }
  }
}

export default async function (eventData: EventData) {
  await clickButtonWithText('Create Manually')

  await setTextInputValueByName('name', eventData.fields.name)
  // await setTextInputValueByName('clubid', eventData.fields.clubid)

  // if (eventData.fields.vrchatinstanceid)
  //   await setTextInputValueByName(
  //     'vrchatinstanceid',
  //     eventData.fields.vrchatinstanceid,
  //   )

  await setTextInputValueByName('name', eventData.fields.name)
  await setTextareaValueByName('description', eventData.fields.description)
  // await setTextInputValueByName('category', eventData.fields.category)
  // await setTextInputValueByName('sourceurl', eventData.fields.sourceurl)
  // await setTextInputValueByName('thumbnailurl', eventData.fields.thumbnailurl)

  if (eventData.poster) {
    const input = await waitForElem<HTMLInputElement>('input[name="posterurl"]')
    await setDragAndDropToDataUrl(
      input.parentElement!,
      eventData.poster.dataUrl,
      eventData.poster.fileName,
    )
  }

  // await setTextInputValueByName('attachmentids', eventData.fields.attachmentids)
  await setCheckboxValueByName('isadult', eventData.fields.isadult)
  await setTextInputValueByName(
    'startsat',
    formatForPicker(new Date(eventData.fields.startsat)),
  )
  await setTextInputValueByName(
    'endsat',
    formatForPicker(new Date(eventData.fields.endsat)),
  )
  // await setTextInputValueByName('slug', eventData.fields.slug)
  // await setTextInputValueByName('isbackground', eventData.fields.isbackground)
  await addGenres(eventData.fields.genres)
  await addTags(eventData.fields.tags)

  await setTextInputValueByName(
    'performances',
    JSON.stringify(eventData.fields.performances),
  )
}
