import { useRef } from 'react'
import './writeToolbar.css'

// 네이버 블로그 에디터의 하단 툴바. MoA는 사진과 상품 추가 두 개만 둔다 (research/04 3장)
function WriteToolbar({ canAddPhoto, canAddProduct, onPickPhotos, onAddProduct }) {
  const fileInputRef = useRef(null)

  const handleFiles = (event) => {
    onPickPhotos([...event.target.files])
    // 같은 파일을 다시 골라도 change가 일어나게 비운다
    event.target.value = ''
  }

  return (
    <div className="write-toolbar">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={handleFiles}
      />
      <button type="button" disabled={!canAddPhoto} onClick={() => fileInputRef.current.click()}>
        <span aria-hidden="true">📷</span> 사진
      </button>
      <button type="button" disabled={!canAddProduct} onClick={onAddProduct}>
        <span aria-hidden="true">🏷️</span> 상품 추가
      </button>
    </div>
  )
}

export default WriteToolbar
