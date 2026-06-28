/**
 * @fileoverview Container-Komponente für bedingte Zustandsanzeigen.
 *
 * Diese Komponente vereinfacht die Handhabung von Loading-, Error- und
 * Empty-Zuständen in Screens. Sie rendert automatisch die passende
 * ScreenState-Komponente basierend auf den übergebenen Flags.
 *
 * Features:
 * - **Automatische Zustandserkennung**: Zeigt passende UI basierend auf Props
 * - **Prioritätsreihenfolge**: Loading > Error > Empty > Content
 * - **Vollständig konfigurierbar**: Alle Texte und Icons anpassbar
 * - **Aktions-Support**: Retry- und Empty-Aktionen konfigurierbar
 *
 * @module components/ui/state/ScreenStateContainer
 */

import React, {ReactNode} from 'react'
import type {LucideIcon} from 'lucide-react-native'
import {ScreenState} from './screenState'

/**
 * Konfiguration für eine Aktion in der Zustandsanzeige.
 */
interface StateAction {
    /** Button-Label */
    label: string
    /** Callback bei Klick */
    onPress: () => void
    /** Optionales Icon links vom Label */
    icon?: LucideIcon
}

/**
 * Props für die ScreenStateContainer-Komponente.
 */
interface ScreenStateContainerProps {
    /** Zeigt Ladezustand an (höchste Priorität) */
    loading?: boolean
    /** Fehlermeldung - wenn gesetzt, wird Fehlerzustand angezeigt */
    error?: string | null
    /** Zeigt Leerzustand an (niedrigste Priorität) */
    empty?: boolean
    /** Custom-Titel für Ladezustand */
    loadingTitle?: string
    /** Custom-Beschreibung für Ladezustand */
    loadingDescription?: string
    /** Custom-Titel für Leerzustand */
    emptyTitle?: string
    /** Custom-Beschreibung für Leerzustand */
    emptyDescription?: string
    /** Custom-Titel für Fehlerzustand */
    errorTitle?: string
    /** Custom-Beschreibung für Fehlerzustand */
    errorDescription?: string
    /** Custom-Icon für Leerzustand */
    emptyIcon?: LucideIcon
    /** Custom-Icon für Fehlerzustand */
    errorIcon?: LucideIcon
    /** Custom-Icon für Ladezustand */
    loadingIcon?: LucideIcon
    /** Retry-Aktion für Fehlerzustand */
    retryAction?: StateAction
    /** Primäre Aktion für Leerzustand */
    emptyAction?: StateAction
    /** Sekundäre Aktion für Leerzustand */
    secondaryEmptyAction?: StateAction
    /** Nimmt die volle verfügbare Höhe ein */
    fullHeight?: boolean
    /** Kompakteres Layout */
    compact?: boolean
    /** Inhalt, der bei normalem Zustand angezeigt wird */
    children: ReactNode
}

/**
 * Container für automatische Zustandsanzeigen.
 *
 * Diese Komponente wrapped den normalen Screen-Inhalt und zeigt
 * automatisch die passende Zustandsanzeige basierend auf den
 * übergebenen Flags. Die Prioritätsreihenfolge ist:
 *
 * 1. **Loading** (höchste Priorität)
 * 2. **Error** (wenn `error` truthy ist)
 * 3. **Empty** (wenn `empty` true ist)
 * 4. **Children** (normaler Inhalt)
 *
 * Dies ermöglicht eine saubere Trennung von Datenabruf-Logik und
 * UI-Darstellung, ohne komplexe verschachtelte Conditionals.
 *
 * @param props - Komponenten-Props
 * @returns ScreenState für den entsprechenden Zustand oder die Children
 *
 * @example
 * ```tsx
 * // Typische Verwendung mit React Query
 * const { data, isLoading, error, refetch } = useQuery('routes', fetchRoutes);
 *
 * <ScreenStateContainer
 *   loading={isLoading}
 *   error={error?.message}
 *   empty={data?.length === 0}
 *   emptyTitle="Keine Routen"
 *   emptyDescription="Du hast noch keine Routen gespeichert."
 *   emptyAction={{
 *     label: "Route erstellen",
 *     onPress: () => navigation.navigate('CreateRoute'),
 *   }}
 *   retryAction={{
 *     label: "Erneut versuchen",
 *     onPress: refetch,
 *   }}
 * >
 *   <RouteList routes={data} />
 * </ScreenStateContainer>
 * ```
 *
 * @example
 * ```tsx
 * // Mit useState für manuelles State-Management
 * const [loading, setLoading] = useState(true);
 * const [error, setError] = useState<string | null>(null);
 * const [items, setItems] = useState<Item[]>([]);
 *
 * <ScreenStateContainer
 *   loading={loading}
 *   error={error}
 *   empty={items.length === 0}
 *   retryAction={{ label: "Neu laden", onPress: loadItems }}
 * >
 *   {items.map(item => <ItemCard key={item.id} item={item} />)}
 * </ScreenStateContainer>
 * ```
 */
const ScreenStateContainer = ({
                                  loading = false,
                                  error = null,
                                  empty = false,
                                  loadingTitle,
                                  loadingDescription,
                                  emptyTitle,
                                  emptyDescription,
                                  errorTitle,
                                  errorDescription,
                                  emptyIcon,
                                  errorIcon,
                                  loadingIcon,
                                  retryAction,
                                  emptyAction,
                                  secondaryEmptyAction,
                                  fullHeight = true,
                                  compact = false,
                                  children,
                              }: ScreenStateContainerProps) => {

    // ==================== Priorität 1: Loading ====================
    if (loading) {
        return (
            <ScreenState variant='loading'
                         title={loadingTitle}
                         description={loadingDescription}
                         icon={loadingIcon}
                         fullHeight={fullHeight}
                         compact={compact}/>
        )
    }

    // ==================== Priorität 2: Error ====================
    if (error) {
        return (
            <ScreenState variant='error'
                         title={errorTitle}
                         description={errorDescription ?? error}
                         icon={errorIcon}
                         action={retryAction}
                         fullHeight={fullHeight}
                         compact={compact}/>
        )
    }

    // ==================== Priorität 3: Empty ====================
    if (empty) {
        return (
            <ScreenState variant='empty'
                         title={emptyTitle}
                         description={emptyDescription}
                         icon={emptyIcon}
                         action={emptyAction}
                         secondaryAction={secondaryEmptyAction}
                         fullHeight={fullHeight}
                         compact={compact}/>
        )
    }

    // ==================== Normaler Zustand: Children rendern ====================
    return (
        <>
            {children}
        </>
    )
}

export {
    ScreenStateContainer
}