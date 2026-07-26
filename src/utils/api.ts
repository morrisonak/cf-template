/**
 * Small helpers shared by all API route handlers.
 */

/** Throw inside a handler to return a specific status + message to the client. */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number = 400,
  ) {
    super(message)
  }
}

/**
 * Run a handler body with consistent error handling:
 * - ApiError -> its status with { error } JSON
 * - anything else -> 500 with a generic message (details go to the Worker logs)
 *
 * Usage: `GET: ({ request }) => handleApi(async () => { ... })`
 */
export async function handleApi(fn: () => Promise<Response> | Response): Promise<Response> {
  try {
    return await fn()
  } catch (error) {
    if (error instanceof ApiError) {
      return Response.json({ error: error.message }, { status: error.status })
    }
    console.error('Unhandled API error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/** Parse a JSON request body, returning a 400 (not a 500) when it is malformed. */
export async function readJson(request: Request): Promise<Record<string, unknown>> {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    throw new ApiError('Invalid JSON body')
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new ApiError('Request body must be a JSON object')
  }
  return body as Record<string, unknown>
}

/** Require a non-empty trimmed string field, with an optional length cap. */
export function requireString(value: unknown, field: string, maxLength = 10_000): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new ApiError(`${field} is required`)
  }
  if (value.length > maxLength) {
    throw new ApiError(`${field} must be at most ${maxLength} characters`)
  }
  return value.trim()
}

/** Accept a string or undefined/null; reject other types. */
export function optionalString(value: unknown, field: string, maxLength = 10_000): string | null {
  if (value === undefined || value === null) return null
  if (typeof value !== 'string') {
    throw new ApiError(`${field} must be a string`)
  }
  if (value.length > maxLength) {
    throw new ApiError(`${field} must be at most ${maxLength} characters`)
  }
  return value
}

/** Require a positive integer (accepts numeric strings, e.g. query params). */
export function requireId(value: unknown, field = 'id'): number {
  const id = typeof value === 'string' ? Number(value) : value
  if (typeof id !== 'number' || !Number.isInteger(id) || id <= 0) {
    throw new ApiError(`${field} must be a positive integer`)
  }
  return id
}
