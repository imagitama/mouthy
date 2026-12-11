import React, { useState } from 'react'
import Button, { ButtonProps } from '../button'
import Dialog, { DialogProps } from '../dialog'

import { Delete as DeleteIcon } from '@/icons'
import FormControls from '../form-controls'

type Props = {
  dialog:
    | React.ReactElement<{ close?: () => void }>
    | ((args: { close: () => void }) => React.ReactNode)
  dialogProps?: DialogProps
} & ButtonProps

function renderDialog(dialog: Props['dialog'], close: () => void) {
  if (React.isValidElement(dialog)) {
    return React.cloneElement(dialog, { close })
  }
  // must call it as a function here to avoid re-mounting constantly (like with text inputs)
  return dialog({ close })
}

const DialogButton = (props: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const buttonProps = {
    ...props,
    dialog: undefined,
  }
  return (
    <>
      {isOpen && (
        <Dialog
          onClose={() => setIsOpen(false)}
          {...(buttonProps.dialogProps || {})}>
          {renderDialog(props.dialog, () => setIsOpen(false))}
        </Dialog>
      )}
      <Button onClick={() => setIsOpen(!isOpen)} {...buttonProps} />
    </>
  )
}

export const DeleteDialogButton = (props: Omit<Props, 'dialog'>) => (
  <DialogButton
    dialog={({ close }) => (
      <>
        Are you sure you want to delete?
        <FormControls>
          <Button icon={<DeleteIcon />} onClick={props.onClick}>
            Delete
          </Button>
          <Button onClick={close} color="secondary">
            Cancel
          </Button>
        </FormControls>
      </>
    )}
    icon={<DeleteIcon />}
    color="secondary"
    {...props}
  />
)

export default DialogButton
