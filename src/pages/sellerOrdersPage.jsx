import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { useAuth } from '../auth/useAuth.js'
import { fetchOrders } from '../mocks/feedServer.js'
import { formatDateTime, formatPrice } from '../utils/format.js'
import './sellerOrdersPage.css'

const STATUS_LABELS = {
  REPORTED: '입금확인 중',
  CONFIRMED: '입금확인 완료',
}

// 판매자가 발송할 때 보는 주문 목록. 주소는 주문이 생긴 뒤 여기서만 보인다 (05 문서 US-5, AC-21, AC-22)
function SellerOrdersPage() {
  const { postId } = useParams()
  const { me } = useAuth()
  const [orders, setOrders] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let ignore = false
    fetchOrders(postId, me.nickname)
      .then((list) => !ignore && setOrders(list))
      .catch((error) => !ignore && setErrorMessage(error.message))
    return () => {
      ignore = true
    }
  }, [postId, me])

  if (errorMessage) {
    return <p className="orders-empty">{errorMessage}</p>
  }
  if (!orders) {
    return null
  }

  return (
    <div className="orders-page">
      <h1 className="orders-title">주문 {orders.length}건</h1>
      {orders.length === 0 && <p className="orders-empty">아직 입금완료된 주문이 없어요.</p>}
      <ul className="orders-list">
        {orders.map((order) => (
          <li key={order.claimId} className="order-card">
            <p className="order-head">
              <span className={`order-status order-${order.status.toLowerCase()}`}>{STATUS_LABELS[order.status]}</span>
              <strong>
                {order.itemNo}번 {order.productName}
              </strong>
            </p>
            <dl className="order-info">
              <dt>주문자</dt>
              <dd>
                {order.buyerNickname} (실명 {order.buyerRealName})
              </dd>
              <dt>입금액</dt>
              <dd>
                {formatPrice(order.totalAmount)} (배송비 {formatPrice(order.shippingFee)} 포함)
              </dd>
              <dt>받는 사람</dt>
              <dd>
                {order.recipientName}, {order.recipientPhone}
              </dd>
              <dt>주소</dt>
              <dd>
                ({order.zipCode}) {order.address1} {order.address2}
              </dd>
              {order.deliveryNote && (
                <>
                  <dt>요청사항</dt>
                  <dd>{order.deliveryNote}</dd>
                </>
              )}
              <dt>입금완료</dt>
              <dd>{formatDateTime(order.reportedAt)}</dd>
            </dl>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default SellerOrdersPage
