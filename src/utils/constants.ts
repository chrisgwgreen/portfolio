export const EYE_SIZE = 2.5

export const SITE_NAME = 'GWGreen Ltd.'

// The person behind the site, for search engines and AI tools. Check it's how you want to be named
export const AUTHOR_NAME = 'Chris Green'

// Where the site is served, to turn paths into the absolute URLs that
// link previews, the sitemap and structured data need
export const SITE_URL = (
  process.env.SITE_URL || 'https://gwgreenltd-f6324.web.app'
).replace(/\/$/, '')
