// 로그인 뒤 돌아갈 주소. 다른 사이트로 보내는 공격(오픈 리다이렉트)을 막으려고 우리 경로("/"로 시작, "//" 아님)만 받는다
export function safeNextPath(next) {
  if (typeof next === 'string' && next.startsWith('/') && !next.startsWith('//')) {
    return next
  }
  return '/'
}
