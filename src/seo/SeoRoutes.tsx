import { Helmet } from 'react-helmet-async'
import { Navigate, Route, Routes } from 'react-router-dom'
import type { PageMeta } from '../data/content'
import { pages } from '../data/content'
import { SITE } from '../theme'

function PageHead({ page }: { page: PageMeta }) {
  const canonical = `${SITE.url}${page.path === '/' ? '' : page.path}`

  return (
    <Helmet prioritizeSeoTags>
      <title>{page.seoTitle}</title>
      <meta name="description" content={page.seoDescription} />
      <link rel="canonical" href={canonical} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE.title} />
      <meta property="og:title" content={page.seoTitle} />
      <meta property="og:description" content={page.seoDescription} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={`${SITE.url}${SITE.ogImage}`} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="The Hunter's Grimoire — portfolio of Rajkumar Gehlot" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={page.seoTitle} />
      <meta name="twitter:description" content={page.seoDescription} />
      <meta name="twitter:image" content={`${SITE.url}${SITE.ogImage}`} />
    </Helmet>
  )
}

/**
 * The router's only job is metadata and deep-link resolution — the book itself
 * keeps all twelve leaves mounted so StPageFlip can animate between them.
 * Matching a route here is what tells <BookShell /> which leaf to turn to.
 */
export function SeoRoutes() {
  return (
    <Routes>
      {pages.map((page) => (
        <Route key={page.id} path={page.path} element={<PageHead page={page} />} />
      ))}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
