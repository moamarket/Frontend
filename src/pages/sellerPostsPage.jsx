import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth/useAuth.js'
import * as postServer from '../mocks/postServer.js'
import { formatDateTime } from '../utils/format.js'
import './sellerPostsPage.css'

const STATUS_LABELS = {
  DRAFT: '작성중',
  OPEN: '판매중',
  CLOSED: '판매종료',
}

// 네이버 블로그 "내 블로그"처럼 프로필, 글 목록, 글쓰기 버튼
function SellerPostsPage() {
  const { me } = useAuth()
  const [posts, setPosts] = useState(null)

  useEffect(() => {
    let ignore = false
    postServer.fetchMyPosts(me).then((list) => !ignore && setPosts(list))
    return () => {
      ignore = true
    }
  }, [me])

  return (
    <div className="seller-posts">
      <section className="seller-profile">
        <span className="seller-avatar" aria-hidden="true">{me.nickname.slice(0, 1)}</span>
        <div>
          <p className="seller-nickname">{me.nickname}의 플리마켓</p>
          <p className="seller-count">판매 글 {posts ? posts.length : 0}개</p>
        </div>
      </section>

      {posts && posts.length === 0 && <p className="seller-empty">아직 판매 글이 없어요. 첫 글을 써 보세요.</p>}
      <ul className="seller-post-list">
        {(posts ?? []).map((post) => (
          // 작성중 글은 이어 쓰기, 나머지는 글 보기로 간다
          <li key={post.postId}>
            <Link
              to={post.status === 'DRAFT' ? `/seller/posts/${post.postId}/edit` : `/posts/${post.postId}`}
              className="seller-post-row"
            >
              <span className={`seller-post-status seller-post-${post.status.toLowerCase()}`}>{STATUS_LABELS[post.status]}</span>
              <span className="seller-post-title">{post.title}</span>
              <span className="seller-post-meta">
                상품 {post.productCount}개{post.openedAt && `, ${formatDateTime(post.openedAt)} 오픈`}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <Link to="/seller/posts/new" className="seller-write-button">✏️ 글쓰기</Link>
    </div>
  )
}

export default SellerPostsPage
