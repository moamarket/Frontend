import { request } from './client.js'

// 04 문서. 2초마다 부른다. 비로그인도 된다 (D-18)
export function fetchFeed(postId, afterId) {
  return request('GET', `/api/posts/${postId}/feed?afterId=${afterId}`)
}

export function postComment(postId, content) {
  return request('POST', `/api/posts/${postId}/comments`, { content })
}

// 05 문서. 본문이 없다. 누가는 세션, 무엇은 경로로 정한다
export function reportDeposit(claimId) {
  return request('POST', `/api/claims/${claimId}/report`)
}

export function confirmDeposit(claimId) {
  return request('POST', `/api/claims/${claimId}/confirm`)
}

export function rejectDeposit(claimId) {
  return request('POST', `/api/claims/${claimId}/reject`)
}

export function fetchOrders(postId) {
  return request('GET', `/api/posts/${postId}/orders`)
}
