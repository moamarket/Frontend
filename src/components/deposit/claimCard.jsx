import { useState } from 'react'
import { Link } from 'react-router'
import { useCountdown } from '../../hooks/useCountdown.js'
import { formatPrice, formatRemaining } from '../../utils/format.js'
import './claimCard.css'

// 당첨자에게만 보이는 입금 카드. 입금 정보는 댓글에 쓰지 않고 여기에만 보여 준다 (프로토타입 흐름, 05 문서)
function ClaimCard({ myClaim, product, serverOffsetMs, onReport }) {
  const remainingSeconds = useCountdown(myClaim.deadlineAt, serverOffsetMs)
  const [reporting, setReporting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const title = `${product.itemNo}번 ${product.name}`

  if (myClaim.status === 'REPORTED') {
    return (
      <section className="claim-card claim-card-reported">
        <p className="claim-title">✅ {title} 입금완료 신고됨</p>
        <p className="claim-sub">판매자가 입금을 확인하면 감사 댓글이 달려요.</p>
        {myClaim.order && (
          <dl className="claim-amounts">
            <dt>입금하신 금액</dt>
            <dd>{formatPrice(myClaim.order.totalAmount)}</dd>
            <dt>배송지</dt>
            <dd>{myClaim.order.address1}</dd>
          </dl>
        )}
      </section>
    )
  }

  const timeOver = remainingSeconds === 0
  const totalAmount = myClaim.price + myClaim.shippingFee
  const accountText = `${myClaim.bankName} ${myClaim.accountNumber}`

  const handleCopy = () => {
    navigator.clipboard?.writeText(myClaim.accountNumber)
  }

  const handleReport = async () => {
    setReporting(true)
    setErrorMessage('')
    try {
      await onReport(myClaim.claimId)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setReporting(false)
    }
  }

  return (
    <section className="claim-card">
      <div className="claim-head">
        <p className="claim-title">⭐ {title} 당첨!</p>
        <p className={`claim-timer ${remainingSeconds <= 60 ? 'claim-timer-urgent' : ''}`}>
          {formatRemaining(remainingSeconds)}
        </p>
      </div>
      <p className="claim-sub">남은 시간 안에 입금하고 [입금완료]를 눌러 주세요.</p>

      <div className="claim-account">
        <div>
          <p className="claim-account-number">{accountText}</p>
          <p className="claim-account-holder">예금주 {myClaim.accountHolder}</p>
        </div>
        <button type="button" className="claim-copy" onClick={handleCopy}>복사</button>
      </div>

      <dl className="claim-amounts">
        <dt>상품</dt>
        <dd>{formatPrice(myClaim.price)}</dd>
        <dt>배송비</dt>
        <dd>{formatPrice(myClaim.shippingFee)}</dd>
        <dt className="claim-total">입금하실 금액</dt>
        <dd className="claim-total">{formatPrice(totalAmount)}</dd>
      </dl>
      {/* D-25 문구 그대로 */}
      <p className="claim-note">
        *배송비 {formatPrice(myClaim.shippingFee)} 별도입니다. 제주 산간 지역의 경우 {formatPrice(myClaim.remoteShippingFee)}입니다.
      </p>

      {/* D-24 문구 그대로. [입금완료] 바로 위에 고정 */}
      <p className="claim-address-notice">
        배송지는 My의 기본 배송지로 설정됩니다. 배송지 변경을 원하실 경우, 입금완료 전에 수정해주세요!{' '}
        <Link to="/my" className="claim-address-link">배송지 보기</Link>
      </p>
      {errorMessage && <p className="claim-error">{errorMessage}</p>}
      <button type="button" className="claim-report" disabled={timeOver || reporting} onClick={handleReport}>
        {timeOver ? '입금 시간이 지났어요' : '입금완료'}
      </button>
    </section>
  )
}

export default ClaimCard
