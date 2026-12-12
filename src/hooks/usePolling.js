import { useEffect, useRef } from 'react'

// 짧은 폴링 (D-18, ADR-008). 화면이 숨으면 멈추고, 다시 보이면 바로 한 번 부른 뒤 다시 간격대로 부른다.
// 화면을 떠나면(언마운트) 타이머와 이벤트를 모두 정리한다. 안 하면 요청이 계속 나가 D-18 가정보다 요청이 늘어난다
export function usePolling(task, intervalMs) {
  const taskRef = useRef(task)

  // 최신 task를 기억해 두면 task가 바뀌어도 타이머를 다시 만들지 않아도 된다
  useEffect(() => {
    taskRef.current = task
  })

  useEffect(() => {
    let timerId = null

    const run = () => taskRef.current()

    const start = () => {
      if (timerId !== null) {
        return
      }
      run()
      timerId = setInterval(run, intervalMs)
    }

    const stop = () => {
      clearInterval(timerId)
      timerId = null
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stop()
      } else {
        start()
      }
    }

    if (!document.hidden) {
      start()
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      stop()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [intervalMs])
}
