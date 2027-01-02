import * as THREE from './three'

/**
 * Lean Texture Loader
 *
 * iOS counts ImageBitmaps toward a fixed canvas memory limit. Once a page goes over it they
 * come out black, and if it keeps growing the page is killed. GLTFLoader decodes every image
 * in a model at the same time as ImageBitmaps, so a large world goes straight over.
 *
 * This replaces that step: plain <img> elements (which the browser can release after upload),
 * decoded one at a time, and scaled down to `maxSize` when they are larger.
 */

let queue = Promise.resolve()

function readImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`image failed to load: ${url.slice(0, 80)}`))
    img.src = url
  })
}

async function shrink(img, type, maxSize) {
  const scale = maxSize / Math.max(img.naturalWidth, img.naturalHeight)
  if (!(scale < 1)) return img
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  const opaque = type === 'image/jpeg'
  // not toBlob: browsers put that off until the page is idle, which adds over a second per image
  const data = canvas.toDataURL(opaque ? 'image/jpeg' : 'image/png', 0.92)
  // hand the canvas memory back right away instead of waiting for garbage collection
  canvas.width = canvas.height = 0
  return data.length > 10 ? readImage(data) : img
}

export function loadLeanImage(url, maxSize = Infinity, type) {
  const job = queue.then(async () => {
    if (!type && maxSize < Infinity) type = (await (await fetch(url)).blob()).type
    return shrink(await readImage(url), type, maxSize)
  })
  queue = job.catch(() => {})
  return job
}

export class LeanTextureLoader extends THREE.Loader {
  constructor(manager, maxSize) {
    super(manager)
    this.maxSize = maxSize
  }

  load(url, onLoad, onProgress, onError) {
    loadLeanImage(url, this.maxSize).then(img => {
      const texture = new THREE.Texture(img)
      texture.needsUpdate = true
      onLoad(texture)
    }, onError)
  }
}
