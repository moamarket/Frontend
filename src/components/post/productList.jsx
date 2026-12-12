import { formatPrice } from '../../utils/format.js'
import './productList.css'

const STATUS_LABELS = {
  ON_SALE: '판매중',
  RESERVED: '예약중',
  SOLD: '판매완료',
}

// 상품 번호가 댓글 판정 기준이라 본문 사이가 아니라 글 아래 고정 블록으로 둔다 (research/04 3장)
function ProductList({ products }) {
  return (
    <section className="product-list">
      <h2 className="product-list-title">판매 상품</h2>
      <ul>
        {products.map((product) => (
          <li key={product.productId} className={`product-row product-${product.status.toLowerCase()}`}>
            <span className="product-no">{product.itemNo}</span>
            <span className="product-name">{product.name}</span>
            <span className="product-price">{formatPrice(product.price)}</span>
            <span className="product-status">{STATUS_LABELS[product.status]}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ProductList
