// 모든 API 호출이 지나가는 곳. 화면과 /api가 같은 출처라 세션 쿠키는 브라우저가 알아서 붙인다 (ADR-004, ADR-010)
const CSRF_COOKIE = 'XSRF-TOKEN'
const CSRF_HEADER = 'X-XSRF-TOKEN'
const UNSAFE_METHODS = ['POST', 'PUT', 'DELETE']

function readCookie(name) {
  const found = document.cookie.split('; ').find((item) => item.startsWith(`${name}=`))
  return found ? decodeURIComponent(found.slice(name.length + 1)) : null
}

// CSRF 토큰 쿠키가 아직 없으면(처음 방문, 로그인과 로그아웃 직후) 한 번 받아 온다
async function csrfToken() {
  if (!readCookie(CSRF_COOKIE)) {
    await fetch('/api/auth/csrf', { credentials: 'same-origin' })
  }
  return readCookie(CSRF_COOKIE)
}

// 서버 에러 응답 {code, message, fieldErrors}를 화면이 쓰기 좋게 Error로 바꾼다
async function toError(response) {
  const body = await response.json().catch(() => null)
  const fieldMessage = body?.fieldErrors ? Object.values(body.fieldErrors)[0] : null
  const error = new Error(fieldMessage ?? body?.message ?? '잠시 후 다시 시도해 주세요')
  error.status = response.status
  error.code = body?.code
  return error
}

export async function request(method, path, body) {
  const headers = {}
  if (UNSAFE_METHODS.includes(method)) {
    headers[CSRF_HEADER] = await csrfToken()
  }
  const isForm = body instanceof FormData
  if (body !== undefined && !isForm) {
    headers['Content-Type'] = 'application/json'
  }
  const response = await fetch(path, {
    method,
    headers,
    credentials: 'same-origin',
    body: body === undefined || isForm ? body : JSON.stringify(body),
  })
  if (!response.ok) {
    throw await toError(response)
  }
  return response.status === 204 ? null : response.json()
}
