import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useAuth } from '../auth/useAuth.js'
import CommentBar from '../components/post/commentBar.jsx'
import PostHeader from '../components/post/postHeader.jsx'
import PostImages from '../components/post/postImages.jsx'
import ProductList from '../components/post/productList.jsx'
import { closePost } from '../api/postApi.js'
import { usePost } from '../hooks/usePost.js'
import { formatPrice } from '../utils/format.js'
import './postPage.css'

// 구매자가 인스타 링크로 처음 들어오는 화면. 네이버 블로그 글 보기 순서를 따른다
function PostPage() {
  const { postId } = useParams()
  const [post, setPost] = usePost(postId)
  const { me } = useAuth()
  const [closing, setClosing] = useState(false)

  if (post === undefined) {
    return null
  }
  if (!post) {
    return <p className="post-missing">글을 찾을 수 없어요.</p>
  }

  const isMine = me?.nickname === post.sellerNickname
  const { status } = post

  // 판매 종료는 되돌릴 수 없고 차순위 승계도 멈추므로 한 번 더 묻는다 (D-37)
  async function handleClose() {
    if (!window.confirm('판매를 종료할까요? 종료하면 댓글을 더 받지 않아요.')) {
      return
    }
    setClosing(true)
    try {
      const result = await closePost(postId)
      setPost((current) => ({ ...current, status: result.status }))
    } catch (error) {
      window.alert(error.message)
    } finally {
      setClosing(false)
    }
  }

  return (
    <article className="post-page">
      {status === 'CLOSED' && <p className="post-closed">판매가 끝난 글이에요.</p>}
      {isMine && (
        <div className="post-seller-actions">
          <Link to={`/seller/posts/${postId}/orders`}>주문 목록</Link>
          <Link to={`/seller/posts/${postId}/edit`}>글 수정</Link>
          {status === 'OPEN' && (
            <button type="button" onClick={handleClose} disabled={closing}>
              판매 종료
            </button>
          )}
        </div>
      )}
      <PostHeader title={post.title} sellerNickname={post.sellerNickname} openedAt={post.openedAt} />
      <PostImages images={post.images} />
      <p className="post-content">{post.content}</p>
      <ProductList products={post.products} />
      <p className="post-shipping">
        배송비 {formatPrice(post.shippingFee)} 별도 (제주, 도서산간 {formatPrice(post.remoteShippingFee)})
      </p>
      <CommentBar postId={post.postId} />
    </article>
  )
}

export default PostPage
