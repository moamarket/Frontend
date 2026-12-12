// 인증 API를 흉내 내는 가짜 서버 (D-42). 응답 모양은 Backend features/01-auth.md 3장.
// 진짜로는 서버 세션 + HttpOnly 쿠키라 화면 코드는 세션을 못 본다. 여기서는 새로고침해도 로그인이 남도록 sessionStorage에 흉내 낸다
const FAKE_DELAY_MS = 200
const SESSION_KEY = 'moa-fake-session'

// 화면 확인용 테스트 계정
const users = [
  {
    userId: 1,
    loginId: 'buyer1',
    password: 'buyer1234',
    role: 'BUYER',
    nickname: '나',
    realName: '김구매',
    phone: '010-1234-5678',
    defaultAddress: { recipientName: '김구매', zipCode: '06236', address1: '서울 강남구 테헤란로 123', address2: '101호' },
    sellerProfile: null,
  },
  {
    userId: 2,
    loginId: 'seller1',
    password: 'seller1234',
    role: 'SELLER',
    nickname: '모아언니',
    realName: '이판매',
    phone: '010-9876-5432',
    defaultAddress: { recipientName: '이판매', zipCode: '04524', address1: '서울 중구 세종대로 110', address2: '' },
    sellerProfile: { bankName: '국민은행', accountNumber: '123456-01-234567', accountHolder: '모아언니' },
  },
]

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function httpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

// GET /api/me 응답. 비밀번호는 절대 안 나간다 (01 문서 AC-12)
function toMe(user) {
  const { userId, loginId, role, nickname, realName, phone, defaultAddress, sellerProfile } = user
  return { userId, loginId, role, nickname, realName, phone, defaultAddress, sellerProfile }
}

function currentUser() {
  const userId = Number(sessionStorage.getItem(SESSION_KEY))
  return users.find((user) => user.userId === userId) ?? null
}

// GET /api/me. 비로그인은 401 (AC-13)
export async function fetchMe() {
  await wait(FAKE_DELAY_MS)
  const user = currentUser()
  if (!user) {
    throw httpError(401, '로그인이 필요합니다')
  }
  return toMe(user)
}

// POST /api/auth/login. 어느 쪽이 틀렸는지 알려주지 않는다 (AC-9)
export async function login(loginId, password) {
  await wait(FAKE_DELAY_MS)
  const user = users.find((item) => item.loginId === loginId && item.password === password)
  if (!user) {
    throw httpError(401, '아이디 또는 비밀번호가 틀렸습니다')
  }
  sessionStorage.setItem(SESSION_KEY, String(user.userId))
  return { userId: user.userId, role: user.role, nickname: user.nickname }
}

// POST /api/auth/logout
export async function logout() {
  await wait(FAKE_DELAY_MS)
  sessionStorage.removeItem(SESSION_KEY)
}

// POST /api/auth/signup/buyer, /api/auth/signup/seller. 가입하면 바로 로그인 (Q-6 A)
export async function signup(role, form) {
  await wait(FAKE_DELAY_MS)
  if (!form.privacyAgreed || !form.thirdPartyAgreed) {
    throw httpError(400, '필수 동의 2개에 모두 체크해 주세요')
  }
  if (users.some((user) => user.loginId === form.loginId)) {
    throw httpError(409, '이미 쓰는 아이디입니다')
  }
  if (users.some((user) => user.nickname === form.nickname)) {
    throw httpError(409, '이미 쓰는 닉네임입니다')
  }
  const user = {
    userId: users.length + 1,
    loginId: form.loginId,
    password: form.password,
    role,
    nickname: form.nickname,
    realName: form.realName,
    phone: form.phone,
    defaultAddress: form.address,
    sellerProfile: role === 'SELLER' ? form.sellerProfile : null,
  }
  users.push(user)
  sessionStorage.setItem(SESSION_KEY, String(user.userId))
  return { userId: user.userId, role: user.role }
}
