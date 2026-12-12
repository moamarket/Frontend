import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './useAuth.js'

// 로그인이 필요한 화면 묶음. 비로그인이면 로그인 화면으로 보내고, 로그인 뒤 원래 화면으로 돌아온다.
// 화면을 막는 것은 편의일 뿐이고 진짜 막는 것은 서버의 401이다
function RequireLogin() {
  const { me } = useAuth()
  const location = useLocation()

  if (me === undefined) {
    return null
  }
  if (me === null) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
  }
  return <Outlet />
}

export default RequireLogin
