import { useState } from 'react'
import './commentInput.css'

const MAX_LENGTH = 300

// 네이버 블로그 댓글처럼 맨 아래 고정 입력창. 주문 형식을 placeholder로 알려 준다
function CommentInput({ onSubmit }) {
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const trimmed = content.trim()

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!trimmed || submitting) {
      return
    }
    setSubmitting(true)
    try {
      await onSubmit(trimmed)
      setContent('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="comment-input" onSubmit={handleSubmit}>
      <input
        className="comment-input-field"
        value={content}
        maxLength={MAX_LENGTH}
        placeholder="번호 + 상품명 (예: 3 니트)"
        onChange={(event) => setContent(event.target.value)}
      />
      <button type="submit" className="comment-input-button" disabled={!trimmed || submitting}>
        등록
      </button>
    </form>
  )
}

export default CommentInput
