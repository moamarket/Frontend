export function formatPrice(won) {
  return `${won.toLocaleString('ko-KR')}원`
}

// 네이버 블로그 글 날짜처럼 "2026. 12. 13. 20:00"
export function formatDateTime(isoText) {
  const date = new Date(isoText)
  const pad = (number) => String(number).padStart(2, '0')
  return `${date.getFullYear()}. ${date.getMonth() + 1}. ${date.getDate()}. ${pad(date.getHours())}:${pad(date.getMinutes())}`
}
