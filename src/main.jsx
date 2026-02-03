import { StyleSheetManager } from 'styled-components';
import isValidProp from '@emotion/is-prop-valid';
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import React from 'react'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StyleSheetManager shouldForwardProp={isValidProp}>
      <App />
    </StyleSheetManager>
  </React.StrictMode>,
)
