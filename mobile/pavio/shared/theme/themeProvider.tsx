import {
    createContext,
    useContext,
} from 'react'
import { useColorScheme } from 'react-native'

import { lightTheme } from './light'
import { darkTheme } from './dark'
import type { Theme } from './types'

const ThemeContext = createContext<Theme>(lightTheme)

export function ThemeProvider({
                                  children,
                              }: {
    children: React.ReactNode
}) {
    const scheme = useColorScheme()

    const theme =
        scheme === 'dark'
            ? darkTheme
            : lightTheme

    return (
        <ThemeContext.Provider value={theme}>
            {children}
            </ThemeContext.Provider>
    )
}

export const useTheme = () =>
    useContext(ThemeContext)