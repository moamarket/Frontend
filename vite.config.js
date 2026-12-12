import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// 개발 때도 화면과 /api를 같은 주소로 보이게 해서 세션 쿠키가 퍼스트파티로 간다 (ADR-010)
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:8080',
      // 업로드 사진 주소가 /images/{imageKey}라 같이 넘긴다 (03 문서)
      '/images': 'http://localhost:8080',
    },
  },
})
