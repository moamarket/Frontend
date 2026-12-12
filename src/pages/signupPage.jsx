import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '../auth/useAuth.js'
import AddressSearch from '../components/address/addressSearch.jsx'
import { safeNextPath } from '../utils/redirect.js'
import './signupPage.css'

const EMPTY_FORM = {
  loginId: '',
  password: '',
  nickname: '',
  realName: '',
  phone: '',
  zipCode: '',
  address1: '',
  address2: '',
  deliveryNote: '',
  bankName: '',
  accountNumber: '',
  accountHolder: '',
  privacyAgreed: false,
  thirdPartyAgreed: false,
}

const REQUIRED_FIELDS = ['loginId', 'password', 'nickname', 'realName', 'phone', 'zipCode', 'address1']
const SELLER_REQUIRED_FIELDS = ['bankName', 'accountNumber', 'accountHolder']

// 구매자, 판매자 가입. 기본 배송지는 둘 다 필수, 판매자는 계좌도 필수 (01 문서 Q-2 A, Q-3 A).
// 가입을 짧게 하려고 받는 사람과 연락처는 본인 실명과 전화번호로 채운다. 바꾸려면 My 배송지에서 고친다
function SignupPage() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const nextPath = safeNextPath(searchParams.get('next'))
  const [role, setRole] = useState('BUYER')
  const [form, setForm] = useState(EMPTY_FORM)
  const [errorMessage, setErrorMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isSeller = role === 'SELLER'
  const requiredFields = isSeller ? [...REQUIRED_FIELDS, ...SELLER_REQUIRED_FIELDS] : REQUIRED_FIELDS
  const filled = requiredFields.every((field) => form[field].trim()) && form.privacyAgreed && form.thirdPartyAgreed

  const update = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setErrorMessage('')
    // 서버는 숫자만 받는다 (01로 시작 10~11자리). 사람은 010-1234-5678처럼 쓰므로 하이픈을 뗀다
    const phone = form.phone.replace(/\D/g, '')
    try {
      await signup(role, {
        loginId: form.loginId.trim(),
        password: form.password,
        nickname: form.nickname.trim(),
        realName: form.realName.trim(),
        phone,
        address: {
          recipientName: form.realName.trim(),
          recipientPhone: phone,
          zipCode: form.zipCode.trim(),
          address1: form.address1.trim(),
          address2: form.address2.trim(),
          deliveryNote: form.deliveryNote.trim(),
        },
        sellerProfile: isSeller
          ? { bankName: form.bankName.trim(), accountNumber: form.accountNumber.trim(), accountHolder: form.accountHolder.trim() }
          : null,
        privacyAgreed: form.privacyAgreed,
        thirdPartyAgreed: form.thirdPartyAgreed,
      })
      navigate(nextPath, { replace: true })
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h1 className="form-title">회원가입</h1>
      <div className="signup-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={!isSeller} className="signup-tab" onClick={() => setRole('BUYER')}>
          구매자
        </button>
        <button type="button" role="tab" aria-selected={isSeller} className="signup-tab" onClick={() => setRole('SELLER')}>
          판매자
        </button>
      </div>

      <h2 className="form-section-title">계정</h2>
      <input className="form-input" placeholder="아이디" autoCapitalize="none" autoComplete="username" value={form.loginId} onChange={update('loginId')} />
      <input className="form-input" type="password" placeholder="비밀번호" autoComplete="new-password" value={form.password} onChange={update('password')} />
      <input className="form-input" placeholder="닉네임 (댓글에 보여요)" value={form.nickname} onChange={update('nickname')} />
      <input className="form-input" placeholder="실명 (판매자가 입금자명과 대조해요)" autoComplete="name" value={form.realName} onChange={update('realName')} />
      <input className="form-input" type="tel" placeholder="전화번호 (010-1234-5678)" autoComplete="tel" value={form.phone} onChange={update('phone')} />

      <h2 className="form-section-title">기본 배송지</h2>
      <AddressSearch
        zipCode={form.zipCode}
        address1={form.address1}
        onSelect={(found) => setForm((current) => ({ ...current, ...found }))}
      />
      <input className="form-input" placeholder="상세주소" autoComplete="address-line2" value={form.address2} onChange={update('address2')} />
      <input className="form-input" placeholder="배송 요청사항 (선택)" value={form.deliveryNote} onChange={update('deliveryNote')} />

      {isSeller && (
        <>
          <h2 className="form-section-title">입금 받을 계좌</h2>
          <input className="form-input" placeholder="은행" value={form.bankName} onChange={update('bankName')} />
          <input className="form-input" inputMode="numeric" placeholder="계좌번호" value={form.accountNumber} onChange={update('accountNumber')} />
          <input className="form-input" placeholder="예금주" value={form.accountHolder} onChange={update('accountHolder')} />
        </>
      )}

      <h2 className="form-section-title">동의 (필수)</h2>
      <label className="form-check">
        <input type="checkbox" checked={form.privacyAgreed} onChange={update('privacyAgreed')} />
        개인정보 수집, 이용 동의
      </label>
      <label className="form-check">
        <input type="checkbox" checked={form.thirdPartyAgreed} onChange={update('thirdPartyAgreed')} />
        개인정보 제3자(판매자) 제공 동의
      </label>

      {errorMessage && <p className="form-error">{errorMessage}</p>}
      <button type="submit" className="form-button" disabled={!filled || submitting}>
        가입하기
      </button>
    </form>
  )
}

export default SignupPage
