export const MB = 1024 * 1024
// Change these two numbers and every check and every text (Telugu and English) follows.
export const MAX_VIDEO_SECONDS = 60
export const MAX_VIDEO_MB = 50
export const ext = (f) => (f.name.split('.').pop() || '').toLowerCase()

export function readAspect(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => { resolve(img.naturalHeight / img.naturalWidth); URL.revokeObjectURL(url) }
    img.onerror = () => { resolve(null); URL.revokeObjectURL(url) }
    img.src = url
  })
}

// Return an error message, or null when the file is fine.
export function checkPhoto(file, t) {
  if (!['jpg', 'jpeg', 'png'].includes(ext(file))) return `${t('wrongType')} ${file.name}`
  if (file.size > 10 * MB) return `${t('fileTooBig')} ${file.name}`
  return null
}
export function checkVideo(file, t) {
  if (ext(file) !== 'mp4') return `${t('wrongType')} ${file.name}`
  if (file.size > MAX_VIDEO_MB * MB) return `${t('fileTooBig')} ${file.name}`
  return null
}

// Reads the video's length without uploading it. Returns null when the browser cannot read it.
export function readDuration(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const v = document.createElement('video')
    const done = (value) => { URL.revokeObjectURL(url); v.removeAttribute('src'); v.load(); resolve(value) }
    v.preload = 'metadata'
    v.onloadedmetadata = () => done(Number.isFinite(v.duration) ? v.duration : null)
    v.onerror = () => done(null)
    v.src = url
  })
}

// Error message when the video is longer than the limit (1 second of grace for rounding), otherwise null.
export async function checkVideoDuration(file, t) {
  const d = await readDuration(file)
  if (d !== null && d >= MAX_VIDEO_SECONDS + 1) {
    return `${t('videoTooLong')} ${file.name} (${Math.round(d)} s)`
  }
  return null
}
