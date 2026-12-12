import { useEffect, useState } from 'react'

function secondsUntil(deadlineAt, serverOffsetMs) {
  const serverNow = Date.now() + serverOffsetMs
  return Math.max(0, Math.floor((Date.parse(deadlineAt) - serverNow) / 1000))
}

// 남은 초. 판정은 서버가 하고 화면은 deadlineAt까지 남은 시간만 센다 (ADR-008)
export function useCountdown(deadlineAt, serverOffsetMs) {
  const [remainingSeconds, setRemainingSeconds] = useState(() => secondsUntil(deadlineAt, serverOffsetMs))

  useEffect(() => {
    const tick = () => setRemainingSeconds(secondsUntil(deadlineAt, serverOffsetMs))
    tick()
    const timerId = setInterval(tick, 1000)
    return () => clearInterval(timerId)
  }, [deadlineAt, serverOffsetMs])

  return remainingSeconds
}
