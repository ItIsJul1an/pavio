import { palette, spacing, radius, typography } from './tokens'

export const darkTheme = {
    colors: {
        background: '#0A0A0A',
        surface: '#161616',

        textPrimary: '#FFFFFF',
        textSecondary: '#B5B5B5',

        primary: palette.accent500,
        secondary: palette.tertiary400,

        border: '#2A2A2A',

        success: '#22C55E',
        error: '#EF4444',
    },

    spacing,
    radius,
    typography,
} as const