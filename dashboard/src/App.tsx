import {Navigate, Route, Routes} from 'react-router-dom'
import LoginPage from './pages/LoginPage.tsx'
import ProtectedRoute from './route_config/ProtectedRoute.tsx'
import DashboardLayout from './layout/DashboardLayout.tsx'
import DashboardHomePage from './pages/DashboardHomePage.tsx'
import {ClosuresPage} from './pages/ClosurePage.tsx'
import {NewClosurePage} from './pages/NewClosurePage.tsx'
import {ClosureDetailPage} from './pages/ClosureDetailsPage.tsx'
import {EditClosurePage} from './pages/EditClosurePage.tsx'
import SettingsPage from './pages/SettingsPage.tsx'


/**
 * Haupt-App-Komponente mit Routing-Konfiguration.
 *
 * Routen-Struktur:
 * - `/login` – Öffentliche Login-Seite
 * - `/` – Geschützter Dashboard-Bereich (erfordert Authentifizierung)
 *   - `/` – Dashboard-Startseite mit Übersicht
 *   - `/sperren` – Liste aller Sperren
 *   - `/sperren/neu` – Neue Sperre erstellen
 *   - `/sperren/:closureId` – Detailansicht einer Sperre
 *   - `/sperren/:closureId/bearbeiten` – Sperre bearbeiten
 *   - `/einstellungen` – Gemeinde-Einstellungen
 * - `*` – Fallback-Redirect zur Startseite
 *
 * @returns {JSX.Element} Die konfigurierte Routes-Komponente
 */
const App = () => {

    return (
        <Routes>
            <Route path='/login' element={<LoginPage/>}/>

            <Route path='/'
                   element={
                       <ProtectedRoute>
                           <DashboardLayout/>
                       </ProtectedRoute>
                   }>

                <Route index element={<DashboardHomePage/>}/>

                <Route path='sperren'>
                    <Route index element={<ClosuresPage/>}/>
                    <Route path='neu' element={<NewClosurePage/>}/>
                    <Route path=':closureId' element={<ClosureDetailPage/>}/>
                    <Route path=':closureId/bearbeiten' element={<EditClosurePage/>}/>
                </Route>

                <Route path='einstellungen' element={<SettingsPage/>}/>
            </Route>

            <Route path='*' element={<Navigate to='/' replace/>}/>
        </Routes>
    )
}

export default App
