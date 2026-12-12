import { formatPrice } from '../../utils/format.js'
import './publishSheet.css'

// 네이버 블로그 발행 설정처럼 아래에서 올라오는 시트. 쓰기와 판매 시작을 나눠 실수로 오픈하지 않게 한다
function PublishSheet({ productCount, shippingFee, remoteShippingFee, publishing, errorMessage, onPublish, onClose }) {
  return (
    <div className="publish-sheet-backdrop" onClick={onClose}>
      <section className="publish-sheet" role="dialog" aria-label="판매 시작" onClick={(event) => event.stopPropagation()}>
        <h2 className="publish-sheet-title">판매를 시작할까요?</h2>
        <dl className="publish-sheet-info">
          <dt>상품</dt>
          <dd>{productCount}개</dd>
          <dt>배송비</dt>
          <dd>
            {formatPrice(shippingFee)} (제주, 도서산간 {formatPrice(remoteShippingFee)})
          </dd>
        </dl>
        <p className="publish-sheet-warning">
          판매를 시작하면 바로 댓글 주문을 받아요. 상품은 더 이상 고칠 수 없고 제목, 본문, 사진만 고칠 수 있어요.
        </p>
        {errorMessage && <p className="form-error">{errorMessage}</p>}
        <button type="button" className="form-button publish-sheet-button" disabled={publishing} onClick={onPublish}>
          판매 시작
        </button>
        <button type="button" className="publish-sheet-cancel" onClick={onClose}>
          취소
        </button>
      </section>
    </div>
  )
}

export default PublishSheet
