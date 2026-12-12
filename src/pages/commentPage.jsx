import { useEffect, useRef } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { useAuth } from '../auth/useAuth.js'
import CommentInput from '../components/comment/commentInput.jsx'
import CommentItem from '../components/comment/commentItem.jsx'
import ClaimCard from '../components/deposit/claimCard.jsx'
import SellerClaimPanel from '../components/deposit/sellerClaimPanel.jsx'
import { useFeed } from '../hooks/useFeed.js'
import { confirmDeposit, postComment, rejectDeposit, reportDeposit } from '../mocks/feedServer.js'
import { postDetails } from '../mocks/postDetail.js'
import './commentPage.css'

// 답글(판매자 감사 댓글)은 부모 댓글 바로 아래에 오게 순서를 바꾼다. 나머지는 id 순서 그대로
function withRepliesUnderParents(comments) {
  const repliesByParent = new Map()
  comments
    .filter((comment) => comment.parentId !== null)
    .forEach((reply) => repliesByParent.set(reply.parentId, [...(repliesByParent.get(reply.parentId) ?? []), reply]))
  return comments
    .filter((comment) => comment.parentId === null)
    .flatMap((comment) => [comment, ...(repliesByParent.get(comment.commentId) ?? [])])
}

// 네이버 블로그 댓글 전체 화면. 위에서 아래로 오래된 순, 입력창은 맨 아래 고정
function CommentPage() {
  const { postId } = useParams()
  const { me } = useAuth()
  const location = useLocation()
  const { postStatus, comments, products, myClaims, serverOffsetMs, refresh } = useFeed(postId, me?.nickname)
  // 상품 번호와 이름은 글 상세에서 찾는다 (myClaims에는 productId만 온다)
  const postProducts = postDetails[postId]?.products ?? []
  // 화면을 나누는 기준일 뿐이다. 실명과 버튼 권한은 서버가 판단한다 (05 문서 AC-16)
  const isSeller = Boolean(me) && me.nickname === postDetails[postId]?.sellerNickname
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
    const result = await postComment(postId, me.nickname, content)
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

  const handleConfirm = async (claimId) => {
    await confirmDeposit(postId, me.nickname, claimId)
    await refresh()
  }

  const handleReject = async (claimId) => {
    await rejectDeposit(postId, me.nickname, claimId)
    await refresh()
  }

  const renderBottomBar = () => {
    if (postStatus === 'CLOSED') {
      return <div className="comment-closed-bar">판매가 끝난 글이에요</div>
    }
    if (!me) {
      // 글은 누구나 보지만 댓글은 로그인해야 단다. 로그인하면 이 화면으로 돌아온다
      return (
        <div className="comment-login-bar">
          <Link to={`/login?next=${encodeURIComponent(location.pathname)}`} className="comment-login-button">
            로그인하고 댓글 달기
          </Link>
        </div>
      )
    }
    return <CommentInput onSubmit={handleSubmit} />
  }

  return (
    <section className="comment-page">
      <h2 className="comment-page-title">
        댓글 <span className="comment-count">{comments.length}</span>
      </h2>
      {isSeller && (
        <SellerClaimPanel
          products={products}
          postProducts={postProducts}
          serverOffsetMs={serverOffsetMs}
          onConfirm={handleConfirm}
          onReject={handleReject}
        />
      )}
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
        {withRepliesUnderParents(comments).map((comment) => (
          <CommentItem
            key={comment.commentId}
            comment={comment}
            activeClaim={activeClaimByCommentId.get(comment.commentId)}
            serverOffsetMs={serverOffsetMs}
          />
        ))}
      </ul>
      {renderBottomBar()}
    </section>
  )
}

export default CommentPage
