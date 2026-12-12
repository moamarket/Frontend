import { request } from './client.js'

// 02 문서 3장. 경로에 회원 id가 없다. 누구 배송지인지는 서버가 세션으로 안다
export function fetchAddresses() {
  return request('GET', '/api/me/addresses')
}

// 하나만 주는 API가 없어서 목록에서 찾는다
export async function fetchAddress(id) {
  const addresses = await fetchAddresses()
  const address = addresses.find((item) => item.id === Number(id))
  if (!address) {
    const error = new Error('배송지를 찾을 수 없습니다')
    error.status = 404
    throw error
  }
  return address
}

export function addAddress(form) {
  return request('POST', '/api/me/addresses', form)
}

export function updateAddress(id, form) {
  const { setDefault: _ignored, ...fields } = form
  return request('PUT', `/api/me/addresses/${id}`, fields)
}

export function deleteAddress(id) {
  return request('DELETE', `/api/me/addresses/${id}`)
}

export function setDefaultAddress(id) {
  return request('PUT', `/api/me/addresses/${id}/default`)
}
