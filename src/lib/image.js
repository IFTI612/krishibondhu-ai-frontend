// Browser-side image helpers (no dependencies).
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
    img.onerror = (e) => { URL.revokeObjectURL(url); reject(e) }
    img.src = url
  })
}

// Downscaled JPEG data URL, small enough to keep in sessionStorage.
export async function fileToDataUrl(file, max = 480) {
  const img = await loadImage(file)
  const scale = Math.min(1, max / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * scale)
  canvas.height = Math.round(img.height * scale)
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.7)
}

export const makeThumbnail = (file) => fileToDataUrl(file, 96).catch(() => null)

// Draws a simple leaf picture so the demo works without a real photo. The file name drives the mock result.
export function makeSampleFile(name, emoji, color) {
  const canvas = document.createElement('canvas')
  canvas.width = 480
  canvas.height = 360
  const ctx = canvas.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, 480, 360)
  g.addColorStop(0, color)
  g.addColorStop(1, '#1c1917')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 480, 360)
  ctx.font = '170px serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(emoji, 240, 190)
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(new File([blob], name, { type: 'image/png' })), 'image/png'))
}

// Blob (for example a voice recording) to a data URL, so it can be stored like a photo.
export const blobToDataUrl = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.onerror = () => reject(reader.error)
  reader.readAsDataURL(blob)
})
