import { useCountdown } from '../../hooks/useCountdown.js'
import { formatRemaining } from '../../utils/format.js'

// 당첨 댓글 옆 ⭐와 입금까지 남은 시간. 입금완료 신고 뒤에는 시간 제한이 없어 남은 시간 대신 상태를 보여 준다 (D-07)
function WinBadge({ status, deadlineAt, serverOffsetMs }) {
  const remainingSeconds = useCountdown(deadlineAt, serverOffsetMs)

  if (status === 'REPORTED') {
    return <span className="win-badge">⭐ 입금확인 중</span>
  }

  return (
    <span className="win-badge">
      ⭐ 당첨 {remainingSeconds > 0 ? `${formatRemaining(remainingSeconds)} 남음` : '확인 중'}
    </span>
  )
}

export default WinBadge
