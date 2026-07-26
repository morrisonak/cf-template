import { createFileRoute } from '@tanstack/react-router'
import { getBucket } from '~/utils/cloudflare'
import { ApiError, handleApi } from '~/utils/api'

export const Route = createFileRoute('/api/files/upload')({
  server: {
    handlers: {
      POST: ({ request }) =>
        handleApi(async () => {
          const bucket = getBucket()
          const formData = await request.formData().catch(() => {
            throw new ApiError('Expected multipart form data')
          })
          const file = formData.get('file')

          if (!(file instanceof File)) {
            throw new ApiError('No file provided')
          }

          // Validate file size (10MB max)
          const maxSize = 10 * 1024 * 1024
          if (file.size > maxSize) {
            throw new ApiError('File too large (max 10MB)')
          }

          const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_') || 'file'
          const key = `uploads/${Date.now()}-${safeName}`

          await bucket.put(key, file.stream(), {
            httpMetadata: {
              contentType: file.type || 'application/octet-stream',
            },
          })

          return Response.json({
            key,
            name: file.name,
            size: file.size,
            type: file.type,
          }, { status: 201 })
        }),
    },
  },
})
