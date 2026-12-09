import React, { useState, useCallback, useRef, useEffect } from 'react'
import { makeStyles } from '@mui/styles'
import { useDropzone } from 'react-dropzone'
import ReactCrop, { Crop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import CheckIcon from '@mui/icons-material/Check'
import PhotoIcon from '@mui/icons-material/Photo'

import { handleError } from '@/error-handling'

import FormControls from '@/components/form-controls'
import Button from '@/components/button'

const useStyles = makeStyles({
  root: {},
  dropzone: {
    border: '2px dashed rgba(255, 255, 255, 0.3)',
    borderRadius: '3px',
    padding: '2rem 0',
    textAlign: 'center',
    fontSize: '125%',
    fontWeight: 'bold',
    cursor: 'pointer',
    background: 'rgba(255, 255, 255, 0.1)',
  },
  draggingFile: {
    animation: '500ms $pulse infinite alternate',
  },
  cropper: {
    border: '2px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '3px',
    padding: '1rem',
    background: 'rgba(255, 255, 255, 0.1)',
  },
  '@keyframes pulse': {
    from: {
      backgroundColor: 'rgba(255, 255, 255, 0)',
    },
    to: {
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
  },
  message: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    '& > svg': {
      marginRight: '0.5rem',
    },
  },
})

const cropImageToBlob = async (
  image: HTMLImageElement,
  cropSettings: Crop,
  requiredWidth?: number,
  requiredHeight?: number
): Promise<Blob> => {
  return new Promise((resolve) => {
    // if (cropSettings.width === undefined || cropSettings.height === undefined) {
    //   throw new Error("Cannot crop image to blob without width and height");
    // }
    // if (cropSettings.x === undefined || cropSettings.y === undefined) {
    //   throw new Error("Cannot crop image to blob without x,y");
    // }

    let outWidth = image.naturalWidth
    let outHeight = image.naturalHeight

    if (
      cropSettings.width !== undefined &&
      cropSettings.height !== undefined &&
      cropSettings.x !== undefined &&
      cropSettings.y !== undefined
    ) {
      const scaleX = image.naturalWidth / image.width
      const scaleY = image.naturalHeight / image.height

      // source rect in natural pixels
      const sx = cropSettings.x * scaleX
      const sy = cropSettings.y * scaleY
      const sw = cropSettings.width * scaleX
      const sh = cropSettings.height * scaleY

      // output size: exact required size if given, otherwise the natural crop size
      outWidth = requiredWidth ?? Math.round(sw)
      outHeight = requiredHeight ?? Math.round(sh)
    }

    const canvas = document.createElement('canvas')
    canvas.width = outWidth
    canvas.height = outHeight

    const ctx = canvas.getContext('2d')

    if (!ctx) {
      throw new Error('Cannot crop image without a 2D context')
    }

    // better resampling quality when downscaling from a large source
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'

    if (
      cropSettings.width !== undefined &&
      cropSettings.height !== undefined &&
      cropSettings.x !== undefined &&
      cropSettings.y !== undefined
    ) {
      const scaleX = image.naturalWidth / image.width
      const scaleY = image.naturalHeight / image.height

      // source rect in natural pixels
      const sx = cropSettings.x * scaleX
      const sy = cropSettings.y * scaleY
      const sw = cropSettings.width * scaleX
      const sh = cropSettings.height * scaleY

      // // output size: exact required size if given, otherwise the natural crop size
      // outWidth = requiredWidth ?? Math.round(sw);
      // outHeight = requiredHeight ?? Math.round(sh);

      ctx.drawImage(image, sx, sy, sw, sh, 0, 0, outWidth, outHeight)
    } else {
      ctx.drawImage(image, 0, 0)
    }

    console.debug('cropImageToBlob', {
      requiredWidth,
      requiredHeight,
      image: {
        naturalWidth: image.naturalWidth,
        naturalHeight: image.naturalHeight,
        width: image.width,
        height: image.height,
      },
      outWidth,
      outHeight,
      cropSettings,
    })

    canvas.toBlob((blob) => {
      if (!blob) {
        throw new Error(
          'Cannot crop image to blob: failed to convert canvas to blob'
        )
      }
      resolve(blob)
    })
  })
}

const Cropper = ({
  imageUrl,
  onDoneCropping,
  onCancel,
  requiredWidth = undefined,
  requiredHeight = undefined,
}: {
  imageUrl: string
  onDoneCropping: (image: HTMLImageElement, crop: Crop) => void
  onCancel: () => void
  requiredWidth?: number
  requiredHeight?: number
}) => {
  const imageRef = useRef<HTMLImageElement>()
  const throttleTimeoutRef = useRef<NodeJS.Timeout>()
  const onImageLoadedTimeoutRef = useRef<NodeJS.Timeout>()
  const aspect =
    requiredWidth && requiredHeight ? requiredWidth / requiredHeight : undefined
  const [crop, setCrop] = useState<Crop>({
    aspect,
  })
  const classes = useStyles()

  useEffect(() => {
    if (!requiredWidth) {
      setCrop({
        aspect: undefined,
      })
    }
  }, [requiredWidth, requiredHeight])

  useEffect(() => {
    // console.debug(`ImageUploader.Cropper.mount`, {
    //   imageUrl,
    //   requiredWidth,
    //   requiredHeight,
    // })

    return () => {
      if (throttleTimeoutRef.current) {
        clearTimeout(throttleTimeoutRef.current)
      }
      if (onImageLoadedTimeoutRef.current) {
        clearTimeout(onImageLoadedTimeoutRef.current)
      }
    }
  }, [])

  const onCrop = (newCrop: Crop) => {
    // console.debug(`ImageUploader.Cropper.onCrop`, { oldCrop: crop, newCrop })
    if (throttleTimeoutRef.current) {
      clearTimeout(throttleTimeoutRef.current)
    }
    throttleTimeoutRef.current = setTimeout(
      () => setCrop((currentVal) => ({ ...currentVal, ...newCrop })),
      1
    )
  }

  return (
    <div className={classes.cropper}>
      <ReactCrop
        src={imageUrl}
        onChange={(newCrop) => onCrop(newCrop)}
        ruleOfThirds
        onImageLoaded={(img) => {
          imageRef.current = img
          img.crossOrigin = 'anonymous'

          onImageLoadedTimeoutRef.current = setTimeout(() => {
            // ratio of displayed size to real size (<= 1 for large images)
            const scaleX = img.width / img.naturalWidth
            const scaleY = img.height / img.naturalHeight

            // work in NATURAL pixels
            let w = img.naturalWidth
            let h = img.naturalHeight

            if (aspect) {
              if (w / h > aspect) w = h * aspect
              else h = w / aspect
            }

            const initialWidth = w * scaleX
            const initialHeight = h * scaleY

            console.debug('ImageUploader.onImageLoaded', {
              imageScaledWidth: img.width,
              imageScaledHeight: img.height,
              imageNatWidth: img.naturalWidth,
              imageNatHeight: img.naturalHeight,
              requiredWidth,
              requiredHeight,
              initialWidth,
              initialHeight,
            })

            // convert to DISPLAY pixels for ReactCrop
            setCrop((c) => ({
              ...c,
              unit: 'px',
              x: 0,
              y: 0,
              width: initialWidth,
              height: initialHeight,
            }))
          }, 50)

          return false // tell ReactCrop not to apply its own default crop
        }}
        crop={crop}
      />
      <FormControls>
        <Button
          onClick={() => {
            if (!imageRef.current) {
              throw new Error('Cannot call onDone callback without an image')
            }
            onDoneCropping(imageRef.current, crop)
          }}
          icon={<CheckIcon />}>
          Done
        </Button>{' '}
        <Button onClick={onCancel} color="secondary">
          Cancel
        </Button>
      </FormControls>
    </div>
  )
}

interface ImageInfo {
  url: string
  base64: string
  width: number
  height: number
}

const getImageInfo = async (file: File): Promise<ImageInfo> => {
  // console.debug(`ImageUploader.getImageInfo`, { file })

  return new Promise((resolve, reject) => {
    const imageUrl = URL.createObjectURL(file)

    const i = new Image()

    i.onload = () => {
      console.debug(`ImageUploader.getImageInfo.img.onload`, { i, file })

      let reader = new FileReader()
      reader.readAsDataURL(file)

      reader.onload = () => {
        // console.debug(`ImageUploader.getImageInfo.reader.onload`, {
        //   result: reader.result,
        // })

        if (reader.result === null) {
          reject(new Error('Result is null'))
          return
        }

        resolve({
          url: imageUrl,
          width: i.width,
          height: i.height,
          base64: reader.result.toString(),
        })
      }
    }

    i.src = imageUrl
  })
}

export interface ImageUploaderConfig {
  bucketName: string
  directoryPath?: string
  requiredWidth?: number
  requiredHeight?: number
  allowedMimeTypes?: string[]
  maxSizeBytes?: number
  allowMultiple?: boolean
  allowCropping?: boolean
  // for sync with gumroad
  preloadImageUrl?: string
  preloadFile?: File
  allowAnyDimension?: boolean
}

export interface ImageUploaderProps extends ImageUploaderConfig {
  onDone: (files: File[]) => void
  onCancel?: () => void
  resetOnDone?: boolean
  clickToOpen?: boolean
  children?: any // (props: { triggerOpen: () => void }) => React.ReactElement
}

class FileTooLargeError extends Error {}

const ImageUploader = ({
  onDone,
  onCancel = undefined,
  bucketName,
  directoryPath = '', // root
  requiredWidth = undefined,
  requiredHeight = undefined,
  maxSizeBytes = undefined,
  allowedMimeTypes = ['image/png', 'image/jpeg', 'image/webp'],
  allowMultiple = false,
  allowCropping = true,
  preloadImageUrl = undefined,
  preloadFile = undefined,
  resetOnDone = false,
  children,
  clickToOpen = true,
  allowAnyDimension = false,
}: ImageUploaderProps) => {
  if (!onDone) {
    throw new Error('Need a onDone')
  }
  // if (!bucketName) {
  //   throw new Error('Need a bucket name')
  // }
  if (allowCropping && allowMultiple) {
    throw new Error('Cannot allow cropping and multiple files yet')
  }

  const selectedFileRef = useRef<File | null>(preloadFile || null)
  const [imageUrlToCrop, setImageUrlToCrop] = useState<string | null>(
    preloadImageUrl || null
  )
  const classes = useStyles()
  const [lastCustomError, setLastCustomError] = useState<Error | null>(null)
  const [isAllowingAnyDimension, setIsAllowingAnyDimension] = useState(false)

  const onClickAllowAnyDimension = () => setIsAllowingAnyDimension(true)

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    // console.debug(`ImageUploader.onDrop`, { files: acceptedFiles })

    if (!acceptedFiles.length) {
      // no error here as it should be caught by onDropRejected
      console.warn('Accepted files is empty')
      return
    }

    if (allowCropping) {
      const file = acceptedFiles[0]
      selectedFileRef.current = file
      const imageInfo = await getImageInfo(file)
      console.debug(`ImageUploader.onDrop.imageinfo`, { imageInfo })
      setImageUrlToCrop(imageInfo.url)
    } else {
      const results: File[] = []

      console.debug(`Multi-upload of ${acceptedFiles.length} files`)

      for (const acceptedFile of acceptedFiles) {
        console.debug(`Uploading file "${acceptedFile.name}"...`)

        results.push(acceptedFile)
      }

      console.debug(`All files have been uploaded`)

      if (resetOnDone) {
        reset()
      }

      onDone(results)
    }
  }, [])
  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    multiple: allowMultiple,
    onDrop,
    maxSize: maxSizeBytes,
    accept: allowedMimeTypes,
    noClick: !clickToOpen,
    onDropRejected: (fileRejections) => {
      console.error('Drop rejected', fileRejections)
      const firstRejection = fileRejections[0]
      const firstError = firstRejection.errors[0]

      switch (firstError.code) {
        case 'file-too-large':
          const error = new FileTooLargeError(
            `Drop rejected: ${firstError.message}`
          )
          // error.sizeBytes = firstRejection.file.size;
          // error.maxSizeBytes = maxSizeBytes;
          setLastCustomError(error)
          break
        default:
          setLastCustomError(new Error('Drop rejected'))
      }
    },
  })

  const onDoneCropping = async (
    image: HTMLImageElement,
    cropSettings: Crop
  ): Promise<void> => {
    try {
      console.debug(`ImageUploader.onDoneCropping`, {
        crop: cropSettings,
        requiredWidth,
        requiredHeight,
      })

      const blob = await cropImageToBlob(
        image,
        cropSettings,
        isAllowingAnyDimension ? undefined : requiredWidth,
        isAllowingAnyDimension ? undefined : requiredHeight
      )

      const fileNameWithExt = selectedFileRef.current
        ? selectedFileRef.current.name
        : 'cropped.png'

      const fileToUpload = new File([blob], fileNameWithExt, {
        type: 'image/png',
      })

      onDone([fileToUpload])
    } catch (err) {
      console.error(err)
      handleError(err)

      setLastCustomError(err as Error)
    }
  }

  const reset = () => {
    setImageUrlToCrop(null)
    selectedFileRef.current = null

    if (onCancel) {
      onCancel()
    }
  }

  if (imageUrlToCrop) {
    return (
      <>
        <Cropper
          imageUrl={imageUrlToCrop}
          onDoneCropping={onDoneCropping}
          onCancel={() => reset()}
          requiredWidth={isAllowingAnyDimension ? undefined : requiredWidth}
          requiredHeight={isAllowingAnyDimension ? undefined : requiredHeight}
        />
        {allowAnyDimension && (
          <div>
            <br />
            <Button color="secondary" onClick={onClickAllowAnyDimension}>
              My image is not a movie poster size (not recommended)
            </Button>
          </div>
        )}
      </>
    )
  }

  return (
    <div className={classes.root}>
      <div
        {...getRootProps()}
        className={`${children ? '' : classes.dropzone} ${
          isDragActive ? `${classes.dropzone} ${classes.draggingFile}` : ''
        }`}>
        <input {...getInputProps()} />
        <div className={classes.message}>
          {isDragActive ? (
            <>Drop your image here!</>
          ) : children ? (
            React.createElement(children, { triggerOpen: open })
          ) : (
            <>
              <PhotoIcon /> Drag and drop your image{allowMultiple ? 's' : ''}{' '}
              here or click here
            </>
          )}
        </div>
      </div>
      {onCancel && (
        <FormControls>
          <Button color="secondary" onClick={onCancel}>
            Cancel
          </Button>
        </FormControls>
      )}
    </div>
  )
}

export default ImageUploader
