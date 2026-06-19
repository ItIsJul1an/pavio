import {Navigate, Route, Routes} from 'react-router-dom'
import LoginPage from './pages/LoginPage.tsx'
import ProtectedRoute from './route_config/ProtectedRoute.tsx'
import DashboardLayout from './layout/DashboardLayout.tsx'
import DashboardHomePage from './pages/DashboardHomePage.tsx'
import {ClosuresPage} from './pages/ClosurePage.tsx'
import {NewClosurePage} from './pages/NewClosurePage.tsx'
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
                <Route path='einstellungen' element={<SettingsPage/>}/>
            </Route>

            <Route path='*' element={<Navigate to='/' replace/>}/>
        </Routes>
    )
}

export default App
