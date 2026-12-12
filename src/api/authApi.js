import { request } from './client.js'

// 01 문서 3장. 비로그인이면 GET /api/me가 401
export function fetchMe() {
  return request('GET', '/api/me')
}

export function login(loginId, password) {
  return request('POST', '/api/auth/login', { loginId, password })
}

export function logout() {
  return request('POST', '/api/auth/logout')
}

// 역할별로 주소가 다르다. 판매자는 계좌 필드를 본문에 같이 보낸다. 가입하면 바로 로그인된다
export function signup(role, form) {
  const { sellerProfile, ...fields } = form
  if (role === 'SELLER') {
    return request('POST', '/api/auth/signup/seller', { ...fields, ...sellerProfile })
  }
  return request('POST', '/api/auth/signup/buyer', fields)
}
