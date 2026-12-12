import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../auth/useAuth.js'
import AddressCard from '../components/address/addressCard.jsx'
import * as addressServer from '../mocks/addressServer.js'
import './myPage.css'

const MAX_ADDRESSES = 10

// My: 내 정보와 배송지. 당첨자는 입금완료 전에 여기서 기본 배송지를 바꾼다 (D-24)
function MyPage() {
  const { me, logout } = useAuth()
  const navigate = useNavigate()
  const [addresses, setAddresses] = useState([])
  const [busy, setBusy] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const loadAddresses = useCallback(async () => {
    setAddresses(await addressServer.fetchAddresses(me))
  }, [me])

  useEffect(() => {
    let ignore = false
    addressServer.fetchAddresses(me).then((list) => !ignore && setAddresses(list))
    return () => {
      ignore = true
    }
  }, [me])

  // 버튼 하나 누르는 동안 다른 버튼을 막는다. 같은 요청을 두 번 보내도 서버 결과는 같지만 화면이 덜 흔들린다
  const runAction = async (action) => {
    setBusy(true)
    setErrorMessage('')
    try {
      await action()
      await loadAddresses()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  const handleSetDefault = (id) => runAction(() => addressServer.setDefaultAddress(me, id))

  const handleDelete = (id) => {
    if (window.confirm('이 배송지를 지울까요?')) {
      runAction(() => addressServer.deleteAddress(me, id))
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="my-page">
      <section className="my-profile">
        <span className="my-avatar" aria-hidden="true">{me.nickname.slice(0, 1)}</span>
        <div>
          <p className="my-nickname">
            {me.nickname} <span className="my-role">{me.role === 'SELLER' ? '판매자' : '구매자'}</span>
          </p>
          <p className="my-sub">{me.realName}, {me.phone}</p>
        </div>
      </section>

      {me.role === 'SELLER' && (
        <Link to="/seller/posts" className="my-seller-link">내 판매 글 보기 ›</Link>
      )}

      {me.sellerProfile && (
        <section className="my-section">
          <h2 className="my-section-title">입금 받을 계좌</h2>
          <p className="my-text">
            {me.sellerProfile.bankName} {me.sellerProfile.accountNumber} ({me.sellerProfile.accountHolder})
          </p>
        </section>
      )}

      <section className="my-section">
        <div className="my-section-head">
          <h2 className="my-section-title">배송지</h2>
          {addresses.length < MAX_ADDRESSES && <Link to="/my/addresses/new" className="my-add">+ 추가</Link>}
        </div>
        {/* 02 문서 AC-12, D-24 */}
        <p className="my-notice">주문에는 입금완료를 누를 때의 기본 배송지가 들어갑니다.</p>
        {errorMessage && <p className="form-error">{errorMessage}</p>}
        <ul className="my-address-list">
          {addresses.map((address) => (
            <AddressCard
              key={address.id}
              address={address}
              busy={busy}
              onSetDefault={handleSetDefault}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      </section>

      <button type="button" className="my-logout" onClick={handleLogout}>로그아웃</button>
    </div>
  )
}

export default MyPage
