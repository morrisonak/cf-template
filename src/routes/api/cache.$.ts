import { createFileRoute } from '@tanstack/react-router'
import { getKV } from '~/utils/cloudflare'
import { ApiError, handleApi } from '~/utils/api'

function requireCacheKey(splat: string | undefined): string {
  const key = decodeURIComponent(splat || '').trim()
  if (!key || key.length > 128) {
    throw new ApiError('Cache key required (max 128 characters)')
  }
  return key
}

export const Route = createFileRoute('/api/cache/$')({
  server: {
    handlers: {
      GET: ({ params }) =>
        handleApi(async () => {
          const kv = getKV()
          const cacheKey = `cache:${requireCacheKey(params._splat)}`

          const cached = await kv.get(cacheKey)
          if (cached) {
            return Response.json({ value: cached, fromCache: true })
          }

          const computed = `Computed at ${new Date().toISOString()}`
          await kv.put(cacheKey, computed, { expirationTtl: 60 })
          return Response.json({ value: computed, fromCache: false })
        }),
      DELETE: ({ params }) =>
        handleApi(async () => {
          const kv = getKV()
          const cacheKey = `cache:${requireCacheKey(params._splat)}`
          await kv.delete(cacheKey)
          return Response.json({ cleared: true })
        }),
    },
  },
})
