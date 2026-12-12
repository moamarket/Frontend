import { useEffect, useRef } from 'react'
import { useParams } from 'react-router'
import CommentInput from '../components/comment/commentInput.jsx'
import CommentItem from '../components/comment/commentItem.jsx'
import { useFeed } from '../hooks/useFeed.js'
import { postComment } from '../mocks/feedServer.js'
import './commentPage.css'

// 로그인은 5단계에서 붙인다. 그 전까지는 이 닉네임으로 댓글을 단다
const MY_NICKNAME = '나'

// 네이버 블로그 댓글 전체 화면. 위에서 아래로 오래된 순, 입력창은 맨 아래 고정
function CommentPage() {
  const { postId } = useParams()
  const { comments, products, serverOffsetMs, refresh } = useFeed(postId)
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
    await postComment(postId, MY_NICKNAME, content)
    scrollAfterSubmitRef.current = true
    await refresh()
  }

  return (
    <section className="comment-page">
      <h2 className="comment-page-title">
        댓글 <span className="comment-count">{comments.length}</span>
      </h2>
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
