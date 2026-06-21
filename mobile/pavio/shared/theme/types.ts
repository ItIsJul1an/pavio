import { lightTheme } from './light'

export type Theme = {
    colors: {
        background: string
        surface: string
        textPrimary: string
        textSecondary: string
        primary: string
        secondary: string
        border: string
        success: string
        error: string
    }
    spacing: Record<string, number>
    radius: Record<string, number>
    typography: Record<string, any>
}