import { palette, spacing, radius, typography } from './tokens'

export const darkTheme = {
    mode: 'dark',
    colors: {

        background: palette.primary900,
        surface: palette.primary800,
        surfaceElevated: palette.primary700,
        surfaceVariant: palette.primary800,


        text: palette.primary50,
        textSecondary: palette.primary200,


        border: palette.primary400,

        tertiaryAction: palette.tertiary500,


        primary: palette.accent500,
        primaryPressed: palette.accent400,
        onPrimary: palette.primary900,

        secondary: palette.tertiary400,
        onSecondary: palette.primary50,


        accentSoftBg: palette.accent900,
        successSoftBg: palette.secondary900,
        warningSoftBg: palette.tertiary900,
        errorSoftBg: palette.primary800,


        success: palette.accent400,
        error: '#E8746C',
        warning: '#FBBF24',


        icon: palette.accent300,
        iconMuted: palette.primary300,
    },

    spacing,
    radius,
    typography,

    opacity: {
        disabled: 0.4,
    },
} as const