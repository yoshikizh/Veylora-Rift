// Resource tags contain only GLB/JPEG/MP3 data, never JavaScript. Keeping them
// separate from the readable bundle also allows running directly via file://.
export function readResources() {
  function read(id) {
    const element = document.getElementById('vr-' + id)
    if (!element) throw new Error('Missing embedded resource ' + id)
    const data = element.textContent
    element.remove()
    return data
  }
  return {
    models: [0, 1].map(read),
    rocks: [2, 3, 4].map(read),
    cabin: [5, 6, 7].map(read),
    infallSound: read(8)
  }
}
