import { useCallback, useRef, useState } from 'react'
import { fetchFeed } from '../mocks/feedServer.js'
import { usePolling } from './usePolling.js'

const POLLING_INTERVAL_MS = 2000

// 받은 댓글을 이어 붙인다. 서버가 최근 5초 댓글을 겹쳐 주므로 commentId로 중복을 거르고 id 순으로 정렬한다
function mergeComments(current, incoming) {
  const byId = new Map(current.map((comment) => [comment.commentId, comment]))
  incoming.forEach((comment) => byId.set(comment.commentId, comment))
  return [...byId.values()].sort((a, b) => a.commentId - b.commentId)
}

// 글 하나의 피드(댓글, 상품 상태, 진행 중 당첨)를 2초마다 받아 온다.
// viewerNickname은 가짜 서버용. 진짜로는 서버가 세션 쿠키로 누가 보는지 안다
export function useFeed(postId, viewerNickname) {
  const [comments, setComments] = useState([])
  const [postStatus, setPostStatus] = useState(null)
  const [products, setProducts] = useState([])
  // 내 당첨의 입금 정보. 당첨자 본인에게만 온다 (05 문서 AC-1)
  const [myClaims, setMyClaims] = useState([])
  // 서버 시각 - 내 폰 시각. 카운트다운을 폰 시계가 아니라 서버 시계 기준으로 세려고 쓴다
  const [serverOffsetMs, setServerOffsetMs] = useState(0)
  const lastCommentIdRef = useRef(0)
  // 앞 요청이 아직 안 끝났으면 다음 요청을 건너뛴다. 서버가 느릴 때 요청이 쌓이는 것을 막는다
  const inFlightRef = useRef(false)

  const refresh = useCallback(async () => {
    if (inFlightRef.current) {
      return
    }
    inFlightRef.current = true
    try {
      let hasMore = true
      while (hasMore) {
        const feed = await fetchFeed(postId, lastCommentIdRef.current, viewerNickname)
        if (feed.comments.length > 0) {
          const lastId = Math.max(...feed.comments.map((comment) => comment.commentId))
          lastCommentIdRef.current = Math.max(lastCommentIdRef.current, lastId)
          setComments((current) => mergeComments(current, feed.comments))
        }
        setPostStatus(feed.postStatus)
        setProducts(feed.products)
        setMyClaims(feed.myClaims)
        setServerOffsetMs(Date.parse(feed.serverTime) - Date.now())
        hasMore = feed.hasMore
      }
    } finally {
      inFlightRef.current = false
    }
  }, [postId, viewerNickname])

  usePolling(refresh, POLLING_INTERVAL_MS)

  return { postStatus, comments, products, myClaims, serverOffsetMs, refresh }
}
