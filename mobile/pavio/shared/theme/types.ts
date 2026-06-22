import { lightTheme } from './light'

export type Theme = {
    mode: 'light' | 'dark'
    colors: {
        background: string
        surface: string

        text: string
        textSecondary: string
        border: string

        primary: string
        primaryPressed: string
        onPrimary: string

        secondary: string
        onSecondary: string

        tertiaryAction: string
        accentSoftBg: string
        accentSoftText: string

        success: string
        successSoftBg: string
        error: string
        errorSoftBg: string
        onStatus: string

        // warning
        warning: string
        warningSoftBg: string

        icon: string
        iconMuted: string
    }
    spacing: Record<string, number>
    radius: Record<string, number>
    typography: Record<string, any>
    opacity: {
        disabled: number
    }
}