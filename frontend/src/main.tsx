import {createRoot} from 'react-dom/client'
import '@fontsource-variable/pretendard/dynamic-subset.css'
import './index.css'
import App from './App'
import {hydrate} from './store'
void hydrate()
createRoot(document.getElementById('root')!).render(<App />)
