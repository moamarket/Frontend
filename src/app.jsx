import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import AuthProvider from './auth/authProvider.jsx'
import RequireLogin from './auth/requireLogin.jsx'
import RequireSeller from './auth/requireSeller.jsx'
import AppLayout from './components/layout/appLayout.jsx'
import AddressFormPage from './pages/addressFormPage.jsx'
import CommentPage from './pages/commentPage.jsx'
import LoginPage from './pages/loginPage.jsx'
import MyPage from './pages/myPage.jsx'
import PostPage from './pages/postPage.jsx'
import SellerOrdersPage from './pages/sellerOrdersPage.jsx'
import SellerPostsPage from './pages/sellerPostsPage.jsx'
import SignupPage from './pages/signupPage.jsx'
import WritePage from './pages/writePage.jsx'

// 구매자는 인스타 링크로 글 보기에 바로 들어온다. 첫 화면은 셀러 목록이 생기기 전까지 목데이터 글로 보낸다
const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <Navigate to="/posts/1" replace /> },
      { path: '/posts/:postId', element: <PostPage /> },
      { path: '/posts/:postId/comments', element: <CommentPage /> },
      {
        element: <RequireLogin />,
        children: [
          { path: '/my', element: <MyPage /> },
          { path: '/my/addresses/new', element: <AddressFormPage /> },
          { path: '/my/addresses/:addressId/edit', element: <AddressFormPage /> },
          {
            element: <RequireSeller />,
            children: [
              { path: '/seller/posts', element: <SellerPostsPage /> },
              { path: '/seller/posts/new', element: <WritePage /> },
              { path: '/seller/posts/:postId/edit', element: <WritePage /> },
              { path: '/seller/posts/:postId/orders', element: <SellerOrdersPage /> },
            ],
          },
        ],
      },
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
