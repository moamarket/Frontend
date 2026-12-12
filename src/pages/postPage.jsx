import { useParams } from 'react-router'
import CommentBar from '../components/post/commentBar.jsx'
import PostHeader from '../components/post/postHeader.jsx'
import PostImages from '../components/post/postImages.jsx'
import ProductList from '../components/post/productList.jsx'
import { postDetails } from '../mocks/postDetail.js'
import { formatPrice } from '../utils/format.js'
import './postPage.css'

// 구매자가 인스타 링크로 처음 들어오는 화면. 네이버 블로그 글 보기 순서를 따른다
function PostPage() {
  const { postId } = useParams()
  const post = postDetails[postId]

  if (!post) {
    return <p className="post-missing">글을 찾을 수 없어요.</p>
  }

  return (
    <article className="post-page">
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
