// glTF reuses sampler inputs between bones and even between clips.
// Never shift a shared input in place. Keep the authored timing within a clip.
export function startAtZero(clip) {
  const start = Math.min(...clip.tracks.map(track => track.times[0]))
  if (start !== 0) {
    for (const track of clip.tracks) {
      track.times = track.times.map(time => time - start)
    }
  }
  clip.resetDuration()
  return clip
}

// Walk and run both start on the right heel. Preserve that contact when
// changing tempo, even though their baked cycles have different lengths.
export function playAction(previous, next, fade, rate = 1) {
  const gait = action => action && ['Walk','Run'].includes(action.getClip().name)
  const phase = gait(previous) && gait(next) ? previous.time / previous.getClip().duration : 0
  if (previous && previous !== next) previous.fadeOut(fade)
  next.reset().setEffectiveTimeScale(rate).setEffectiveWeight(1)
  next.time = phase * next.getClip().duration
  if (previous && previous !== next) next.fadeIn(fade)
  next.play()
}
