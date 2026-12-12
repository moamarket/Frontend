import { useEffect, useRef, useState } from 'react'
import { loadScript } from '../../utils/loadScript.js'
import './addressSearch.css'

const POSTCODE_SCRIPT = 'https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js'

// 카카오 우편번호 서비스 (D-34, 배송지 Q-3 A). 스크립트 주소는 서비스 안내대로 kakaocdn (2026-12 daumcdn 종료 예정). 우편번호가 정확해야 도서산간 배송비 판정이 맞다 (D-25, D-39).
// 인스타 인앱 브라우저는 팝업을 막는 경우가 많아 팝업 대신 화면 안에 펼친다(embed)
function AddressSearch({ zipCode, address1, onSelect }) {
  const [open, setOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const containerRef = useRef(null)
  // 부모가 매번 새 함수를 넘겨도 검색창을 다시 만들지 않게 최신 함수만 기억한다
  const onSelectRef = useRef(onSelect)

  useEffect(() => {
    onSelectRef.current = onSelect
  })

  useEffect(() => {
    if (!open) {
      return
    }
    let cancelled = false
    loadScript(POSTCODE_SCRIPT)
      .then(() => {
        if (cancelled) {
          return
        }
        new window.daum.Postcode({
          oncomplete: (data) => {
            onSelectRef.current({ zipCode: data.zonecode, address1: data.roadAddress || data.jibunAddress })
            setOpen(false)
          },
          width: '100%',
          height: '100%',
        }).embed(containerRef.current)
      })
      .catch((error) => setErrorMessage(error.message))
    return () => {
      cancelled = true
    }
  }, [open])

  return (
    <div className="address-search">
      <div className="address-search-row">
        <input className="form-input address-search-zip" placeholder="우편번호" value={zipCode} readOnly />
        <button type="button" className="address-search-button" onClick={() => setOpen((current) => !current)}>
          {open ? '닫기' : '주소 검색'}
        </button>
      </div>
      {open && <div ref={containerRef} className="address-search-frame" />}
      {errorMessage && <p className="form-error">{errorMessage}</p>}
      <input className="form-input" placeholder="주소 (검색으로 입력)" value={address1} readOnly />
    </div>
  )
}

export default AddressSearch
