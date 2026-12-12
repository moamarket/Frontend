import { useParams } from 'react-router'

// 판매 글 보기. 내용은 2단계에서 목데이터로 채운다
function PostPage() {
  const { postId } = useParams()

  return <h2>판매 글 {postId}</h2>
}

export default PostPage
