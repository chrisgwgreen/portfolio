// The natural size of an image file, so logos can be balanced by area.
// Falls back to a wide default if the browser can't tell, e.g. some SVGs
export const getImageSize = (file: File) =>
  new Promise<{ width: number; height: number }>(resolve => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      resolve({ width: image.naturalWidth || 200, height: image.naturalHeight || 100 })
      URL.revokeObjectURL(url)
    }
    image.onerror = () => {
      resolve({ width: 200, height: 100 })
      URL.revokeObjectURL(url)
    }
    image.src = url
  })
