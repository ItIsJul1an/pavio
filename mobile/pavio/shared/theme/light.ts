import { palette, spacing, radius, typography } from './tokens'
import type { Theme } from './types'

export const lightTheme: Theme = {
    mode: 'light',
    colors: {
        background: palette.primary50,
        surface: '#FFFFFF',

        text: palette.primary800,
        textSecondary: palette.primary400,
        border: palette.primary200,

        primary: palette.primary500,
        primaryPressed: palette.primary600,
        onPrimary: '#FFFFFF',

        secondary: palette.secondary500,
        onSecondary: '#FFFFFF',

        tertiaryAction: palette.tertiary500,
        accentSoftBg: palette.accent100,
        accentSoftText: palette.accent700,

        success: '#1F9254',
        successSoftBg: '#E3F3E9',
        error: '#C8443D',
        errorSoftBg: '#FBE9E7',
        onStatus: '#FFFFFF',

        warning: '#F59E0B',
        warningSoftBg: '#FFF4DB',

        icon: palette.primary500,
        iconMuted: palette.primary300,
    },
    spacing,
    radius,
    typography,
    opacity: {
        disabled: 0.4,
    },
}