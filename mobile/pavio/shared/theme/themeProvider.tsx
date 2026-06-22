import {
    createContext,
    useContext, useMemo,
} from 'react'
import {useColorScheme} from 'react-native'

import {lightTheme} from './light'
import {darkTheme} from './dark'
import type {Theme} from './types'

const ThemeContext = createContext<Theme>(lightTheme)

export function ThemeProvider({
                                  children,
                              }: {
    children: React.ReactNode
}) {
    const scheme = useColorScheme()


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

export const useTheme = () =>
    useContext(ThemeContext)

export function useThemedStyles<T>(factory: (theme: Theme) => T): T {
    const theme = useTheme()
    return useMemo(() => factory(theme), [theme])
}