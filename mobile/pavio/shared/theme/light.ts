import { palette, spacing, radius, typography } from './tokens'

export const lightTheme = {
    colors: {
        background: '#FFFFFF',
        surface: '#F8F8F8',

        textPrimary: palette.primary800,
        textSecondary: palette.primary300,

        primary: palette.primary500,
        secondary: palette.secondary500,

        border: palette.primary100,

        success: '#22C55E',
        error: '#EF4444',
    },

    spacing,
    radius,
    typography,
} as const