import { typography } from "./tokens"

export const textVariants = {
    heading: {
        fontSize: typography.sizeXl,
        fontWeight: typography.weightBold,
    },
    title: {
        fontSize: typography.sizeLg,
        fontWeight: typography.weightSemibold,
    },
    body: {
        fontSize: typography.sizeBase,
        fontWeight: typography.weightRegular,
    },
    label: {
        fontSize: typography.sizeSm,
        fontWeight: typography.weightMedium,
    },
    caption: {
        fontSize: typography.sizeXs,
        fontWeight: typography.weightRegular,
    },
} as const

export type TextVariant = keyof typeof textVariants