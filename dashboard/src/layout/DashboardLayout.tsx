/**
 * @fileoverview Haupt-Layout für den Dashboard-Bereich.
 *
 * Stellt die grundlegende Seitenstruktur mit Sidebar-Navigation
 * und Content-Bereich bereit. Enthält Logout-Funktionalität.
 *
 * @module layout/DashboardLayout
 */

import {signOut} from 'firebase/auth'
import {CirclePlus, LayoutDashboard, LogOut, Settings, TriangleAlert} from 'lucide-react'
import {NavLink, Outlet, useNavigate} from 'react-router-dom'
import {auth} from '../firebase/firebase'

/**
 * Dashboard-Layout-Komponente mit responsiver Sidebar.
 *
 * Features:
 * - Sticky Sidebar auf Desktop (lg Breakpoint)
 * - Horizontale Navigation auf Mobile
 * - Aktive Route wird hervorgehoben
 * - Logout-Button mit Firebase-Abmeldung
 *
 * @returns Das Dashboard-Layout mit Navigation und Outlet für Unterseiten
 */
const DashboardLayout = () => {

    const navigate = useNavigate()

    /**
     * Meldet den Benutzer ab und leitet zur Login-Seite weiter.
     */
    const handleLogout = async () => {
        await signOut(auth)
        navigate('/login')
    }

    /**
     * Generiert CSS-Klassen für NavLink basierend auf Aktivstatus.
     *
     * @param isActive - Ob die Route aktuell aktiv ist
     * @returns Zusammengesetzte Tailwind-CSS-Klassen
     */
    const navLinkClassName = ({isActive}: { isActive: boolean }) =>
        [
            'inline-flex items-center gap-2 rounded-xl px-4 py-3 font-semibold no-underline transition',
            isActive
                ? 'bg-pavio-primary text-white'
                : 'text-pavio-primary hover:bg-pavio-primary hover:text-white',
        ].join(' ')

    return (
        <div className='min-h-screen bg-[#f7f5f0] lg:grid lg:grid-cols-[280px_1fr]'>
            {/* Sidebar-Navigation */}
            <aside
                className='flex border-b border-pavio-border bg-white p-6 lg:sticky lg:top-0 lg:h-screen lg:flex-col lg:border-b-0 lg:border-r'>
                {/* Logo und Branding */}
                <div className='flex items-center gap-3 lg:mb-9'>
                    <span
                        className='grid h-11 w-11 place-items-center rounded-xl bg-pavio-primary text-lg font-black text-white'>
                        P
                    </span>
                    <div>
                        <strong className='block text-[#130b2f]'>PAVIO</strong>
                        <small className='block text-pavio-muted'>Gemeinde-Dashboard</small>
                    </div>
                </div>

                {/* Navigationslinks */}
                <nav className='ml-auto hidden gap-2 lg:ml-0 lg:grid'>
                    <NavLink className={navLinkClassName} to='/'>
                        <LayoutDashboard size={18} strokeWidth={2.4}/>
                        Übersicht
                    </NavLink>
                    <NavLink className={navLinkClassName} to='/sperren'>
                        <TriangleAlert size={18} strokeWidth={2.4}/>
                        Sperren
                    </NavLink>
                    <NavLink className={navLinkClassName} to='/sperren/neu'>
                        <CirclePlus size={18} strokeWidth={2.4}/>
                        Neue Sperre
                    </NavLink>
                    <NavLink className={navLinkClassName} to='/einstellungen'>
                        <Settings size={18} strokeWidth={2.4}/>
                        Einstellungen
                    </NavLink>
                </nav>

                {/* Logout-Button */}
                <button
                    className='ml-4 inline-flex items-center gap-2 rounded-xl border border-pavio-border bg-white px-4 py-3 font-bold text-[#5c5467] transition hover:bg-[#f7f5f0] lg:ml-0 lg:mt-auto'
                    type='button'
                    onClick={handleLogout}
                >
                    <LogOut size={18} strokeWidth={2.4}/>
                    Ausloggen
                </button>
            </aside>

            {/* Hauptinhalt-Bereich */}
            <main className='p-6 lg:p-9'>
                <Outlet/>
            </main>
        </div>
    )
}

export default DashboardLayout