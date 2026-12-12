import { Link } from 'react-router'
import './addressCard.css'

// 배송지 한 칸. 기본 배송지는 지울 수 없어서 삭제 버튼을 그리지 않는다 (서버도 409로 막음)
function AddressCard({ address, busy, onSetDefault, onDelete }) {
  return (
    <li className="address-card">
      <div className="address-card-head">
        <span className="address-card-name">{address.recipientName}</span>
        {address.isDefault && <span className="address-card-default">기본</span>}
      </div>
      <p className="address-card-text">
        ({address.zipCode}) {address.address1} {address.address2}
      </p>
      <p className="address-card-sub">{address.recipientPhone}</p>
      {address.deliveryNote && <p className="address-card-sub">{address.deliveryNote}</p>}
      <div className="address-card-actions">
        <Link to={`/my/addresses/${address.id}/edit`}>수정</Link>
        {!address.isDefault && (
          <>
            <button type="button" disabled={busy} onClick={() => onSetDefault(address.id)}>기본으로</button>
            <button type="button" disabled={busy} onClick={() => onDelete(address.id)}>삭제</button>
          </>
        )}
      </div>
    </li>
  )
}

export default AddressCard
