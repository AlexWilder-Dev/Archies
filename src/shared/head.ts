// The <head> tags for one prerendered page.

import { INDEXABLE } from './sites'

export interface HeadInput {
  title: string
  description: string
  url: string
  siteName: string
  image: string
  imageAlt: string
  jsonLd?: object[]
  /** a moved page: send browsers on and keep it out of search results */
  redirectTo?: string
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function headTags(h: HeadInput) {
  const t = esc(h.title)
  const d = esc(h.description)
  const lines = [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}" />`,
    `<link rel="canonical" href="${h.url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(h.siteName)}" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:url" content="${h.url}" />`,
    `<meta property="og:image" content="${h.image}" />`,
    `<meta property="og:image:secure_url" content="${h.image}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(h.imageAlt)}" />`,
    `<meta property="og:locale" content="en_GB" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${t}" />`,
    `<meta name="twitter:description" content="${d}" />`,
    `<meta name="twitter:image" content="${h.image}" />`,
    `<meta name="twitter:image:alt" content="${esc(h.imageAlt)}" />`,
    // let search results show the large photo and the full description
    ...(h.redirectTo
      ? [`<meta name="robots" content="noindex" />`, `<meta http-equiv="refresh" content="0; url=${h.redirectTo}" />`]
      : INDEXABLE
        ? [`<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`]
        : [`<meta name="robots" content="noindex" />`]),
    ...(h.jsonLd ?? []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ]
  return lines.join('\n    ')
}
