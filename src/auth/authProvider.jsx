import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authServer from '../mocks/authServer.js'
import { AuthContext } from './authContext.js'

// 로그인 상태를 앱 전체에 나눠 준다. 세션은 서버(쿠키)에 있고, 화면은 GET /api/me 결과만 들고 있는다.
// me: undefined는 아직 확인 중, null은 비로그인
function AuthProvider({ children }) {
  const [me, setMe] = useState(undefined)

  const refreshMe = useCallback(async () => {
    try {
      setMe(await authServer.fetchMe())
    } catch {
      setMe(null)
    }
  }, [])

  // 처음 열 때 한 번 세션을 확인한다. 화면을 떠난 뒤 늦게 온 응답은 버린다
  useEffect(() => {
    let ignore = false
    authServer.fetchMe().then(
      (user) => !ignore && setMe(user),
      () => !ignore && setMe(null),
    )
    return () => {
      ignore = true
    }
  }, [])

  const login = useCallback(
    async (loginId, password) => {
      await authServer.login(loginId, password)
      await refreshMe()
    },
    [refreshMe],
  )

  const signup = useCallback(
    async (role, form) => {
      await authServer.signup(role, form)
      await refreshMe()
    },
    [refreshMe],
  )

  const logout = useCallback(async () => {
    await authServer.logout()
    setMe(null)
  }, [])

  const value = useMemo(() => ({ me, login, signup, logout, refreshMe }), [me, login, signup, logout, refreshMe])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
