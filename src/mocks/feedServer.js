import { postDetails } from './postDetail.js'

// 피드와 댓글 작성 API를 흉내 내는 가짜 서버 (D-42). 응답 모양은 Backend features/04-order-claim.md 3장.
// 당첨 판정은 진짜로는 서버가 락을 잡고 한다. 여기서는 화면 확인용으로 단순하게만 흉내 낸다
const CLAIM_MINUTES = 5
const OVERLAP_SECONDS = 5
const PAGE_SIZE = 100
const FAKE_DELAY_MS = 150

const BUYER_NICKNAMES = ['하늘', '봄비', '초코', '민트', '라떼', '구름']
const CHAT_TEXTS = ['혹시 니트 사이즈 알 수 있을까요?', '와 다 예쁘네요', '코트 벌써 나갔네요 ㅠㅠ', '입금했어요!']

const posts = {}

function now() {
  return new Date()
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60 * 1000)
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

function getPost(postId) {
  if (!posts[postId]) {
    const detail = postDetails[postId]
    const createdAt = addMinutes(now(), -3)
    posts[postId] = {
      nextCommentId: 1,
      nextClaimId: 1,
      comments: [],
      // 예약중 상품은 아래 첫 댓글로 당첨을 다시 만들기 위해 판매중으로 두고 시작한다
      products: detail.products.map((product) => ({
        ...product,
        status: product.status === 'RESERVED' ? 'ON_SALE' : product.status,
        claim: null,
      })),
    }
    // 처음 들어왔을 때 이미 달려 있는 댓글들
    writeComment(posts[postId], '초코', '1 울코트', createdAt)
    writeComment(posts[postId], '하늘', '2 패딩 조끼', createdAt)
    writeComment(posts[postId], '봄비', '2 패딩조끼', createdAt)
    writeComment(posts[postId], '민트', '와 다 예쁘네요', createdAt)
  }
  return posts[postId]
}

function writeComment(post, nickname, content, createdAt = now()) {
  const product = matchProduct(content, post.products)
  const comment = {
    commentId: post.nextCommentId++,
    type: product ? 'ORDER' : 'NORMAL',
    parentId: null,
    nickname,
    content,
    productId: product ? product.productId : null,
    createdAt: createdAt.toISOString(),
  }
  post.comments.push(comment)

  let claim = null
  if (product && product.status === 'ON_SALE') {
    claim = {
      claimId: post.nextClaimId++,
      commentId: comment.commentId,
      buyerNickname: nickname,
      status: 'WON',
      deadlineAt: addMinutes(createdAt, CLAIM_MINUTES).toISOString(),
    }
    product.status = 'RESERVED'
    product.claim = claim
  }
  return { comment, claim }
}

// 진짜 서버에서는 스케줄러가 만료와 승계를 한다 (06 문서). 여기서는 만료되면 다시 판매중으로만 돌린다
function expireClaims(post) {
  post.products.forEach((product) => {
    if (product.claim && new Date(product.claim.deadlineAt) <= now()) {
      product.claim = null
      product.status = 'ON_SALE'
    }
  })
}

// 다른 구매자들이 댓글을 다는 것처럼 보이게 가끔 댓글 하나를 만든다
function addRandomComment(post) {
  if (Math.random() > 0.4) {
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

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// GET /api/posts/{postId}/feed?afterId=
export async function fetchFeed(postId, afterId) {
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

  return {
    serverTime: serverTime.toISOString(),
    postStatus: 'OPEN',
    products: post.products.map(({ productId, itemNo, status, claim }) => ({ productId, itemNo, status, claim })),
    comments: newComments.slice(0, PAGE_SIZE),
    hasMore: newComments.length > PAGE_SIZE,
    myClaims: [],
  }
}

// POST /api/posts/{postId}/comments
export async function postComment(postId, nickname, content) {
  await wait(FAKE_DELAY_MS)
  const post = getPost(postId)
  const { comment, claim } = writeComment(post, nickname, content)
  return {
    commentId: comment.commentId,
    type: comment.type,
    productId: comment.productId,
    won: claim !== null,
    claim,
  }
}
