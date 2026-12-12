export function formatPrice(won) {
  return `${won.toLocaleString('ko-KR')}원`
}

// 네이버 블로그 글 날짜처럼 "2026. 12. 13. 20:00"
export function formatDateTime(isoText) {
  const date = new Date(isoText)
  const pad = (number) => String(number).padStart(2, '0')
  return `${date.getFullYear()}. ${date.getMonth() + 1}. ${date.getDate()}. ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

// 선착순이라 댓글 시각은 초까지 보여 준다. 예) 20:01:05
export function formatTime(isoText) {
  const date = new Date(isoText)
  const pad = (number) => String(number).padStart(2, '0')
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

// 남은 초를 "4:05"로
export function formatRemaining(seconds) {
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
}
