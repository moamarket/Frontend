const loading = {}

// 외부 스크립트를 한 번만 불러온다. 같은 주소를 여러 화면이 불러도 요청은 하나
export function loadScript(src) {
  if (!loading[src]) {
    loading[src] = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = src
      script.async = true
      script.onload = resolve
      script.onerror = () => {
        delete loading[src]
        reject(new Error('스크립트를 불러오지 못했습니다'))
      }
      document.head.appendChild(script)
    })
  }
  return loading[src]
}
