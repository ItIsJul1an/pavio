import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter} from 'react-router-dom'
import App from './App.tsx'
import './index.css'

/**
 * Rendert die Anwendung in das Root-DOM-Element.
 *
 * Konfiguration:
 * - StrictMode: Aktiviert zusätzliche Prüfungen in der Entwicklungsumgebung
 * - BrowserRouter: Ermöglicht clientseitige Navigation via HTML5 History API
 */
createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <App/>
        </BrowserRouter>
    </StrictMode>,
)
