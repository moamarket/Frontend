// GET /api/posts/{postId} 응답 모양 (Backend features/03-post.md 3장). API 연결 전까지 쓴다 (D-42)
export const postDetails = {
  1: {
    postId: 1,
    title: '겨울 옷장 정리 플리마켓 🧥',
    content:
      '안녕하세요! 이번 주말 옷장 정리하면서 안 입는 옷들 내놓아요.\n\n댓글로 "번호 + 상품명"을 남겨 주시면 가장 먼저 단 분께 당첨돼요.\n예) 3 니트\n\n당첨되면 5분 안에 입금해 주세요. 시간이 지나면 다음 분께 넘어가요.',
    status: 'OPEN',
    openedAt: '2026-12-13T20:00:00',
    sellerNickname: '모아언니',
    images: [
      { imageKey: 'seed-1.jpg', url: null, sortOrder: 1 },
      { imageKey: 'seed-2.jpg', url: null, sortOrder: 2 },
    ],
    products: [
      { productId: 11, itemNo: 1, name: '울 코트', price: 45000, status: 'SOLD' },
      { productId: 12, itemNo: 2, name: '패딩 조끼', price: 20000, status: 'RESERVED' },
      { productId: 13, itemNo: 3, name: '니트', price: 15000, status: 'ON_SALE' },
      { productId: 14, itemNo: 4, name: '머플러', price: 8000, status: 'ON_SALE' },
    ],
    shippingFee: 3500,
    remoteShippingFee: 6000,
  },
}
