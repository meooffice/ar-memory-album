// Builds a MindAR .mind file inside the browser (web and the Android app use the same code).
// It uses MindAR's own Compiler, loaded through the importmap in index.html.
// The compiler needs WebGL, which every current phone and computer browser has.
const CORE_SPEC = 'mindar-image-core'

async function loadScaledCanvas(url, maxSide) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Photo download failed (${res.status})`)
  const bitmap = await createImageBitmap(await res.blob())
  // Smaller copies compile faster and use less memory; tracking does not need full resolution.
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const w = Math.max(1, Math.round(bitmap.width * scale))
  const h = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h)
  bitmap.close?.()
  return canvas
}

/**
 * @param {string[]} urls   photo URLs, in the order the targets must have (index 0, 1, 2 …)
 * @param {object} opts     maxSide, batchSize, onStage({stage, done, total, batch, batches}), onProgress(0..1)
 * @returns {Promise<ArrayBuffer>} contents of the .mind file
 */
export async function buildMindFile(urls, { maxSide = 800, batchSize = 4, onStage, onProgress } = {}) {
  if (!urls.length) throw new Error('No photos')
  const { Compiler } = await import(/* @vite-ignore */ CORE_SPEC)

  // Compiling in small batches keeps peak memory low, which matters on phones.
  // The batches are joined afterwards into one file.
  const batches = Math.ceil(urls.length / batchSize)
  const merged = []
  let loaded = 0
  for (let b = 0; b < batches; b++) {
    const slice = urls.slice(b * batchSize, (b + 1) * batchSize)
    const canvases = []
    for (const url of slice) {
      canvases.push(await loadScaledCanvas(url, maxSide))
      loaded += 1
      onStage?.({ stage: 'loading', done: loaded, total: urls.length, batch: b + 1, batches })
      onProgress?.((b + (canvases.length / slice.length) * 0.15) / batches)
    }
    onStage?.({ stage: 'compiling', done: loaded, total: urls.length, batch: b + 1, batches })
    const compiler = new Compiler()
    const data = await compiler.compileImageTargets(canvases, (p) => {
      onProgress?.((b + 0.15 + (p / 100) * 0.85) / batches)
    })
    merged.push(...data)
    for (const c of canvases) { c.width = 0; c.height = 0 } // release memory
  }

  const out = new Compiler()
  out.data = merged
  return out.exportData()
}
