import { siteConfig } from '~/lib/site'

export function seo({
  title,
  description,
  keywords,
  image,
}: {
  title: string
  description?: string
  keywords?: string
  image?: string
}) {
  const tags = [
    { title },
    { name: 'description', content: description },
    { name: 'keywords', content: keywords },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    // A large-image card without an image renders broken previews
    { name: 'twitter:card', content: image ? 'summary_large_image' : 'summary' },
    { name: 'twitter:image', content: image },
    // Open Graph tags must use `property`, not `name`, or scrapers ignore them
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: siteConfig.name },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:image', content: image },
  ]

  return tags.filter((tag) => {
    if ('content' in tag) return !!tag.content
    return true
  })
}
