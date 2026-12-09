const DEFAULT_DURATION = 5_000

let toastHost: HTMLElement | null = null
let toastContainer: HTMLElement | null = null

const ensureToastRoot = (): HTMLElement => {
  if (toastHost?.isConnected) return toastContainer!

  toastHost = document.createElement('div')
  toastHost.style.cssText = `
    all: initial !important;
    position: fixed !important;
    top: 16px !important;
    right: 16px !important;
    z-index: 2147483647 !important;
  `

  const shadow = toastHost.attachShadow({ mode: 'closed' })

  const style = document.createElement('style')
  style.textContent = `
    :host { all: initial; }

    .container {
      display: flex;
      flex-direction: column;
      gap: 8px;
      font: 14px/1.4 system-ui, sans-serif;
      color: #fff;
    }
    .toast {
      background: #323232;
      border: 1px solid rgb(200, 200, 200);
      padding: 10px 14px;
      border-radius: 6px;
      box-shadow: 0 4px 12px rgba(0,0,0,.3);
      max-width: 320px;
      opacity: 0;
      transform: translateY(-8px);
      transition: opacity .2s, transform .2s;
    }
    .toast .title {
      display: block;
      font-size: 75%;
      margin-bottom: 10px;
    }
    .toast.show { opacity: 1; transform: none; }
    .toast.${NotificationType.Error} { background: #c62828; }
    .toast.${NotificationType.Success} { background: #2e7d32; }
  `

  toastContainer = document.createElement('div')
  toastContainer.className = 'container'

  shadow.append(style, toastContainer)
  document.documentElement.append(toastHost)
  return toastContainer
}

export enum NotificationType {
  Info = 'info',
  Error = 'error',
  Success = 'success',
}

export const showNotification = (
  message: string,
  {
    type,
    duration,
  }: {
    type?: NotificationType
    duration?: number
  },
) => {
  const container = ensureToastRoot()

  const toastElem = document.createElement('div')
  toastElem.className = `toast ${type || NotificationType.Info}`

  const titleElem = document.createElement('span')
  titleElem.className = 'title'
  titleElem.textContent = 'Mouthy'
  toastElem.appendChild(titleElem)

  const contentElem = document.createElement('span')
  contentElem.className = 'content'
  contentElem.textContent = message
  toastElem.appendChild(contentElem)

  container.append(toastElem)

  requestAnimationFrame(() => toastElem.classList.add('show'))

  setTimeout(() => {
    toastElem.classList.remove('show')
    toastElem.addEventListener('transitionend', () => toastElem.remove(), {
      once: true,
    })
  }, duration || DEFAULT_DURATION)
}
