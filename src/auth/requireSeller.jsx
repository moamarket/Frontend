import { Outlet } from 'react-router'
import { useAuth } from './useAuth.js'

// 판매자 화면 묶음. RequireLogin 안에 둔다. 진짜 막는 것은 서버의 403이다 (03 문서 AC-3)
function RequireSeller() {
  const { me } = useAuth()

  if (me.role !== 'SELLER') {
    return <p className="form-link">판매자만 쓸 수 있는 화면이에요.</p>
  }
  return <Outlet />
}

export default RequireSeller
