export interface YouTubeVideo {
  id: string
  // Shorts are portrait, so the player is sized differently
  isShort: boolean
}

// Reads the video from a watch, youtu.be, shorts or embed link, or null if it isn't one
export const parseYouTubeUrl = (link: string): YouTubeVideo | null => {
  let url: URL
  try {
    url = new URL(link)
  } catch {
    return null
  }

  const host = url.hostname.replace(/^(www|m)\./, '')
  const [first, second] = url.pathname.split('/').filter(Boolean)

  if (host === 'youtu.be' && first) return { id: first, isShort: false }
  if (host !== 'youtube.com' && host !== 'youtube-nocookie.com') return null

  if (first === 'watch') {
    const id = url.searchParams.get('v')
    return id ? { id, isShort: false } : null
  }
  if ((first === 'shorts' || first === 'embed') && second) {
    return { id: second, isShort: first === 'shorts' }
  }

  return null
}

// The privacy-enhanced player sets no cookies until the visitor plays the video.
// With the page's origin, it also takes commands from the page's own buttons
export const youTubeEmbedUrl = (id: string, origin?: string) => {
  const params = new URLSearchParams({ autoplay: '1', rel: '0' })
  if (origin) {
    params.set('enablejsapi', '1')
    params.set('origin', origin)
  }
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?${params}`
}

// YouTube's own still for a video. The high quality one always exists, unlike
// the full-size one, and is cropped to fit by the frame it's shown in
export const youTubeThumbnailUrl = (id: string) =>
  `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`
