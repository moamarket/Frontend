import './postImages.css'

// 사진은 가로를 꽉 채워 위에서 아래로 (네이버 블로그 본문 사진과 같은 방식)
function PostImages({ images }) {
  const sortedImages = [...images].sort((a, b) => a.sortOrder - b.sortOrder)

  return (
    <div className="post-images">
      {sortedImages.map((image) =>
        image.url ? (
          <img key={image.sortOrder} className="post-image" src={image.url} alt={`사진 ${image.sortOrder}`} />
        ) : (
          // 목데이터에는 실제 사진이 없어서 자리만 보여 준다
          <div key={image.sortOrder} className="post-image post-image-empty">사진 {image.sortOrder}</div>
        ),
      )}
    </div>
  )
}

export default PostImages
