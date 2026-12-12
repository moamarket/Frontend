import { request } from './client.js'

// 03 문서 3장. 판매자 확인은 서버가 세션으로 한다
export function fetchPost(postId) {
  return request('GET', `/api/posts/${postId}`)
}

export function fetchMyPosts() {
  return request('GET', '/api/me/posts')
}

export function uploadImage(file) {
  const form = new FormData()
  form.append('file', file)
  return request('POST', '/api/images', form)
}

export function createPost(body) {
  return request('POST', '/api/posts', body)
}

export function updatePost(postId, body) {
  return request('PUT', `/api/posts/${postId}`, body)
}

export function openPost(postId) {
  return request('POST', `/api/posts/${postId}/open`)
}

export function closePost(postId) {
  return request('POST', `/api/posts/${postId}/close`)
}
