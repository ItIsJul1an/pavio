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
                <Route path='sperren' element={<ClosuresPage/>}/>
                <Route path='sperren/neu' element={<NewClosurePage/>}/>
                <Route path='sperren/:closureId' element={<ClosureDetailPage/>}/>
                <Route path='sperren/:closureId/bearbeiten' element={<EditClosurePage/>}/>
                <Route path='einstellungen' element={<SettingsPage/>}/>
            </Route>

            <Route path='*' element={<Navigate to='/' replace/>}/>
        </Routes>
    )
}

export default App
