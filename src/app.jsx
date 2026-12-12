import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import AuthProvider from './auth/authProvider.jsx'
import AppLayout from './components/layout/appLayout.jsx'
import CommentPage from './pages/commentPage.jsx'
import LoginPage from './pages/loginPage.jsx'
import MyPage from './pages/myPage.jsx'
import PostPage from './pages/postPage.jsx'
import SignupPage from './pages/signupPage.jsx'

// 구매자는 인스타 링크로 글 보기에 바로 들어온다. 첫 화면은 셀러 목록이 생기기 전까지 목데이터 글로 보낸다
const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <Navigate to="/posts/1" replace /> },
      { path: '/posts/:postId', element: <PostPage /> },
      { path: '/posts/:postId/comments', element: <CommentPage /> },
      { path: '/my', element: <MyPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignupPage /> },
    ],
  },
])

function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}

export default App
