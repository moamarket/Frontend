import { formatTime } from '../../utils/format.js'
import WinBadge from './winBadge.jsx'
import './commentItem.css'

const TYPE_TAGS = {
  ORDER: '주문',
  DEPOSIT_REPORT: '입금완료',
}

// 네이버 블로그 댓글 한 줄: 프로필, 닉네임, 내용, 시각.
// 판매자 감사 댓글(SYSTEM)은 당첨 댓글 아래 답글로 들여 쓴다 (05 문서 AC-12)
function CommentItem({ comment, activeClaim, serverOffsetMs }) {
  const isReply = comment.parentId !== null
  const tag = TYPE_TAGS[comment.type]
  const classNames = ['comment-item', activeClaim && 'comment-won', isReply && 'comment-reply'].filter(Boolean).join(' ')

  return (
    <li className={classNames}>
      {isReply && <span className="comment-reply-mark" aria-hidden="true">↳</span>}
      <span className="comment-avatar" aria-hidden="true">{comment.nickname.slice(0, 1)}</span>
      <div className="comment-main">
        <div className="comment-head">
          <span className="comment-nickname">{comment.nickname}</span>
          {comment.type === 'SYSTEM' && <span className="comment-seller-tag">판매자</span>}
          {/* 실명은 그 글의 판매자에게만 온다 (04 문서 AC-18) */}
          {activeClaim?.buyerRealName && <span className="comment-real-name">{activeClaim.buyerRealName}</span>}
          {tag && <span className="comment-order-tag">{tag}</span>}
          {activeClaim && <WinBadge status={activeClaim.status} deadlineAt={activeClaim.deadlineAt} serverOffsetMs={serverOffsetMs} />}
        </div>
        <p className="comment-content">{comment.content}</p>
        <time className="comment-time" dateTime={comment.createdAt}>{formatTime(comment.createdAt)}</time>
      </div>
    </li>
  )
}

export default CommentItem
