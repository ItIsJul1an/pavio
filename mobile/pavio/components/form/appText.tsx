import { Text, TextProps } from 'react-native'
import { useTheme } from '../../shared/theme/themeProvider'

interface AppTextProps extends TextProps {
    variant?: string
    color?: string
}

export function AppText({ variant = 'body', color, style, children, ...rest }: AppTextProps) {
    const theme = useTheme()

    return (
        <Text
            style={[
                theme.typography[variant as keyof typeof theme.typography],
                { color: color ?? theme.colors.text },
                style,
            ]}
            {...rest}
        >
            {children}
        </Text>
    )
}