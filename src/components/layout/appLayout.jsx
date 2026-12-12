import { Outlet } from 'react-router'
import TopBar from './topBar.jsx'
import './appLayout.css'

// 모바일 웹 우선. 넓은 화면에서도 가운데 모바일 폭으로 보인다
function AppLayout() {
  return (
    <div className="app-layout">
      <TopBar />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}

export default AppLayout
