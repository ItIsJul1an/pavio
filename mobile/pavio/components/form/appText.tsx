// components/AppText.tsx
import {Text, TextProps, StyleSheet} from 'react-native'
import {useTheme} from '../../shared/theme/themeProvider'
import {TextVariant, textVariants} from "../../shared/theme/textVariants";


interface AppTextProps extends TextProps {
    variant?: TextVariant
    color?: string
}

export function AppText({variant = 'body', color, style, children, ...rest}: AppTextProps) {
    const theme = useTheme()

    return (
        <Text
            style={[
                textVariants[variant],
                {color: color ?? theme.colors.text},
                style,
            ]}
            {...rest}
        >
            {children}
        </Text>
    )
}