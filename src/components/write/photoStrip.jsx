import './photoStrip.css'

// 올린 사진을 가로로 보여 준다. 첫 장이 글 맨 위에 온다
function PhotoStrip({ images, onRemove }) {
  if (images.length === 0) {
    return null
  }
  return (
    <ul className="photo-strip">
      {images.map((image, index) => (
        <li key={image.imageKey} className="photo-strip-item">
          <img src={image.url} alt={`사진 ${index + 1}`} />
          {index === 0 && <span className="photo-strip-cover">대표</span>}
          <button type="button" className="photo-strip-remove" aria-label={`사진 ${index + 1} 빼기`} onClick={() => onRemove(index)}>
            ✕
          </button>
        </li>
      ))}
    </ul>
  )
}

export default PhotoStrip
