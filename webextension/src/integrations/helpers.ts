/**
 * Static helper functions for manipulating the DOM.
 *
 * Functions should be:
 * - pure and static (do not mutate state)
 * - generally Promise-based
 *
 * They should:
 * - throw only if in the name (eg. end in OrThrow)
 * - only log to console if it's a significant action (eg. "attempt to set a textbox value")
 */

import { EventData, PerformanceFields, StoredData } from '../types'

const DEFAULT_TIMEOUT_MS = 5_000

// TODO: promisify for consistency/future-proofing
export const findElemWithText = <TElem>(
  selector: string,
  text: string,
  opts?: FindOpts,
): TElem | undefined =>
  [...(opts?.parent || document).querySelectorAll(selector)].find((b) => {
    let target = b.textContent?.replace(/\s+/g, ' ')
    if (opts?.ignoreCase) target = target.toLowerCase()
    return target.includes(opts?.ignoreCase ? text.toLowerCase() : text)
  }) as TElem | undefined

// TODO: promisify for consistency/future-proofing
export const findElem = <TElem>(
  selector: string,
  opts?: FindOpts,
): TElem | null => (opts?.parent || document).querySelector(selector) as TElem

// TODO: promisify for consistency/future-proofing
export const findElemOrThrow = <TElem>(
  selector: string,
  opts?: FindOpts,
): TElem => {
  const elem = findElem<TElem>(selector, opts)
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
  opts?: FindOpts,
): Promise<TElem> =>
  new Promise((resolve, reject) => {
    const elem = findElemWithText<TElem>(selector, text, opts)
    if (elem) return resolve(elem)

    const observer = new MutationObserver(() => {
      const elem = findElemWithText<TElem>(selector, text, opts)
      if (elem) {
        cleanup()
        resolve(elem)
      }
    })

    const timer = setTimeout(() => {
      cleanup()
      reject(new Error(`Timed out waiting for button "${text}"`))
    }, opts?.timeoutMs || DEFAULT_TIMEOUT_MS)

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
  opts?: FindOpts,
): Promise<TElem> =>
  new Promise((resolve, reject) => {
    const elem = findElem<TElem>(selector, opts)
    if (elem) return resolve(elem)

    const observer = new MutationObserver(() => {
      const elem = findElem<TElem>(selector, opts)
      if (elem) {
        cleanup()
        resolve(elem)
      }
    })

    const timer = setTimeout(() => {
      cleanup()
      reject(new Error(`Timed out waiting for selector "${selector}"`))
    }, opts?.timeoutMs || DEFAULT_TIMEOUT_MS)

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
  opts?: FindOpts,
): Promise<void> => {
  console.debug(
    `[WebExtension.integration] setTextInputValue`,
    selectorOrElem,
    value,
  )
  const elem =
    typeof selectorOrElem === 'string'
      ? await waitForElem<HTMLInputElement>(selectorOrElem, opts)
      : selectorOrElem

  const nativeSetter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )!.set!
  nativeSetter.call(elem, value)

  elem.dispatchEvent(new Event('input', { bubbles: true }))
  elem.dispatchEvent(new Event('change', { bubbles: true }))
}

export const setSelectValue = async (
  selectorOrElem: string | HTMLSelectElement,
  value: string,
  opts?: FindOpts,
): Promise<void | false> => {
  console.debug(
    `[WebExtension.integration] setSelectValue`,
    selectorOrElem,
    value,
  )
  const elem =
    typeof selectorOrElem === 'string'
      ? await waitForElem<HTMLSelectElement>(selectorOrElem, opts)
      : selectorOrElem

  const matchingOption = Array.from(elem.options).find(
    (opt) =>
      (opts?.ignoreCase ? opt.value.toLowerCase() : opt.value) ===
      (opts?.ignoreCase ? value.toLowerCase() : value),
  )
  if (!matchingOption) {
    console.debug(
      `[WebExtension.integration] does not have option "${value}" - returning false`,
    )
    return false
  }

  // match dnb -> DnB
  const actualValue = matchingOption.value

  const nativeSetter = Object.getOwnPropertyDescriptor(
    HTMLSelectElement.prototype,
    'value',
  )!.set!
  nativeSetter.call(elem, actualValue)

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
    `[WebExtension.integration] setTextareaValue`,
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
  console.debug(`[WebExtension.integration] setCheckboxValue`, selector, value)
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
  console.debug(`[WebExtension.integration] selectRadio`, selector, index)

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

interface FindOpts {
  parent?: HTMLElement
  ignoreCase?: boolean
  timeoutMs?: number
}

export const clickButton = async (
  selectorOrElem: string | HTMLButtonElement,
): Promise<void> => {
  console.debug(`[WebExtension.integration] clickButton`, selectorOrElem)
  const elem =
    typeof selectorOrElem === 'string'
      ? await findElem<HTMLButtonElement>(selectorOrElem)
      : selectorOrElem
  elem?.click()
}

export const clickButtonWithText = async (text: string, opts?: FindOpts) => {
  console.debug(`[WebExtension.integration] clickButtonWithText`, text)
  const btn = await waitForElemWithText<HTMLButtonElement>('button', text, opts)
  btn.click()
}

export const clickButtonWithName = async (name: string, opts?: FindOpts) => {
  console.debug(`[WebExtension.integration] clickButtonWithName`, name)
  const btn = await waitForElem<HTMLButtonElement>(
    `button[name="${name}"]`,
    opts,
  )
  btn.click()
}

export const getIsFirefoxContentScript = (): boolean => {
  const w = (window as any).wrappedJSObject
  return typeof cloneInto === 'function' && w != null
}

const getDataUrlAsBytes = (
  dataUrl: string,
): { bytes: Uint8Array<ArrayBuffer>; mime: string } => {
  const commaIdx = dataUrl.indexOf(',')
  const header = dataUrl.slice(0, commaIdx)
  const payload = dataUrl.slice(commaIdx + 1)

  const mime = header.match(/^data:([^;,]+)/)?.[1] ?? 'application/octet-stream'
  const isBase64 = /;base64$/i.test(header)

  if (isBase64) {
    const bin = atob(payload)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    return { bytes, mime }
  }

  // percent-encoded text
  return { bytes: new TextEncoder().encode(decodeURIComponent(payload)), mime }
}

export const getDataUrlAsDataTransfer = async (
  dataUrl: string,
  filename: string,
): Promise<DataTransfer> => {
  const { bytes: rawBytes, mime } = getDataUrlAsBytes(dataUrl)

  const w = (window as any).wrappedJSObject
  const isFirefoxContentScript = getIsFirefoxContentScript()

  console.debug(
    `[WebExtension.integration] getDataUrlAsDataTransfer`,
    { filename },
    { isFirefoxContentScript },
  )

  // firefox is stricter with files
  if (isFirefoxContentScript) {
    const bytes = cloneInto!(rawBytes, window)
    const parts = cloneInto!([bytes], window)
    const options = cloneInto!({ type: mime }, window)
    const file = new w.File(parts, filename, options)
    const dt = new w.DataTransfer()
    dt.items.add(file)

    return dt
  } else {
    const file = new File([rawBytes], filename, { type: mime })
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
    { length: dataUrl.length, filename },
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

export const setAttr = async (
  selectorOrElem: string | HTMLElement,
  attrName: string,
  value: any,
): Promise<void> => {
  const elem =
    typeof selectorOrElem === 'string'
      ? await findElem<HTMLElement>(selectorOrElem)
      : selectorOrElem
  elem?.setAttribute(
    attrName,
    typeof value === 'string' ? value : value.toString(),
  )
}
