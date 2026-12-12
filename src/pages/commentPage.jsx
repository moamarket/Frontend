import { useEffect, useRef } from 'react'
import { useParams } from 'react-router'
import CommentInput from '../components/comment/commentInput.jsx'
import CommentItem from '../components/comment/commentItem.jsx'
import ClaimCard from '../components/deposit/claimCard.jsx'
import { useFeed } from '../hooks/useFeed.js'
import { postComment, reportDeposit } from '../mocks/feedServer.js'
import { MY_NICKNAME } from '../mocks/me.js'
import { postDetails } from '../mocks/postDetail.js'
import './commentPage.css'

// 네이버 블로그 댓글 전체 화면. 위에서 아래로 오래된 순, 입력창은 맨 아래 고정
function CommentPage() {
  const { postId } = useParams()
  const { comments, products, myClaims, serverOffsetMs, refresh } = useFeed(postId)
  // 상품 번호와 이름은 글 상세에서 찾는다 (myClaims에는 productId만 온다)
  const postProducts = postDetails[postId]?.products ?? []
  const scrollAfterSubmitRef = useRef(false)

  // 당첨 표시는 댓글이 아니라 상품의 진행 중 당첨으로 그린다. 만료, 승계로 바뀌어도 바로 반영된다 (04 문서 AC-17)
  const activeClaimByCommentId = new Map(
    products.filter((product) => product.claim).map((product) => [product.claim.commentId, product.claim]),
  )

  useEffect(() => {
    if (scrollAfterSubmitRef.current) {
      scrollAfterSubmitRef.current = false
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
    }
  }, [comments.length])

  const handleSubmit = async (content) => {
    const result = await postComment(postId, MY_NICKNAME, content)
    if (result.won) {
      // 당첨이면 위쪽 입금 카드를 보여 준다
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      scrollAfterSubmitRef.current = true
    }
    await refresh()
  }

  const handleReport = async (claimId) => {
    await reportDeposit(postId, claimId)
    await refresh()
  }

  return (
    <section className="comment-page">
      <h2 className="comment-page-title">
        댓글 <span className="comment-count">{comments.length}</span>
      </h2>
      {myClaims.map((myClaim) => (
        <ClaimCard
          key={myClaim.claimId}
          myClaim={myClaim}
          product={postProducts.find((product) => product.productId === myClaim.productId)}
          serverOffsetMs={serverOffsetMs}
          onReport={handleReport}
        />
      ))}
      <ul className="comment-list">
        {comments.map((comment) => (
          <CommentItem
            key={comment.commentId}
            comment={comment}
            activeClaim={activeClaimByCommentId.get(comment.commentId)}
            serverOffsetMs={serverOffsetMs}
          />
        ))}
      </ul>
      <CommentInput onSubmit={handleSubmit} />
    </section>
  )
}

export default CommentPage
