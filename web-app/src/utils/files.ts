export const getImageUrlAsFile = async (
  url: string,
  filenameWithoutExt: string = 'my-file',
  ext?: string
): Promise<File> => {
  const resp = await fetch(url)
  const blob = await resp.blob()
  const extToUse = ext
    ? ext
    : // @ts-ignore
      url.split('?')[0].split('/').pop().split('.').pop()
  const filename = `${filenameWithoutExt}.${extToUse}`
  const file = new File([blob], filename, blob)
  return file
}

export const getFileAsDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    console.debug('getFileAsDataUrl', file)
    reader.readAsDataURL(file)
  })
}
