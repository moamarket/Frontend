import { formatDateTime } from '../../utils/format.js'
import './postHeader.css'

// 네이버 블로그 글 위쪽 순서: 카테고리, 큰 제목, 프로필(사진, 닉네임, 날짜)
function PostHeader({ title, sellerNickname, openedAt }) {
  return (
    <header className="post-header">
      <p className="post-category">플리마켓</p>
      <h1 className="post-title">{title}</h1>
      <div className="post-profile">
        <span className="post-avatar" aria-hidden="true">{sellerNickname.slice(0, 1)}</span>
        <div>
          <p className="post-nickname">{sellerNickname}</p>
          {openedAt && <p className="post-date">{formatDateTime(openedAt)}</p>}
        </div>
      </div>
    </header>
  )
}

export default PostHeader
