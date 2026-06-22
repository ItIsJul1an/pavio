import { palette, spacing, radius, typography } from './tokens'

export const darkTheme = {
    mode: 'dark',
    colors: {
        background: palette.primary900,
        surface: palette.primary800,

        text: '#FFFFFF',
        textSecondary: palette.primary300,
        border: palette.accent600,

        primary: palette.accent500,
        primaryPressed: palette.accent600,
        onPrimary: palette.primary900,

        secondary: palette.tertiary400,
        onSecondary: '#FFFFFF',

        tertiaryAction: palette.tertiary300,
        accentSoftBg: palette.accent900,
        accentSoftText: palette.accent300,

        success: '#4ABE7E',
        successSoftBg: '#1B3A28',
        error: '#E8746C',
        errorSoftBg: '#3A201E',
        onStatus: palette.primary900,

        warning: '#FBBF24',
        warningSoftBg: '#2A1F0A',

        icon: palette.accent50,
        iconMuted: palette.primary300,
    },

    spacing,
    radius,
    typography,
    opacity: {
        disabled: 0.4,
    },
} as const