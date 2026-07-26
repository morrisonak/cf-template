import { createFileRoute } from '@tanstack/react-router'
import { getBucket } from '~/utils/cloudflare'
import { ApiError, handleApi } from '~/utils/api'

// Content types that are safe to render in the browser. Everything else is
// forced to download so user-uploaded HTML/SVG can't run scripts on this origin.
const INLINE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/gif',
  'image/webp',
  'image/avif',
  'application/pdf',
  'text/plain',
  'video/mp4',
  'video/webm',
  'audio/mpeg',
  'audio/ogg',
  'audio/wav',
])

// Only objects under this prefix (i.e. created via the upload endpoint) are
// reachable through this route — the rest of the bucket stays private.
function requireUploadKey(splat: string | undefined): string {
  const key = decodeURIComponent(splat || '')
  if (!key.startsWith('uploads/')) {
    throw new ApiError('File not found', 404)
  }
  return key
}

export const Route = createFileRoute('/api/files/$')({
  server: {
    handlers: {
      DELETE: ({ params }) =>
        handleApi(async () => {
          const bucket = getBucket()
          const key = requireUploadKey(params._splat)
          await bucket.delete(key)
          return Response.json({ success: true })
        }),
      GET: ({ params }) =>
        handleApi(async () => {
          const bucket = getBucket()
          const key = requireUploadKey(params._splat)

          const object = await bucket.get(key)
          if (!object) {
            throw new ApiError('File not found', 404)
          }

          const contentType = object.httpMetadata?.contentType || 'application/octet-stream'
          const fileName = key.split('/').pop() || 'download'
          const disposition = INLINE_TYPES.has(contentType) ? 'inline' : 'attachment'

          return new Response(object.body, {
            headers: {
              'Content-Type': contentType,
              'Content-Length': object.size.toString(),
              'Content-Disposition': `${disposition}; filename="${fileName.replace(/"/g, '')}"`,
              'X-Content-Type-Options': 'nosniff',
              'Cache-Control': 'public, max-age=31536000',
              ETag: object.httpEtag,
            },
          })
        }),
    },
  },
})
