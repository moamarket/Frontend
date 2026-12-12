import { postDetails } from './postDetail.js'

// 판매 글과 이미지 API를 흉내 내는 가짜 서버 (D-42). 응답 모양은 Backend features/03-post.md 3장.
// 글 보기 화면이 같은 목데이터(postDetails)를 읽으므로 여기서 만든 글이 바로 보인다
const FAKE_DELAY_MS = 200
const MAX_IMAGE_BYTES = 10 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const SHIPPING_FEE = 3500
const REMOTE_SHIPPING_FEE = 6000

let nextPostId = 2
let nextProductId = 100
let nextImageKey = 1
// 올린 사진 키와 보여 줄 주소. 진짜로는 저장소에 파일이 있고 url은 서버가 키로 만든다
const uploadedUrls = {}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function httpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

function findMine(me, postId) {
  const post = postDetails[postId]
  // 남의 글은 있는지조차 숨긴다 (03 문서 AC-7)
  if (!post || post.sellerNickname !== me.nickname) {
    throw httpError(404, '글을 찾을 수 없습니다')
  }
  return post
}

// 서버가 다시 검사하는 규칙 (AC-4, AC-5, AC-6). 화면 검사는 편의일 뿐이다
function validate({ title, products }) {
  if (!title.trim()) {
    throw httpError(400, '제목을 입력해 주세요')
  }
  const itemNos = products.map((product) => product.itemNo.trim())
  if (new Set(itemNos).size !== itemNos.length) {
    throw httpError(400, '상품 번호가 겹쳐요')
  }
  products.forEach((product) => {
    if (!product.itemNo.trim() || !product.name.trim()) {
      throw httpError(400, '상품 번호와 이름을 모두 입력해 주세요')
    }
    if (!Number.isInteger(product.price) || product.price <= 0) {
      throw httpError(400, '가격은 1원 이상 정수로 입력해 주세요')
    }
  })
}

function toProducts(products) {
  return products.map((product) => ({
    productId: nextProductId++,
    itemNo: product.itemNo.trim(),
    name: product.name.trim(),
    price: product.price,
    status: 'ON_SALE',
  }))
}

// POST /api/images. 먼저 올려 키를 받고 글 저장 때 키만 보낸다 (D-37)
export async function uploadImage(file) {
  await wait(FAKE_DELAY_MS)
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw httpError(400, 'jpg, png, webp만 올릴 수 있어요')
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw httpError(400, '사진 한 장은 10MB까지예요')
  }
  // 가짜 서버라 파일을 브라우저 메모리 주소로만 보여 준다
  const imageKey = `fake-${nextImageKey++}`
  uploadedUrls[imageKey] = URL.createObjectURL(file)
  return { imageKey, url: uploadedUrls[imageKey] }
}

// 키 목록 순서가 곧 사진 순서. 이미 글에 있던 키는 그 글의 주소를 그대로 쓴다
function toImages(imageKeys, currentImages = []) {
  return imageKeys.map((imageKey, index) => {
    const current = currentImages.find((image) => image.imageKey === imageKey)
    if (!current && !(imageKey in uploadedUrls)) {
      throw httpError(400, '올리지 않은 사진이에요')
    }
    return { imageKey, url: current ? current.url : uploadedUrls[imageKey], sortOrder: index + 1 }
  })
}

// GET /api/me/posts. 내 글만 최신순 (AC-14)
export async function fetchMyPosts(me) {
  await wait(FAKE_DELAY_MS)
  return Object.values(postDetails)
    .filter((post) => post.sellerNickname === me.nickname)
    .sort((a, b) => b.postId - a.postId)
    .map(({ postId, title, status, openedAt, products }) => ({ postId, title, status, openedAt, productCount: products.length }))
}

// GET /api/posts/{postId} (작성자는 DRAFT도 볼 수 있음, AC-13)
export async function fetchMyPost(me, postId) {
  await wait(FAKE_DELAY_MS)
  return structuredClone(findMine(me, postId))
}

// POST /api/posts. DRAFT로 저장 (AC-1). 배송비는 서버가 채운다 (AC-2)
export async function createPost(me, { title, content, imageKeys, products }) {
  await wait(FAKE_DELAY_MS)
  if (me.role !== 'SELLER') {
    throw httpError(403, '판매자만 글을 쓸 수 있어요')
  }
  validate({ title, products })
  const postId = nextPostId++
  postDetails[postId] = {
    postId,
    title: title.trim(),
    content,
    status: 'DRAFT',
    openedAt: null,
    sellerNickname: me.nickname,
    images: toImages(imageKeys),
    products: toProducts(products),
    shippingFee: SHIPPING_FEE,
    remoteShippingFee: REMOTE_SHIPPING_FEE,
  }
  return { postId, status: 'DRAFT' }
}

// PUT /api/posts/{postId}. 오픈 뒤 상품을 보내면 409 (D-37, Q-1 A)
export async function updatePost(me, postId, { title, content, imageKeys, products }) {
  await wait(FAKE_DELAY_MS)
  const post = findMine(me, postId)
  if (products && post.status !== 'DRAFT') {
    throw httpError(409, '판매를 시작한 글은 상품을 바꿀 수 없어요')
  }
  validate({ title, products: products ?? [] })
  post.title = title.trim()
  post.content = content
  post.images = toImages(imageKeys, post.images)
  if (products) {
    post.products = toProducts(products)
  }
  return structuredClone(post)
}

// POST /api/posts/{postId}/open. 상품이 0개면 400, 이미 OPEN이면 그대로 200 (AC-9, AC-10)
export async function openPost(me, postId) {
  await wait(FAKE_DELAY_MS)
  const post = findMine(me, postId)
  if (post.products.length === 0) {
    throw httpError(400, '상품을 하나 이상 넣어 주세요')
  }
  if (post.status === 'DRAFT') {
    post.status = 'OPEN'
    post.openedAt = new Date().toISOString()
  }
  return { status: post.status, openedAt: post.openedAt }
}

// POST /api/posts/{postId}/close. 새 댓글을 막고, 진행 중 당첨은 끝까지 가지만 만료돼도 승계하지 않는다 (D-37)
export async function closePost(me, postId) {
  await wait(FAKE_DELAY_MS)
  const post = findMine(me, postId)
  if (post.status === 'OPEN') {
    post.status = 'CLOSED'
  }
  return { status: post.status }
}
