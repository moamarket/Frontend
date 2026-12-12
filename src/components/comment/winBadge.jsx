import { useCountdown } from '../../hooks/useCountdown.js'
import { formatRemaining } from '../../utils/format.js'

// 당첨 댓글 옆 ⭐와 입금까지 남은 시간
function WinBadge({ deadlineAt, serverOffsetMs }) {
  const remainingSeconds = useCountdown(deadlineAt, serverOffsetMs)

  return (
    <span className="win-badge">
      ⭐ 당첨 {remainingSeconds > 0 ? `${formatRemaining(remainingSeconds)} 남음` : '확인 중'}
    </span>
  )
}

export default WinBadge
