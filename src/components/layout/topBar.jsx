import { Link, useNavigate } from 'react-router'
import './topBar.css'

// 네이버 블로그 글 보기처럼 왼쪽 뒤로, 가운데 이름, 오른쪽 My
function TopBar() {
  const navigate = useNavigate()

  return (
    <header className="top-bar">
      <button type="button" className="top-bar-side" aria-label="뒤로" onClick={() => navigate(-1)}>
        ‹
      </button>
      <Link to="/" className="top-bar-title">MoA</Link>
      <Link to="/my" className="top-bar-side top-bar-my">My</Link>
    </header>
  )
}

export default TopBar
