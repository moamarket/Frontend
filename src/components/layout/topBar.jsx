import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../auth/useAuth.js'
import './topBar.css'

// 네이버 블로그 글 보기처럼 왼쪽 뒤로, 가운데 이름, 오른쪽 My (비로그인이면 로그인)
function TopBar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { me } = useAuth()
  // 로그인, 가입 화면에서는 오른쪽 링크를 숨긴다. 로그인 화면이 자기 자신으로 돌아가는 링크가 되지 않게
  const onAuthPage = ['/login', '/signup'].includes(location.pathname)

  return (
    <header className="top-bar">
      <button type="button" className="top-bar-side" aria-label="뒤로" onClick={() => navigate(-1)}>
        ‹
      </button>
      <Link to="/" className="top-bar-title">MoA</Link>
      {onAuthPage ? (
        <span className="top-bar-side" />
      ) : me === null ? (
        <Link to={`/login?next=${encodeURIComponent(location.pathname)}`} className="top-bar-side top-bar-my">
          로그인
        </Link>
      ) : (
        <Link to="/my" className="top-bar-side top-bar-my">My</Link>
      )}
    </header>
  )
}

export default TopBar
