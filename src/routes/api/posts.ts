import { createFileRoute } from '@tanstack/react-router'
import { getDB } from '~/utils/cloudflare'
import { ApiError, handleApi, optionalString, readJson, requireId, requireString } from '~/utils/api'

const MAX_POSTS = 100

export const Route = createFileRoute('/api/posts')({
  server: {
    handlers: {
      GET: () =>
        handleApi(async () => {
          const db = getDB()
          const result = await db
            .prepare('SELECT * FROM posts ORDER BY created_at DESC LIMIT ?')
            .bind(MAX_POSTS)
            .all()
          return Response.json(result.results)
        }),
      POST: ({ request }) =>
        handleApi(async () => {
          const db = getDB()
          const body = await readJson(request)
          const title = requireString(body.title, 'title', 200)
          const content = optionalString(body.content, 'content')
          const result = await db
            .prepare('INSERT INTO posts (title, content) VALUES (?, ?) RETURNING *')
            .bind(title, content)
            .first()
          return Response.json(result, { status: 201 })
        }),
      PUT: ({ request }) =>
        handleApi(async () => {
          const db = getDB()
          const body = await readJson(request)
          const id = requireId(body.id)

          // Only update fields present in the body
          const updates: string[] = []
          const values: (string | null)[] = []
          if (body.title !== undefined) {
            updates.push('title = ?')
            values.push(requireString(body.title, 'title', 200))
          }
          if (body.content !== undefined) {
            updates.push('content = ?')
            values.push(optionalString(body.content, 'content'))
          }
          if (updates.length === 0) {
            throw new ApiError('Nothing to update: provide title and/or content')
          }

          const result = await db
            .prepare(
              `UPDATE posts SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *`,
            )
            .bind(...values, id)
            .first()
          if (!result) {
            throw new ApiError('Post not found', 404)
          }
          return Response.json(result)
        }),
      DELETE: ({ request }) =>
        handleApi(async () => {
          const db = getDB()
          const url = new URL(request.url)
          const id = requireId(url.searchParams.get('id') ?? undefined)
          await db.prepare('DELETE FROM posts WHERE id = ?').bind(id).run()
          return Response.json({ success: true })
        }),
    },
  },
})
