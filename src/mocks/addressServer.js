// 배송지 API를 흉내 내는 가짜 서버 (D-42). 응답 모양은 Backend features/02-address.md 3장.
// 규칙: 기본 배송지는 못 지움, 마지막 1개도 못 지움, 최대 10개, 남의 배송지는 404 (D-34)
const FAKE_DELAY_MS = 200
const MAX_ADDRESSES = 10

const addressesByUser = {}
let nextId = 100

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function httpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

// 처음 부를 때 가입 때 넣은 기본 배송지 하나로 시작한다
function listOf(me) {
  if (!addressesByUser[me.userId]) {
    addressesByUser[me.userId] = [
      {
        id: nextId++,
        recipientName: me.defaultAddress.recipientName,
        recipientPhone: me.phone,
        zipCode: me.defaultAddress.zipCode,
        address1: me.defaultAddress.address1,
        address2: me.defaultAddress.address2,
        deliveryNote: '',
        isDefault: true,
      },
    ]
  }
  return addressesByUser[me.userId]
}

// 기본이 맨 위 (02 문서 AC-1)
function sorted(list) {
  return [...list].sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || a.id - b.id)
}

function findMine(me, id) {
  const address = listOf(me).find((item) => item.id === Number(id))
  if (!address) {
    throw httpError(404, '배송지를 찾을 수 없습니다')
  }
  return address
}

// GET /api/me/addresses
export async function fetchAddresses(me) {
  await wait(FAKE_DELAY_MS)
  return sorted(listOf(me))
}

// GET /api/me/addresses 중 하나 (수정 화면용)
export async function fetchAddress(me, id) {
  await wait(FAKE_DELAY_MS)
  return { ...findMine(me, id) }
}

// POST /api/me/addresses
export async function addAddress(me, form) {
  await wait(FAKE_DELAY_MS)
  const list = listOf(me)
  if (list.length >= MAX_ADDRESSES) {
    throw httpError(409, `배송지는 ${MAX_ADDRESSES}개까지 저장할 수 있어요`)
  }
  const { setDefault, ...fields } = form
  if (setDefault) {
    list.forEach((item) => {
      item.isDefault = false
    })
  }
  const address = { id: nextId++, ...fields, isDefault: Boolean(setDefault) }
  list.push(address)
  return address
}

// PUT /api/me/addresses/{id}
export async function updateAddress(me, id, form) {
  await wait(FAKE_DELAY_MS)
  const address = findMine(me, id)
  const { setDefault: _ignored, ...fields } = form
  Object.assign(address, fields)
  return address
}

// DELETE /api/me/addresses/{id}
export async function deleteAddress(me, id) {
  await wait(FAKE_DELAY_MS)
  const list = listOf(me)
  const address = findMine(me, id)
  if (address.isDefault) {
    throw httpError(409, '기본 배송지는 지울 수 없어요. 다른 배송지를 기본으로 바꾼 뒤 지워 주세요')
  }
  list.splice(list.indexOf(address), 1)
}

// PUT /api/me/addresses/{id}/default. 여러 번 보내도 결과가 같다
export async function setDefaultAddress(me, id) {
  await wait(FAKE_DELAY_MS)
  const target = findMine(me, id)
  listOf(me).forEach((item) => {
    item.isDefault = item === target
  })
  return sorted(listOf(me))
}
