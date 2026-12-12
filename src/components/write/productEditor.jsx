import { formatPrice } from '../../utils/format.js'
import './productEditor.css'

// 글 아래 고정 상품 블록. 번호는 "1", "1-2"처럼 판매자가 자유롭게 쓴다 (ERD v2). 수량 칸은 없다 (D-12).
// 판매를 시작한 글은 상품을 못 바꾼다 (D-37)
function ProductEditor({ products, locked, onChange, onRemove }) {
  if (products.length === 0) {
    return <p className="product-editor-empty">아래 [상품 추가]로 팔 상품을 넣어 주세요.</p>
  }

  return (
    <section className="product-editor">
      <h2 className="product-editor-title">판매 상품 {locked && <small>(판매 중이라 수정할 수 없어요)</small>}</h2>
      <ul>
        {products.map((product, index) =>
          locked ? (
            <li key={product.key} className="product-editor-row">
              <span className="product-editor-no">{product.itemNo}</span>
              <span className="product-editor-name">{product.name}</span>
              <span>{formatPrice(Number(product.priceText))}</span>
            </li>
          ) : (
            <li key={product.key} className="product-editor-row">
              <input
                className="product-editor-input product-editor-no"
                placeholder="번호"
                value={product.itemNo}
                onChange={(event) => onChange(index, 'itemNo', event.target.value)}
              />
              <input
                className="product-editor-input product-editor-name"
                placeholder="상품 이름"
                value={product.name}
                onChange={(event) => onChange(index, 'name', event.target.value)}
              />
              <input
                className="product-editor-input product-editor-price"
                inputMode="numeric"
                placeholder="가격"
                value={product.priceText}
                onChange={(event) => onChange(index, 'priceText', event.target.value.replace(/[^0-9]/g, ''))}
              />
              <button type="button" className="product-editor-remove" aria-label="상품 빼기" onClick={() => onRemove(index)}>
                ✕
              </button>
            </li>
          ),
        )}
      </ul>
    </section>
  )
}

export default ProductEditor
