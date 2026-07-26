/**
 * Shared types for API responses, used by both route handlers and pages.
 */

export type Post = {
  id: number
  title: string
  content: string | null
  created_at: string
  updated_at: string
}

export type FileItem = {
  key: string
  size: number
  uploaded: string
  httpMetadata?: { contentType?: string }
}

export type Setting = {
  key: string
  value: string
}
