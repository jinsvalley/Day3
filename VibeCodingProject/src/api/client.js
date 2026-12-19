let csrfToken = null
let csrfRequest = null

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

async function getCsrfToken() {
  if (csrfToken) return csrfToken
  if (!csrfRequest) {
    csrfRequest = fetch('/api/auth/csrf', { credentials: 'same-origin' })
      .then(async (response) => {
        const payload = await response.json()
        if (!response.ok) throw new ApiError(payload.error ?? '보안 토큰을 가져오지 못했습니다.', response.status)
        csrfToken = payload.csrfToken
        return csrfToken
      })
      .finally(() => {
        csrfRequest = null
      })
  }
  return csrfRequest
}

export function updateCsrfToken(token) {
  csrfToken = token
}

export async function apiRequest(path, { method = 'GET', body, headers = {} } = {}) {
  const requestHeaders = new Headers(headers)
  const hasBody = body !== undefined
  const upperMethod = method.toUpperCase()

  if (hasBody) requestHeaders.set('Content-Type', 'application/json')
  if (!['GET', 'HEAD', 'OPTIONS'].includes(upperMethod)) {
    requestHeaders.set('X-CSRF-Token', await getCsrfToken())
  }

  const response = await fetch(path, {
    method: upperMethod,
    headers: requestHeaders,
    credentials: 'same-origin',
    ...(hasBody ? { body: JSON.stringify(body) } : {}),
  })

  if (response.status === 204) return null
  const payload = await response.json()
  if (!response.ok) {
    throw new ApiError(payload.error ?? '요청을 처리하지 못했습니다.', response.status, payload.details)
  }
  if (payload.csrfToken) updateCsrfToken(payload.csrfToken)
  return payload
}
