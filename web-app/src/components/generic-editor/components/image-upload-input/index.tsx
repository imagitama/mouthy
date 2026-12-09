import React from 'react'
import FormHelperText from '@mui/material/FormHelperText'
import styled from '@emotion/styled'

import { EditableField, ImageUploadEditableField } from '@/editable-fields'

import ImageUploader from '@/components/image-uploader'
import { ClearButton } from '@/components/button'
import { GenericInputProps } from '../../types'

// const ImagePreview = styled.div`
//   display: flex;
//   align-items: center;
// `

import { useEffect, useState } from 'react'

function ImagePreview({
  value,
  editableField,
}: {
  value: File
  editableField: ImageUploadEditableField<any>
}) {
  const [src, setSrc] = useState<null | string>(null)

  useEffect(() => {
    // value can be a File/Blob (fresh upload) or a string URL (already saved)
    if (value instanceof Blob) {
      const objectUrl = URL.createObjectURL(value)
      setSrc(objectUrl)
      return () => URL.revokeObjectURL(objectUrl) // cleanup
    }
    setSrc(typeof value === 'string' ? value : null)
  }, [value])

  if (!src) return null

  return (
    <img
      src={src}
      alt="Preview"
      width={editableField.requiredWidth! / 2}
      height={editableField.requiredHeight! / 2}
      style={{ maxWidth: '100%', height: 'auto' }}
    />
  )
}

export default <TRecord extends Record<string, any>>({
  editableField,
  onChange,
  value,
  formFields,
}: GenericInputProps<
  File | null,
  TRecord,
  ImageUploadEditableField<TRecord>
>) => {
  return (
    <>
      {value ? (
        <>
          <ImagePreview value={value} editableField={editableField} />
          <ClearButton onClick={() => onChange(null)} />
        </>
      ) : (
        <>
          <ImageUploader
            onDone={(files) => {
              // console.debug(`GenericEditor.ImageUploadInput files`, { files })
              onChange(files[0])
            }}
            {...editableField}
            directoryPath={
              editableField.getDirectoryPath
                ? editableField.getDirectoryPath(formFields)
                : editableField.directoryPath
            }
          />
          <FormHelperText>
            {editableField.requiredWidth} x {editableField.requiredHeight}{' '}
            (recommended)
          </FormHelperText>
        </>
      )}
    </>
  )
}
