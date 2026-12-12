import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useAuth } from '../auth/useAuth.js'
import PhotoStrip from '../components/write/photoStrip.jsx'
import ProductEditor from '../components/write/productEditor.jsx'
import PublishSheet from '../components/write/publishSheet.jsx'
import WriteToolbar from '../components/write/writeToolbar.jsx'
import * as postServer from '../mocks/postServer.js'
import './writePage.css'

const MAX_IMAGES = 10
const SHIPPING_FEE = 3500
const REMOTE_SHIPPING_FEE = 6000

let nextRowKey = 1

function emptyProduct(index) {
  return { key: nextRowKey++, itemNo: String(index + 1), name: '', priceText: '' }
}

function toRows(products) {
  return products.map((product) => ({ key: nextRowKey++, itemNo: product.itemNo, name: product.name, priceText: String(product.price) }))
}

function toRequestProducts(rows) {
  return rows.map((row) => ({ itemNo: row.itemNo, name: row.name, price: Number(row.priceText) }))
}

// 네이버 블로그 글쓰기 순서: 제목 → 사진 → 본문, 그리고 글 아래 상품 블록.
// 쓰는 동안은 작성중(DRAFT)으로 저장하고, 발행 시트에서 [판매 시작]을 눌러야 오픈한다 (03 문서 AC-1, AC-9)
function WritePage() {
  const { postId: savedPostId } = useParams()
  const { me } = useAuth()
  const navigate = useNavigate()
  const [loaded, setLoaded] = useState(!savedPostId)
  const [status, setStatus] = useState('DRAFT')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [images, setImages] = useState([])
  const [products, setProducts] = useState([])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [sheetOpen, setSheetOpen] = useState(false)
  const [sheetError, setSheetError] = useState('')

  // 이어 쓰기, 또는 판매 중인 글 고치기
  useEffect(() => {
    if (!savedPostId) {
      return
    }
    let ignore = false
    postServer.fetchMyPost(me, savedPostId).then(
      (post) => {
        if (ignore) {
          return
        }
        setStatus(post.status)
        setTitle(post.title)
        setContent(post.content)
        setImages(post.images.map(({ imageKey, url }) => ({ imageKey, url })))
        setProducts(toRows(post.products))
        setLoaded(true)
      },
      (error) => !ignore && setMessage(error.message),
    )
    return () => {
      ignore = true
    }
  }, [me, savedPostId])

  const productsLocked = status !== 'DRAFT'

  const handlePickPhotos = async (files) => {
    const room = MAX_IMAGES - images.length
    if (files.length > room) {
      setMessage(`사진은 ${MAX_IMAGES}장까지예요`)
    }
    for (const file of files.slice(0, room)) {
      try {
        const uploaded = await postServer.uploadImage(file)
        setImages((current) => [...current, uploaded])
      } catch (error) {
        setMessage(error.message)
      }
    }
  }

  const handleProductChange = (index, field, value) => {
    setProducts((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, [field]: value } : row)))
  }

  // 저장하고 글 번호를 돌려준다. 처음 저장이면 글을 만들고 주소를 이어 쓰기 주소로 바꾼다
  const save = async () => {
    const body = {
      title,
      content,
      // 사진 목록을 통째로 바꾸므로 기존 사진 키도 다시 보낸다 (03 문서 3장)
      imageKeys: images.map((image) => image.imageKey),
      // 판매 중인 글은 상품을 빼고 보낸다. 보내면 서버가 409로 막는다 (D-37)
      products: productsLocked ? undefined : toRequestProducts(products),
    }
    if (savedPostId) {
      await postServer.updatePost(me, savedPostId, body)
      return savedPostId
    }
    const created = await postServer.createPost(me, body)
    navigate(`/seller/posts/${created.postId}/edit`, { replace: true })
    return created.postId
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage('')
    try {
      const postId = await save()
      if (productsLocked) {
        navigate(`/posts/${postId}`)
      } else {
        setMessage('임시저장했어요')
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  const handlePublish = async () => {
    setSaving(true)
    setSheetError('')
    try {
      const postId = await save()
      await postServer.openPost(me, postId)
      navigate(`/posts/${postId}`, { replace: true })
    } catch (error) {
      setSheetError(error.message)
    } finally {
      setSaving(false)
    }
  }

  if (!loaded) {
    return message ? <p className="form-link">{message}</p> : null
  }

  return (
    <div className="write-page">
      <div className="write-actions">
        <button type="button" className="write-save" disabled={saving || !title.trim()} onClick={handleSave}>
          {productsLocked ? '수정 완료' : '임시저장'}
        </button>
        {!productsLocked && (
          <button
            type="button"
            className="write-publish"
            disabled={saving || !title.trim() || products.length === 0}
            onClick={() => setSheetOpen(true)}
          >
            발행
          </button>
        )}
      </div>
      {message && <p className="write-message">{message}</p>}

      <input className="write-title" placeholder="제목" value={title} onChange={(event) => setTitle(event.target.value)} />
      <PhotoStrip images={images} onRemove={(index) => setImages((current) => current.filter((_, i) => i !== index))} />
      <textarea
        className="write-content"
        placeholder={'본문을 입력하세요.\n예) 댓글로 "번호 + 상품명"을 남겨 주세요. 가장 먼저 단 분께 당첨돼요.'}
        value={content}
        onChange={(event) => setContent(event.target.value)}
      />
      <ProductEditor
        products={products}
        locked={productsLocked}
        onChange={handleProductChange}
        onRemove={(index) => setProducts((current) => current.filter((_, i) => i !== index))}
      />

      <WriteToolbar
        canAddPhoto={images.length < MAX_IMAGES}
        canAddProduct={!productsLocked}
        onPickPhotos={handlePickPhotos}
        onAddProduct={() => setProducts((current) => [...current, emptyProduct(current.length)])}
      />

      {sheetOpen && (
        <PublishSheet
          productCount={products.length}
          shippingFee={SHIPPING_FEE}
          remoteShippingFee={REMOTE_SHIPPING_FEE}
          publishing={saving}
          errorMessage={sheetError}
          onPublish={handlePublish}
          onClose={() => setSheetOpen(false)}
        />
      )}
    </div>
  )
}

export default WritePage
