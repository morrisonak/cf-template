import { createFileRoute } from '@tanstack/react-router'
import { getBucket } from '~/utils/cloudflare'
import { handleApi } from '~/utils/api'
import type { FileItem } from '~/types'

export const Route = createFileRoute('/api/files/list')({
  server: {
    handlers: {
      GET: () =>
        handleApi(async () => {
          const bucket = getBucket()
          const files: FileItem[] = []

          // R2 returns at most 1000 objects per call — follow the cursor
          let cursor: string | undefined
          do {
            const listed = await bucket.list({ prefix: 'uploads/', cursor })
            for (const obj of listed.objects) {
              files.push({
                key: obj.key,
                size: obj.size,
                uploaded: obj.uploaded.toISOString(),
                httpMetadata: obj.httpMetadata
                  ? { contentType: obj.httpMetadata.contentType }
                  : undefined,
              })
            }
            cursor = listed.truncated ? listed.cursor : undefined
          } while (cursor)

          return Response.json(files)
        }),
    },
  },
})
