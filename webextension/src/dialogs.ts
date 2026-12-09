let dialogHost: HTMLElement | null = null
let dialogContainer: HTMLElement | null = null

const ensureDialogRoot = (): HTMLElement => {
  if (dialogHost?.isConnected) return dialogContainer!

  dialogHost = document.createElement('div')
  dialogHost.style.cssText = `
    all: initial !important;
    position: fixed !important;
    top: 16px !important;
    left: 50% !important;
    transform: translateX(-50%) !important;
    z-index: 2147483647 !important;
  `

  const shadow = dialogHost.attachShadow({ mode: 'closed' })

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
    .dialog {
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
    .dialog .title {
      display: block;
      font-size: 75%;
      margin-bottom: 10px;
    }
    .dialog.show { opacity: 1; transform: none; }
  `

  dialogContainer = document.createElement('div')
  dialogContainer.className = 'container'

  shadow.append(style, dialogContainer)
  document.documentElement.append(dialogHost)
  return dialogContainer
}

export const showDialog = (
  message: string,
  onPrimaryAction: () => void,
  // onSecondaryAction: () => void,
  onTertiaryAction: () => void,
  opts?: {},
) => {
  console.debug(`[WebExtension.integration] Dialog.show`, message)

  const container = ensureDialogRoot()

  const dialogElem = document.createElement('div')
  dialogElem.className = `dialog`

  const closeDialog = () => {
    console.debug(`[WebExtension.integration] Dialog.close`)
    dialogElem.remove()
  }

  const titleElem = document.createElement('span')
  titleElem.className = 'title'
  titleElem.textContent = 'Mouthy'
  dialogElem.appendChild(titleElem)

  const contentElem = document.createElement('span')
  contentElem.className = 'content'
  contentElem.textContent = message
  dialogElem.appendChild(contentElem)

  dialogElem.appendChild(document.createElement('hr'))

  const primaryActionElem = document.createElement('button')
  primaryActionElem.className = 'primary'
  primaryActionElem.textContent = 'Yes'
  primaryActionElem.addEventListener('click', () => {
    closeDialog()
    onPrimaryAction()
  })
  dialogElem.appendChild(primaryActionElem)

  const onSecondaryAction = () => {
    closeDialog()
  }

  const secondaryActionElem = document.createElement('button')
  secondaryActionElem.className = 'secondary'
  secondaryActionElem.textContent = 'No'
  secondaryActionElem.addEventListener('click', onSecondaryAction)
  dialogElem.appendChild(secondaryActionElem)

  const onTertiaryActionClick = () => {
    closeDialog()
    onTertiaryAction()
  }

  dialogElem.appendChild(document.createElement('hr'))

  const tertiaryActionElem = document.createElement('button')
  tertiaryActionElem.className = 'secondary'
  tertiaryActionElem.textContent = 'No and clear any event data'
  tertiaryActionElem.addEventListener('click', onTertiaryActionClick)
  dialogElem.appendChild(tertiaryActionElem)

  container.append(dialogElem)

  requestAnimationFrame(() => dialogElem.classList.add('show'))
}
