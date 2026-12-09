import { EventData, PerformanceFields, StoredData } from '../types'

const DEFAULT_TIMEOUT = 5_000

// TODO: promisify for consistency/future-proofing
export const findElemWithText = <TElem>(
  selector: string,
  text: string,
): TElem | undefined =>
  [...document.querySelectorAll(selector)].find((b) =>
    b.textContent?.replace(/\s+/g, ' ').includes(text),
  ) as TElem | undefined

// TODO: promisify for consistency/future-proofing
export const findElem = <TElem>(selector: string): TElem | null =>
  document.querySelector(selector) as TElem

// TODO: promisify for consistency/future-proofing
export const findElemOrThrow = <TElem>(selector: string): TElem => {
  const elem = findElem<TElem>(selector)
  if (!elem) throw new Error(`Cannot find element with selector ${selector}`)
  return elem
}

export const findChildOrThrow = <TElem>(
  elem: HTMLElement,
  selector: string,
): Promise<TElem | null> => {
  const child = elem.querySelector(selector)
  if (!child) throw new Error(`Cannot find child with selector ${selector}`)
  return Promise.resolve(child as TElem)
}

// TODO: promisify for consistency/future-proofing
export const findElems = <TElem>(selector: string): TElem[] =>
  [...document.querySelectorAll(selector)] as TElem[]

export const waitForElemWithText = <TElem>(
  selector: string,
  text: string,
  timeoutMs = DEFAULT_TIMEOUT,
): Promise<TElem> =>
  new Promise((resolve, reject) => {
    const elem = findElemWithText<TElem>(selector, text)
    if (elem) return resolve(elem)

    const observer = new MutationObserver(() => {
      const elem = findElemWithText<TElem>(selector, text)
      if (elem) {
        cleanup()
        resolve(elem)
      }
    })

    const timer = setTimeout(() => {
      cleanup()
      reject(new Error(`Timed out waiting for button "${text}"`))
    }, timeoutMs)

    const cleanup = () => {
      observer.disconnect()
      clearTimeout(timer)
    }

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true, // catch text changing
    })
  })

export const waitForElem = <TElem>(
  selector: string,
  timeoutMs = DEFAULT_TIMEOUT,
): Promise<TElem> =>
  new Promise((resolve, reject) => {
    const elem = findElem<TElem>(selector)
    if (elem) return resolve(elem)

    const observer = new MutationObserver(() => {
      const elem = findElem<TElem>(selector)
      if (elem) {
        cleanup()
        resolve(elem)
      }
    })

    const timer = setTimeout(() => {
      cleanup()
      reject(new Error(`Timed out waiting for selector "${selector}"`))
    }, timeoutMs)

    const cleanup = () => {
      observer.disconnect()
      clearTimeout(timer)
    }

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true, // catch text changing
    })
  })

export const setTextInputValue = async (
  selectorOrElem: string | HTMLInputElement,
  value: string,
): Promise<void> => {
  console.debug(
    `[WebExtension.integration] set text input value`,
    selectorOrElem,
    value,
  )
  const elem =
    typeof selectorOrElem === 'string'
      ? await waitForElem<HTMLInputElement>(selectorOrElem)
      : selectorOrElem

  const nativeSetter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )!.set!
  nativeSetter.call(elem, value)

  elem.dispatchEvent(new Event('input', { bubbles: true }))
  elem.dispatchEvent(new Event('change', { bubbles: true }))
}

export const setTextInputValueByName = async (
  name: string,
  value: string,
): Promise<void> => setTextInputValue(`input[name="${name}"]`, value)

export const setTextareaValue = async (
  selectorOrElem: string | HTMLTextAreaElement,
  value: string,
): Promise<void> => {
  console.debug(
    `[WebExtension.integration] set textarea value`,
    selectorOrElem,
    value,
  )
  const elem =
    typeof selectorOrElem === 'string'
      ? await waitForElem<HTMLTextAreaElement>(selectorOrElem)
      : selectorOrElem

  const nativeSetter = Object.getOwnPropertyDescriptor(
    HTMLTextAreaElement.prototype,
    'value',
  )!.set!
  nativeSetter.call(elem, value)

  elem.dispatchEvent(new Event('input', { bubbles: true }))
}

export const setTextareaValueByName = async (
  name: string,
  value: string,
): Promise<void> => setTextareaValue(`textarea[name="${name}"]`, value)

export const setCheckboxValue = async (
  selector: string,
  value: boolean,
): Promise<void> => {
  console.debug(
    `[WebExtension.integration] set checkbox input value`,
    selector,
    value,
  )
  const elem = await waitForElem<HTMLInputElement>(selector)

  const nativeSetter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )!.set!
  nativeSetter.call(elem, value)

  elem.dispatchEvent(new Event('input', { bubbles: true }))
}

export const setCheckboxValueByName = async (
  name: string,
  value: boolean,
): Promise<void> => setCheckboxValue(`input[name="${name}"]`, value)

export const selectRadio = async (
  selector: string,
  index = 0,
): Promise<void> => {
  console.debug(`[WebExtension.integration] select radio`, selector, index)

  let elem = await waitForElem<HTMLInputElement>(selector)

  if (index > 0) {
    const elems = document.querySelectorAll<HTMLInputElement>(selector)
    elem = elems[index]
    if (!elem) {
      throw new Error(
        `selectRadio: no element at index ${index} for "${selector}" (found ${elems.length})`,
      )
    }
  }

  console.debug(`[WebExtension.integration] select radio CLICK`, elem)

  // for timeline's poster form
  // elem.click()

  const nativeSetter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'checked',
  )!.set!
  nativeSetter.call(elem, true)

  elem.dispatchEvent(new Event('click', { bubbles: true }))
  elem.dispatchEvent(new Event('input', { bubbles: true }))
  elem.dispatchEvent(new Event('change', { bubbles: true }))
}

export const selectRadioByName = async (
  name: string,
  index = 0,
): Promise<void> => selectRadio(`input[name="${name}"]`, index)

export const clickButtonWithText = async (text: string) => {
  const btn = await waitForElemWithText<HTMLButtonElement>('button', text)
  btn.click()
}

export const clickButtonWithName = async (name: string) => {
  const btn = await waitForElem<HTMLButtonElement>(`button[name="${name}"]`)
  btn.click()
}

export const getIsFirefoxContentScript = (): boolean => {
  const w = (window as any).wrappedJSObject
  return typeof cloneInto === 'function' && w != null
}

export const getDataUrlAsDataTransfer = async (
  dataUrl: string,
  filename: string,
): Promise<DataTransfer> => {
  const blob = await (await fetch(dataUrl)).blob()
  const buffer = await blob.arrayBuffer()

  const w = (window as any).wrappedJSObject
  const isFirefoxContentScript = getIsFirefoxContentScript()

  console.debug(
    `getDataUrlAsDataTransfer`,
    { filename },
    { isFirefoxContentScript },
  )

  // firefox is stricter with files
  if (isFirefoxContentScript) {
    const bytes = cloneInto!(new Uint8Array(buffer), window)
    const parts = cloneInto!([bytes], window)
    const options = cloneInto!({ type: blob.type }, window)
    const file = new w.File(parts, filename, options)
    const dt = new w.DataTransfer()
    dt.items.add(file)

    return dt
  } else {
    const file = new File([buffer], filename, { type: blob.type })
    const dt = new DataTransfer()
    dt.items.add(file)
    return dt
  }
}

export const setFileInputToDataUrl = async (
  selectorOrElem: string | HTMLInputElement,
  dataUrl: string,
  filename: string = 'poster.png',
) => {
  console.debug(
    `[WebExtension.integration] setFileInputToDataUrl`,
    selectorOrElem,
    dataUrl.length,
    filename,
  )

  const w = (window as any).wrappedJSObject
  const isFirefoxContentScript = getIsFirefoxContentScript()

  const dt = await getDataUrlAsDataTransfer(dataUrl, filename)

  console.debug(
    'setFileInputToDataUrl',
    { filename },
    { isFirefoxContentScript },
  )

  const elem =
    typeof selectorOrElem === 'string'
      ? await waitForElem<HTMLInputElement>(selectorOrElem)
      : selectorOrElem

  // firefox is stricter with files
  if (isFirefoxContentScript) {
    ;(elem.wrappedJSObject as HTMLInputElement).files = dt.files

    const eventOpts = new w.Object()
    eventOpts.bubbles = true
    eventOpts.cancelable = true
    eventOpts.dataTransfer = dt

    elem.wrappedJSObject?.dispatchEvent(new w.Event('input', eventOpts))
    elem.wrappedJSObject?.dispatchEvent(new w.Event('change', eventOpts))
  } else {
    elem.files = dt.files

    elem.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }))
    elem.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }))
  }

  console.debug(`[WebExtension.integration] setFileInputToDataUrl.done`)
}

export const getEventData = async (): Promise<EventData> => {
  const { eventData } = (await browser.storage.local.get(['eventData'])) as {
    eventData: EventData
  }

  console.debug(`[WebExtension.integration] Loaded event data:`, eventData)

  return eventData
}

export const getStoredData = async (): Promise<StoredData> => {
  const { storedData } = (await browser.storage.local.get(['storedData'])) as {
    storedData: StoredData
  }

  console.debug(`[WebExtension.integration] Loaded stored data:`, storedData)

  return storedData
}

export const clearEventData = async (): Promise<void> => {
  await browser.storage.local.set({ eventData: null })

  console.debug(`[WebExtension.integration] Cleared event data`)
}

// 7:00pm
export const getTimeWithTimezone = (iso: string, timezone: string): string => {
  const date = new Date(iso)

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(date)

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? ''

  return `${get('hour')}:${get('minute')}${get('dayPeriod').toLowerCase()}`
}

// GMT-8 America/Los Angeles
export const getLabelForTimezone = (
  timezone: string,
  date: Date = new Date(),
): string => {
  // "longOffset" gives e.g. "GMT+08:00", "GMT-03:30", or "GMT" for UTC
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    timeZoneName: 'longOffset',
  }).formatToParts(date)

  const name = parts.find((p) => p.type === 'timeZoneName')?.value ?? 'GMT'
  const match = name.match(/GMT([+-])(\d{2}):(\d{2})/)

  let prefix = 'GMT'
  if (match) {
    const sign = match[1]
    const h = parseInt(match[2], 10)
    const m = parseInt(match[3], 10)
    prefix = `GMT${sign}${h}${m ? ':' + String(m).padStart(2, '0') : ''}`
  }

  return `${prefix} ${timezone.replace(/_/g, ' ')}`
}

export const appendPerformances = async (
  text: string,
  perfs: PerformanceFields[],
  timezone?: string,
): Promise<string> => {
  let newText = `${text}
  
${timezone ? getLabelForTimezone(timezone) : ''}`

  for (const perf of perfs) {
    newText += `
${timezone ? `${getTimeWithTimezone(perf.startsat, timezone)}: ` : ''}${perf.name}${perf.genres?.length ? ` (${perf.genres.join(', ')})` : ''}`
  }

  return newText
}
