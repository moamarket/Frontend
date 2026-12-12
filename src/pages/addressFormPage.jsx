import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useAuth } from '../auth/useAuth.js'
import AddressSearch from '../components/address/addressSearch.jsx'
import * as addressServer from '../mocks/addressServer.js'

const EMPTY_FORM = {
  recipientName: '',
  recipientPhone: '',
  zipCode: '',
  address1: '',
  address2: '',
  deliveryNote: '',
  setDefault: false,
}

const REQUIRED_FIELDS = ['recipientName', 'recipientPhone', 'zipCode', 'address1']

// 배송지 추가와 수정을 한 화면에서. 주소 id가 있으면 수정이다
function AddressFormPage() {
  const { addressId } = useParams()
  const isEdit = Boolean(addressId)
  const { me } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errorMessage, setErrorMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isEdit) {
      return
    }
    let ignore = false
    addressServer.fetchAddress(me, addressId).then(
      (address) => !ignore && setForm({ ...EMPTY_FORM, ...address }),
      (error) => !ignore && setErrorMessage(error.message),
    )
    return () => {
      ignore = true
    }
  }, [isEdit, me, addressId])

  const filled = REQUIRED_FIELDS.every((field) => String(form[field]).trim())

  const update = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setErrorMessage('')
    const body = {
      recipientName: form.recipientName.trim(),
      recipientPhone: form.recipientPhone.trim(),
      zipCode: form.zipCode,
      address1: form.address1,
      address2: form.address2.trim(),
      deliveryNote: form.deliveryNote.trim(),
      setDefault: form.setDefault,
    }
    try {
      if (isEdit) {
        await addressServer.updateAddress(me, addressId, body)
      } else {
        await addressServer.addAddress(me, body)
      }
      navigate('/my', { replace: true })
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h1 className="form-title">{isEdit ? '배송지 수정' : '배송지 추가'}</h1>
      <input className="form-input" placeholder="받는 사람" value={form.recipientName} onChange={update('recipientName')} />
      <input className="form-input" type="tel" placeholder="연락처 (010-1234-5678)" value={form.recipientPhone} onChange={update('recipientPhone')} />
      <AddressSearch
        zipCode={form.zipCode}
        address1={form.address1}
        onSelect={(found) => setForm((current) => ({ ...current, ...found }))}
      />
      <input className="form-input" placeholder="상세주소" value={form.address2} onChange={update('address2')} />
      <input className="form-input" placeholder="배송 요청사항 (선택)" value={form.deliveryNote} onChange={update('deliveryNote')} />
      {/* 기본 변경은 목록의 [기본으로]로 한다. 추가할 때만 바로 기본으로 만들 수 있다 (02 문서 AC-3) */}
      {!isEdit && (
        <label className="form-check">
          <input type="checkbox" checked={form.setDefault} onChange={update('setDefault')} />
          기본 배송지로 설정
        </label>
      )}
      {errorMessage && <p className="form-error">{errorMessage}</p>}
      <button type="submit" className="form-button" disabled={!filled || submitting}>
        저장
      </button>
    </form>
  )
}

export default AddressFormPage
