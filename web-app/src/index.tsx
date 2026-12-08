import React from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { ThemeProvider } from '@mui/material/styles'
import { Router } from 'react-router'
import { createHead, UnheadProvider } from '@unhead/react/client'

import { store, history } from '@/store'
import App from '@/App'
import '@/global.css'
import { darkTheme } from '@/themes'

const head = createHead()

const domNode = document.getElementById('root')
const root = createRoot(domNode!)

root.render(
  <Provider store={store}>
    <Router history={history}>
      <ThemeProvider theme={darkTheme}>
        <UnheadProvider head={head}>
          <App />
        </UnheadProvider>
      </ThemeProvider>
    </Router>
  </Provider>
)

if (process.env.NODE_ENV === 'development') {
  new EventSource('/esbuild').addEventListener('change', () =>
    location.reload()
  )
}
