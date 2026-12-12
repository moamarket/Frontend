import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '../auth/useAuth.js'
import { safeNextPath } from '../utils/redirect.js'

// 인스타 인앱 브라우저는 쿠키가 따로라 여기서 다시 로그인하게 된다. 그래서 아이디와 비밀번호만 받는다 (ADR-010)
function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const nextPath = safeNextPath(searchParams.get('next'))
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setErrorMessage('')
    try {
      await login(loginId.trim(), password)
      navigate(nextPath, { replace: true })
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h1 className="form-title">로그인</h1>
      <input
        className="form-input"
        value={loginId}
        placeholder="아이디"
        autoComplete="username"
        autoCapitalize="none"
        onChange={(event) => setLoginId(event.target.value)}
      />
      <input
        className="form-input"
        type="password"
        value={password}
        placeholder="비밀번호"
        autoComplete="current-password"
        onChange={(event) => setPassword(event.target.value)}
      />
      {errorMessage && <p className="form-error">{errorMessage}</p>}
      <button type="submit" className="form-button" disabled={!loginId.trim() || !password || submitting}>
        로그인
      </button>
      <p className="form-link">
        처음이신가요? <Link to={`/signup?next=${encodeURIComponent(nextPath)}`}>회원가입</Link>
      </p>
    </form>
  )
}

export default LoginPage
