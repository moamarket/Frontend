import { useEffect, useState } from 'react'
import { fetchPost } from '../api/postApi.js'

// 글 상세 한 번 받기. post: undefined는 불러오는 중, null은 없는 글(또는 남의 작성중 글)
export function usePost(postId) {
  const [post, setPost] = useState(undefined)

  useEffect(() => {
    let ignore = false
    fetchPost(postId).then(
      (detail) => !ignore && setPost(detail),
      () => !ignore && setPost(null),
    )
    return () => {
      ignore = true
    }
  }, [postId])

  return [post, setPost]
}
