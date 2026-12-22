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
