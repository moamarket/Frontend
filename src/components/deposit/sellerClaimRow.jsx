import { useState } from 'react'
import { useCountdown } from '../../hooks/useCountdown.js'
import { formatRemaining } from '../../utils/format.js'

// 판매자가 보는 진행 중 당첨 한 줄. 실명을 통장 입금자명과 대조하고 버튼을 누른다 (05 문서 US-3, US-4)
function SellerClaimRow({ product, claim, serverOffsetMs, onConfirm, onReject }) {
  const remainingSeconds = useCountdown(claim.deadlineAt, serverOffsetMs)
  const [busy, setBusy] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const run = async (action) => {
    setBusy(true)
    setErrorMessage('')
    try {
      await action(claim.claimId)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  const handleReject = () => {
    if (window.confirm(`${claim.buyerRealName}님 입금이 없나요? 다음 댓글로 넘어가요.`)) {
      run(onReject)
    }
  }

  return (
    <li className="seller-claim-row">
      <div className="seller-claim-main">
        <p className="seller-claim-product">
          {product.itemNo}번 {product.name}
        </p>
        <p className="seller-claim-buyer">
          {claim.buyerNickname} <strong>실명 {claim.buyerRealName}</strong>
        </p>
        {errorMessage && <p className="form-error">{errorMessage}</p>}
      </div>
      {claim.status === 'REPORTED' ? (
        <div className="seller-claim-actions">
          <button type="button" className="seller-claim-confirm" disabled={busy} onClick={() => run(onConfirm)}>
            입금확인
          </button>
          <button type="button" className="seller-claim-reject" disabled={busy} onClick={handleReject}>
            입금 안 됨
          </button>
        </div>
      ) : (
        <p className="seller-claim-waiting">
          입금 대기
          <br />
          {remainingSeconds > 0 ? formatRemaining(remainingSeconds) : '처리 중'}
        </p>
      )}
    </li>
  )
}

export default SellerClaimRow
