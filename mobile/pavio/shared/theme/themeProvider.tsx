/**
 * @fileoverview Theme Context und Provider für die Pavio App
 *
 * Stellt das Theme-System der App bereit, das automatisch zwischen
 * Light- und Dark-Mode wechselt basierend auf den System-Einstellungen.
 * Enthält den ThemeProvider und praktische Hooks für den Theme-Zugriff.
 *
 * @module theme/themeProvider
 *
 * @example
 * ```typescript
 * // In der Root-Komponente
 * import { ThemeProvider } from './theme/themeProvider';
 *
 * function App() {
 *   return (
 *     <ThemeProvider>
 *       <Navigation />
 *     </ThemeProvider>
 *   );
 * }
 * ```
 */

import {
    createContext,
    useContext,
    useMemo,
} from 'react'
import {useColorScheme} from 'react-native'

import {lightTheme} from './light'
import {darkTheme} from './dark'
import type {Theme} from './types'

/**
 * React Context für das aktuelle Theme.
 *
 * Standardmäßig wird das Light Theme verwendet, bis der Provider
 * das korrekte Theme basierend auf den System-Einstellungen setzt.
 *
 * @internal
 */
const ThemeContext = createContext<Theme>(lightTheme)

/**
 * Props für den ThemeProvider.
 *
 * @interface ThemeProviderProps
 */
interface ThemeProviderProps {
    /** Kind-Komponenten, die Zugriff auf das Theme erhalten */
    children: React.ReactNode
}

/**
 * Provider-Komponente für das Theme-System.
 *
 * Überwacht automatisch die System-Farbschema-Einstellung und
 * stellt das entsprechende Theme (Light/Dark) für alle
 * Kind-Komponenten bereit.
 *
 * @param props - Provider Props
 * @param props.children - Kind-Komponenten
 * @returns Provider-Komponente mit Theme-Context
 *
 * @example
 * ```typescript
 * // Typische Verwendung in _layout.tsx
 * export default function RootLayout() {
 *   return (
 *     <ThemeProvider>
 *       <SafeAreaProvider>
 *         <Stack />
 *       </SafeAreaProvider>
 *     </ThemeProvider>
 *   );
 * }
 * ```
 */
export function ThemeProvider({children}: ThemeProviderProps) {
    // System-Farbschema abrufen ('light' | 'dark' | null)
    const scheme = useColorScheme()

    // Theme basierend auf System-Einstellung auswählen
    // Memoisiert um unnötige Re-Renders zu vermeiden
    const theme = useMemo(
        () => (scheme === 'dark' ? darkTheme : lightTheme),
        [scheme]
    )

    return (
        <ThemeContext.Provider value={theme}>
            {children}
        </ThemeContext.Provider>
    )
}

/**
 * Hook zum Abrufen des aktuellen Themes.
 *
 * Gibt das vollständige Theme-Objekt mit allen Farben,
 * Abständen, Radien und Typografie-Einstellungen zurück.
 *
 * @returns Das aktuelle Theme-Objekt
 *
 * @example
 * ```typescript
 * function MyComponent() {
 *   const theme = useTheme();
 *
 *   return (
 *     <View style={{ backgroundColor: theme.colors.background }}>
 *       <Text style={{ color: theme.colors.text }}>
 *         Hello World
 *       </Text>
 *     </View>
 *   );
 * }
 * ```
 */
export const useTheme = () => useContext(ThemeContext)

/**
 * Hook zum Erstellen von themenabhängigen Styles.
 *
 * Nimmt eine Factory-Funktion, die das Theme als Parameter erhält
 * und ein Styles-Objekt zurückgibt. Die Styles werden automatisch
 * neu berechnet, wenn sich das Theme ändert.
 *
 * @typeParam T - Typ des zurückgegebenen Styles-Objekts
 * @param factory - Funktion, die das Theme erhält und Styles zurückgibt
 * @returns Das berechnete Styles-Objekt
 *
 * @example
 * ```typescript
 * // Styles mit Theme-Abhängigkeit
 * const createStyles = (theme: Theme) =>
 *   StyleSheet.create({
 *     container: {
 *       backgroundColor: theme.colors.surface,
 *       padding: theme.spacing.lg,
 *       borderRadius: theme.radius.md,
 *     },
 *     title: {
 *       color: theme.colors.text,
 *       ...theme.typography.heading,
 *     },
 *     subtitle: {
 *       color: theme.colors.textSecondary,
 *       ...theme.typography.body,
 *     }
 *   });
 *
 * function MyComponent() {
 *   const styles = useThemedStyles(createStyles);
 *
 *   return (
 *     <View style={styles.container}>
 *       <Text style={styles.title}>Title</Text>
 *       <Text style={styles.subtitle}>Subtitle</Text>
 *     </View>
 *   );
 * }
 * ```
 *
 * @remarks
 * Die Factory-Funktion wird memoisiert und nur neu ausgeführt,
 * wenn sich das Theme ändert. Dies ist effizienter als das
 * Erstellen von Styles bei jedem Render.
 */
export function useThemedStyles<T>(factory: (theme: Theme) => T): T {
    const theme = useTheme()
    return useMemo(() => factory(theme), [theme])
}