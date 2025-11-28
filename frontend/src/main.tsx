import React from 'react'
import ReactDOM from 'react-dom/client'
import { ConfigProvider } from 'antd'
import { QueryProvider } from '@shared/providers/QueryProvider'
import App from './App.tsx'
import './index.css'

// Ant Design theme configuration
const theme = {
  token: {
    colorPrimary: '#1890ff',
    borderRadius: 6,
  },
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryProvider>
      <ConfigProvider theme={theme}>
        <App />
      </ConfigProvider>
    </QueryProvider>
  </React.StrictMode>,
)