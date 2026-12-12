import { postDetails } from './postDetail.js'

// 피드, 댓글, 입금 API를 흉내 내는 가짜 서버 (D-42). 응답 모양은 Backend features/04, 05, 06 문서 3장.
// 당첨 판정은 진짜로는 서버가 락을 잡고 한다. 여기서는 화면 확인용으로 단순하게만 흉내 낸다
const CLAIM_MINUTES = 5
const OVERLAP_SECONDS = 5
const PAGE_SIZE = 100
const FAKE_DELAY_MS = 150
const THANKS_TEXT = '구매감사합니다. 예쁘게 포장해서 전달드릴게요 💓'
const ACTIVE_STATUSES = ['WON', 'REPORTED']

const BUYER_NICKNAMES = ['하늘', '봄비', '초코', '민트', '라떼', '구름']
const CHAT_TEXTS = ['혹시 니트 사이즈 알 수 있을까요?', '와 다 예쁘네요', '코트 벌써 나갔네요 ㅠㅠ', '입금했어요!']

// 당첨자 실명. 진짜로는 users.real_name이고 그 글의 판매자에게만 나간다 (04 문서 AC-18)
const REAL_NAMES = { 하늘: '박하늘', 봄비: '최봄비', 초코: '정초코', 민트: '한민트', 라떼: '윤라떼', 구름: '서구름', 나: '김구매' }

// 판매자 계좌. 진짜로는 seller_profile에서 오고 당첨자에게만 나간다 (05 문서 AC-1)
const SELLER_ACCOUNT = { bankName: '국민은행', accountNumber: '123456-01-234567', accountHolder: '모아언니' }

const posts = {}

function now() {
  return new Date()
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60 * 1000)
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function httpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

// OrderMatcher.java와 같은 규칙 (D-38): 공백 제거, 영문 소문자, 번호 뒤 점 하나 허용, 완전 일치
function normalize(text) {
  return text.replace(/\s+/g, '').toLowerCase()
}

function matchProduct(content, products) {
  const target = normalize(content)
  const matched = products.filter((product) => {
    const order = `${product.itemNo}${normalize(product.name)}`
    const orderWithDot = `${product.itemNo}.${normalize(product.name)}`
    return target === order || target === orderWithDot
  })
  return matched.length === 1 ? matched[0] : null
}

function productOf(post, productId) {
  return post.products.find((product) => product.productId === productId)
}

// 한 상품의 진행 중 당첨(WON, REPORTED)은 최대 1개다 (06 문서 AC-16)
function activeClaimOf(post, productId) {
  return post.claims.find((claim) => claim.productId === productId && ACTIVE_STATUSES.includes(claim.status)) ?? null
}

function createClaim(post, comment, wonAt) {
  const claim = {
    claimId: post.nextClaimId++,
    commentId: comment.commentId,
    productId: comment.productId,
    buyerNickname: comment.nickname,
    status: 'WON',
    deadlineAt: addMinutes(wonAt, CLAIM_MINUTES).toISOString(),
    order: null,
  }
  post.claims.push(claim)
  productOf(post, comment.productId).status = 'RESERVED'
  return claim
}

function addComment(post, fields, createdAt = now()) {
  const comment = {
    commentId: post.nextCommentId++,
    type: 'NORMAL',
    parentId: null,
    productId: null,
    createdAt: createdAt.toISOString(),
    ...fields,
  }
  post.comments.push(comment)
  return comment
}

function writeComment(post, nickname, content, createdAt = now()) {
  // 판매자가 자기 글에 쓴 정확한 댓글은 주문이 아니라 일반 댓글이다 (04 문서 Q-2 A)
  const isSeller = nickname === post.detail.sellerNickname
  const product = isSeller ? null : matchProduct(content, post.products)
  const comment = addComment(
    post,
    { type: product ? 'ORDER' : 'NORMAL', nickname, content, productId: product ? product.productId : null },
    createdAt,
  )
  const claim = product && product.status === 'ON_SALE' ? createClaim(post, comment, createdAt) : null
  return { comment, claim }
}

// 차순위 승계. 만료와 [입금 안 됨]이 같이 쓴다 (06 문서 AC-9).
// 후보는 아직 당첨된 적 없는 같은 상품의 주문 댓글 중 id가 가장 작은 것 (D-40). 판매 종료된 글은 승계하지 않는다 (AC-17)
function succeed(post, productId) {
  const product = productOf(post, productId)
  const claimedCommentIds = new Set(post.claims.map((claim) => claim.commentId))
  const candidate =
    post.detail.status === 'CLOSED'
      ? null
      : post.comments.find(
          (comment) => comment.type === 'ORDER' && comment.productId === productId && !claimedCommentIds.has(comment.commentId),
        )
  if (!candidate) {
    product.status = 'ON_SALE'
    return null
  }
  return createClaim(post, candidate, now())
}

// 진짜 서버에서는 1초 간격 스케줄러가 만료와 승계를 한다 (06 문서, D-40).
// 입금완료 신고(REPORTED)한 당첨은 판매자가 확인할 때까지 시간 제한이 없다 (D-07)
function expireClaims(post) {
  post.claims
    .filter((claim) => claim.status === 'WON' && new Date(claim.deadlineAt) <= now())
    .forEach((claim) => {
      claim.status = 'EXPIRED'
      succeed(post, claim.productId)
    })
}

function makeOrder(post, claim) {
  const product = productOf(post, claim.productId)
  // 가짜 서버는 기본 배송지가 산간이 아니라고 본다
  return {
    totalAmount: product.price + post.detail.shippingFee,
    price: product.price,
    shippingFee: post.detail.shippingFee,
    zipCode: '06236',
    address1: '서울 강남구 테헤란로 123',
  }
}

// 입금완료 순간의 기본 배송지 복사본 (05 문서 AC-8). 판매자 주문 목록에서만 보인다 (AC-21, AC-22)
function makeShipping(claim) {
  return {
    recipientName: REAL_NAMES[claim.buyerNickname] ?? claim.buyerNickname,
    recipientPhone: `010-${String(1000 + claim.claimId).padStart(4, '0')}-5678`,
    zipCode: '06236',
    address1: '서울 강남구 테헤란로 123',
    address2: `${claim.claimId}0${claim.claimId}호`,
    deliveryNote: '문 앞에 놓아 주세요',
  }
}

function reportClaim(post, claim, reportedAt = now()) {
  claim.status = 'REPORTED'
  claim.reportedAt = reportedAt.toISOString()
  claim.order = makeOrder(post, claim)
  claim.shipping = makeShipping(claim)
}

function confirmClaim(post, claim, confirmedAt = now()) {
  claim.status = 'CONFIRMED'
  claim.confirmedAt = confirmedAt.toISOString()
  productOf(post, claim.productId).status = 'SOLD'
}

function getPost(postId) {
  if (!posts[postId]) {
    const detail = postDetails[postId]
    if (!detail) {
      throw httpError(404, '글을 찾을 수 없습니다')
    }
    const post = {
      detail,
      nextCommentId: 1,
      nextClaimId: 1,
      comments: [],
      claims: [],
      // 글 상세와 같은 상품 객체를 써서 글 보기 화면에도 상태가 반영되게 한다 (진짜로는 같은 DB 행)
      products: detail.products,
    }
    // 상태는 아래 첫 댓글들로 다시 만든다
    post.products.forEach((product) => {
      product.status = 'ON_SALE'
    })
    posts[postId] = post
    if (Number(postId) === 1) {
      seedFirstPost(post)
    }
  }
  return posts[postId]
}

// 글 1을 열었을 때 이미 있는 상황: 1번은 입금확인 끝, 2번은 입금완료 신고됨(판매자가 확인할 차례), 2번 차순위 후보 하나
function seedFirstPost(post) {
  const createdAt = addMinutes(now(), -3)
  const sold = writeComment(post, '초코', '1 울코트', createdAt).claim
  reportClaim(post, sold, createdAt)
  confirmClaim(post, sold, createdAt)
  addComment(post, { type: 'SYSTEM', parentId: sold.commentId, nickname: post.detail.sellerNickname, content: THANKS_TEXT }, createdAt)

  const reported = writeComment(post, '하늘', '2 패딩 조끼', createdAt).claim
  reportClaim(post, reported, createdAt)
  addComment(post, { type: 'DEPOSIT_REPORT', nickname: '하늘', content: '입금완료' }, createdAt)

  writeComment(post, '봄비', '2 패딩조끼', createdAt)
  writeComment(post, '민트', '와 다 예쁘네요', createdAt)
}

// 다른 구매자들이 댓글을 다는 것처럼 보이게 가끔 댓글 하나를 만든다
function addRandomComment(post) {
  if (post.detail.status !== 'OPEN' || Math.random() > 0.4) {
    return
  }
  const nickname = BUYER_NICKNAMES[Math.floor(Math.random() * BUYER_NICKNAMES.length)]
  const onSale = post.products.filter((product) => product.status === 'ON_SALE')
  const wantsToOrder = onSale.length > 0 && Math.random() < 0.3
  const content = wantsToOrder
    ? `${onSale[0].itemNo} ${onSale[0].name}`
    : CHAT_TEXTS[Math.floor(Math.random() * CHAT_TEXTS.length)]
  writeComment(post, nickname, content)
}

// 내 당첨의 입금 정보. 당첨자 본인에게만 준다 (05 문서 AC-1)
function toMyClaim(post, claim) {
  return {
    claimId: claim.claimId,
    productId: claim.productId,
    status: claim.status,
    deadlineAt: claim.deadlineAt,
    ...SELLER_ACCOUNT,
    price: productOf(post, claim.productId).price,
    shippingFee: post.detail.shippingFee,
    remoteShippingFee: post.detail.remoteShippingFee,
    order: claim.order,
  }
}

// 상품의 진행 중 당첨. 실명 필드는 그 글의 판매자에게만 있다 (04 문서 AC-18)
function toFeedClaim(post, productId, isSeller) {
  const claim = activeClaimOf(post, productId)
  if (!claim) {
    return null
  }
  const feedClaim = {
    claimId: claim.claimId,
    commentId: claim.commentId,
    buyerNickname: claim.buyerNickname,
    status: claim.status,
    deadlineAt: claim.deadlineAt,
  }
  if (isSeller) {
    feedClaim.buyerRealName = REAL_NAMES[claim.buyerNickname] ?? claim.buyerNickname
  }
  return feedClaim
}

function sellerClaim(post, viewerNickname, claimId) {
  if (viewerNickname !== post.detail.sellerNickname) {
    // 역할이 아니라 글 작성자와 요청자를 비교한다 (05 문서 AC-16)
    throw httpError(403, '이 글의 판매자만 할 수 있어요')
  }
  const claim = post.claims.find((item) => item.claimId === claimId)
  if (!claim) {
    throw httpError(404, '당첨을 찾을 수 없습니다')
  }
  return claim
}

// GET /api/posts/{postId}/feed?afterId=
// viewerNickname은 진짜로는 세션 쿠키로 서버가 안다. 가짜 서버라서 인자로 받는다
export async function fetchFeed(postId, afterId, viewerNickname) {
  await wait(FAKE_DELAY_MS)
  const post = getPost(postId)
  expireClaims(post)
  addRandomComment(post)

  const serverTime = now()
  const overlapFrom = new Date(serverTime.getTime() - OVERLAP_SECONDS * 1000)
  // id 이후 댓글에 더해 최근 5초 댓글도 겹쳐 준다. 작은 id가 늦게 커밋되는 경우 대비 (ADR-008)
  const newComments = post.comments.filter(
    (comment) => comment.commentId > afterId || new Date(comment.createdAt) >= overlapFrom,
  )
  const isSeller = viewerNickname === post.detail.sellerNickname

  return {
    serverTime: serverTime.toISOString(),
    postStatus: post.detail.status,
    products: post.products.map(({ productId, itemNo, status }) => ({
      productId,
      itemNo,
      status,
      claim: toFeedClaim(post, productId, isSeller),
    })),
    comments: newComments.slice(0, PAGE_SIZE),
    hasMore: newComments.length > PAGE_SIZE,
    myClaims: post.claims
      .filter((claim) => claim.buyerNickname === viewerNickname && ACTIVE_STATUSES.includes(claim.status))
      .map((claim) => toMyClaim(post, claim)),
  }
}

// POST /api/posts/{postId}/comments. 판매 종료된 글은 새 댓글을 막는다 (D-37)
export async function postComment(postId, nickname, content) {
  await wait(FAKE_DELAY_MS)
  const post = getPost(postId)
  if (post.detail.status !== 'OPEN') {
    throw httpError(409, '판매가 끝난 글이에요')
  }
  const { comment, claim } = writeComment(post, nickname, content)
  return {
    commentId: comment.commentId,
    type: comment.type,
    productId: comment.productId,
    won: claim !== null,
    claim,
  }
}

// POST /api/claims/{claimId}/report. 시간이 지났으면 409, 이미 신고했으면 같은 결과 (05 문서 AC-5, AC-6)
export async function reportDeposit(postId, claimId) {
  await wait(FAKE_DELAY_MS)
  const post = getPost(postId)
  expireClaims(post)
  const claim = post.claims.find((item) => item.claimId === claimId)
  if (!claim || !ACTIVE_STATUSES.includes(claim.status)) {
    throw httpError(409, '입금 시간이 지났습니다')
  }
  if (claim.status === 'WON') {
    reportClaim(post, claim)
    addComment(post, { type: 'DEPOSIT_REPORT', nickname: claim.buyerNickname, content: '입금완료' })
  }
  return { claimId: claim.claimId, status: claim.status, reportedAt: claim.reportedAt, order: claim.order }
}

// POST /api/claims/{claimId}/confirm. 신고된 것만, 여러 번 눌러도 감사 댓글은 하나 (05 문서 AC-12, AC-13, AC-15)
export async function confirmDeposit(postId, viewerNickname, claimId) {
  await wait(FAKE_DELAY_MS)
  const post = getPost(postId)
  const claim = sellerClaim(post, viewerNickname, claimId)
  if (claim.status === 'REPORTED') {
    confirmClaim(post, claim)
    addComment(post, { type: 'SYSTEM', parentId: claim.commentId, nickname: post.detail.sellerNickname, content: THANKS_TEXT })
  } else if (claim.status !== 'CONFIRMED') {
    throw httpError(409, '입금완료 신고된 당첨만 확인할 수 있어요')
  }
  return { claimId: claim.claimId, status: claim.status, confirmedAt: claim.confirmedAt }
}

// POST /api/claims/{claimId}/reject. 바로 차순위 승계, 여러 번 눌러도 승계는 한 번 (05 문서 AC-17, AC-19)
export async function rejectDeposit(postId, viewerNickname, claimId) {
  await wait(FAKE_DELAY_MS)
  const post = getPost(postId)
  const claim = sellerClaim(post, viewerNickname, claimId)
  let nextClaim = null
  if (claim.status === 'REPORTED') {
    claim.status = 'REJECTED'
    nextClaim = succeed(post, claim.productId)
  } else if (claim.status !== 'REJECTED') {
    throw httpError(409, '입금완료 신고된 당첨만 처리할 수 있어요')
  }
  return { claimId: claim.claimId, status: claim.status, nextClaim }
}

// GET /api/posts/{postId}/orders. 그 글의 판매자만, 입금완료 신고된 것과 확정된 것만 (05 문서 AC-21)
export async function fetchOrders(postId, viewerNickname) {
  await wait(FAKE_DELAY_MS)
  const post = getPost(postId)
  if (viewerNickname !== post.detail.sellerNickname) {
    throw httpError(403, '이 글의 판매자만 볼 수 있어요')
  }
  return post.claims
    .filter((claim) => claim.status === 'REPORTED' || claim.status === 'CONFIRMED')
    .map((claim) => {
      const product = productOf(post, claim.productId)
      return {
        claimId: claim.claimId,
        status: claim.status,
        itemNo: product.itemNo,
        productName: product.name,
        buyerNickname: claim.buyerNickname,
        buyerRealName: REAL_NAMES[claim.buyerNickname] ?? claim.buyerNickname,
        totalAmount: claim.order.totalAmount,
        shippingFee: claim.order.shippingFee,
        ...claim.shipping,
        reportedAt: claim.reportedAt,
        confirmedAt: claim.confirmedAt ?? null,
      }
    })
}
