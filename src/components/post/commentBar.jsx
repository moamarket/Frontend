import { Link } from 'react-router'
import './commentBar.css'

// 네이버 블로그 하단 고정 바. MoA는 공감, 공유가 범위 밖이라 댓글 버튼 하나만 크게 둔다
function CommentBar({ postId }) {
  return (
    <nav className="comment-bar">
      <Link to={`/posts/${postId}/comments`} className="comment-bar-button">
        💬 댓글로 주문하기
      </Link>
    </nav>
  )
}

export default CommentBar
