import SellerClaimRow from './sellerClaimRow.jsx'
import './sellerClaimPanel.css'

// 판매자 댓글 화면 위 당첨 관리. 댓글을 위아래로 찾지 않고 진행 중 당첨만 모아 본다
function SellerClaimPanel({ products, postProducts, serverOffsetMs, onConfirm, onReject }) {
  const activeProducts = products.filter((product) => product.claim)

  return (
    <section className="seller-claim-panel">
      <h3 className="seller-claim-title">진행 중 당첨 {activeProducts.length}개</h3>
      {activeProducts.length === 0 ? (
        <p className="seller-claim-empty">지금 입금을 기다리는 당첨이 없어요.</p>
      ) : (
        <ul className="seller-claim-list">
          {activeProducts.map((product) => (
            <SellerClaimRow
              key={product.claim.claimId}
              product={postProducts.find((item) => item.productId === product.productId)}
              claim={product.claim}
              serverOffsetMs={serverOffsetMs}
              onConfirm={onConfirm}
              onReject={onReject}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

export default SellerClaimPanel
