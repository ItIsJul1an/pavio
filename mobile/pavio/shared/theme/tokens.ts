export const palette = {
    // Primary - Pavio Dunkelblau/Navy
    primary50: '#F3F2F4',
    primary100: '#E7E6E9',
    primary200: '#C3C0C8',
    primary300: '#9E9AA6',
    primary400: '#564E64',
    primary500: '#0D0221', // base
    primary600: '#0B021C',
    primary700: '#090117',
    primary800: '#070112',
    primary900: '#05010D',

    // Secondary - Indigo
    secondary50: '#F3F3F6',
    secondary100: '#E7E6ED',
    secondary200: '#C3C1D2',
    secondary300: '#9F9CB7',
    secondary400: '#575281',
    secondary500: '#0F084B', // base
    secondary600: '#0D0740',
    secondary700: '#0B0635',
    secondary800: '#080429',
    secondary900: '#06031E',

    // Tertiary - Mittelblau
    tertiary50: '#F4F5F9',
    tertiary100: '#E9ECF3',
    tertiary200: '#C9CFE2',
    tertiary300: '#A8B3D1',
    tertiary400: '#6779AE',
    tertiary500: '#26408B', // base
    tertiary600: '#203676',
    tertiary700: '#1B2D61',
    tertiary800: '#15234C',
    tertiary900: '#0F1A38',

    // Accent - Hellblau/Türkis
    accent50: '#FBFDFD',
    accent100: '#F6FAFB',
    accent200: '#E9F3F5',
    accent300: '#DBECEE',
    accent400: '#C1DDE2',
    accent500: '#A6CFD5', // base
    accent600: '#8DB0B5',
    accent700: '#749195',
    accent800: '#5B7275',
    accent900: '#425355',
} as const

export const spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
} as const

export const radius = {
    sm: 8,
    md: 14,
    lg: 18,
    xl: 24,
    full: 999,
} as const

export const typography = {
    sizeXs: 12,
    sizeSm: 14,
    sizeBase: 15,
    sizeLg: 18,
    sizeXl: 28,

    // font styles
    title: {
        fontSize: 18,
        fontWeight: '700' as const,
    },

    body: {
        fontSize: 15,
        fontWeight: '400' as const,
    },

    bodyMedium: {
        fontSize: 15,
        fontWeight: '500' as const,
    },

    caption: {
        fontSize: 12,
        fontWeight: '400' as const,
    },

    label: {
        fontSize: 11,
        fontWeight: '600' as const,
    },

    button: {
        fontSize: 13,
        fontWeight: '600' as const,
    },

    heading: {
        fontSize: 28,
        fontWeight: '800' as const,
    },
    display: {
        fontSize: 34,
        fontWeight: '800' as const,
    },
}