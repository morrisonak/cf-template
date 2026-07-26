import { createFileRoute } from '@tanstack/react-router'
import { getKV } from '~/utils/cloudflare'
import { ApiError, handleApi, readJson, requireString } from '~/utils/api'
import type { Setting } from '~/types'

const PREFIX = 'setting:'
// KV metadata is capped at 1024 bytes, so keep values comfortably below that.
// This lets list() return values directly instead of one get() per key.
const MAX_KEY_LENGTH = 128
const MAX_VALUE_LENGTH = 500

export const Route = createFileRoute('/api/settings')({
  server: {
    handlers: {
      GET: () =>
        handleApi(async () => {
          const kv = getKV()
          const settings: Setting[] = []

          // KV returns at most 1000 keys per call — follow the cursor
          let cursor: string | undefined
          do {
            const list = await kv.list<{ value?: string }>({ prefix: PREFIX, cursor })
            for (const key of list.keys) {
              settings.push({
                key: key.name.slice(PREFIX.length),
                // Value is stored in metadata; fall back to a get() for entries
                // written before this optimization existed
                value: key.metadata?.value ?? (await kv.get(key.name)) ?? '',
              })
            }
            cursor = list.list_complete ? undefined : list.cursor
          } while (cursor)

          return Response.json(settings)
        }),
      POST: ({ request }) =>
        handleApi(async () => {
          const kv = getKV()
          const body = await readJson(request)
          const key = requireString(body.key, 'key', MAX_KEY_LENGTH)
          const value = requireString(body.value, 'value', MAX_VALUE_LENGTH)
          await kv.put(`${PREFIX}${key}`, value, { metadata: { value } })
          return Response.json({ key, value }, { status: 201 })
        }),
      DELETE: ({ request }) =>
        handleApi(async () => {
          const kv = getKV()
          const url = new URL(request.url)
          const key = url.searchParams.get('key')
          if (!key) {
            throw new ApiError('Key required')
          }
          await kv.delete(`${PREFIX}${key}`)
          return Response.json({ deleted: true })
        }),
    },
  },
})
