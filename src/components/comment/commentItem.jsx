import { formatTime } from '../../utils/format.js'
import WinBadge from './winBadge.jsx'
import './commentItem.css'

// 네이버 블로그 댓글 한 줄: 프로필, 닉네임, 내용, 시각
function CommentItem({ comment, activeClaim, serverOffsetMs }) {
  const isOrder = comment.type === 'ORDER'

  return (
    <li className={`comment-item ${activeClaim ? 'comment-won' : ''}`}>
      <span className="comment-avatar" aria-hidden="true">{comment.nickname.slice(0, 1)}</span>
      <div className="comment-main">
        <div className="comment-head">
          <span className="comment-nickname">{comment.nickname}</span>
          {isOrder && <span className="comment-order-tag">주문</span>}
          {activeClaim && <WinBadge status={activeClaim.status} deadlineAt={activeClaim.deadlineAt} serverOffsetMs={serverOffsetMs} />}
        </div>
        <p className="comment-content">{comment.content}</p>
        <time className="comment-time" dateTime={comment.createdAt}>{formatTime(comment.createdAt)}</time>
      </div>
    </li>
  )
}

export default CommentItem
