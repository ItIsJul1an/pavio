import {Pressable, StyleSheet, View} from "react-native"
import {useTheme, useThemedStyles} from "../../../shared/theme/themeProvider"
import {AppText} from "../../form/appText";
import {Theme} from "../../../shared/theme/types";
import {LucideIcon} from "lucide-react-native";

interface SettingsActionRowProps {
    icon: LucideIcon
    label: string
    onPress: () => void
    variant?: 'default' | 'destructive'
}

export default function SettingsActionRow({
                                              icon: Icon,
                                              label,
                                              onPress,
                                              variant = 'default',
                                          }: SettingsActionRowProps) {
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)
    const isDestructive = variant === 'destructive'

    return (
        <Pressable
            style={({pressed}) => [
                styles.row,
                isDestructive && styles.rowDestructive,
                pressed && styles.rowPressed,
            ]}
            onPress={onPress}
        >
            <View style={[styles.iconCircle, isDestructive && styles.iconCircleDestructive]}>
                <Icon
                    size={18}
                    color={isDestructive ? theme.colors.error : theme.colors.icon}
                />
            </View>
            <AppText
                variant="body"
                color={isDestructive ? theme.colors.error : theme.colors.text}
            >
                {label}
            </AppText>
        </Pressable>
    )
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        row: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.md,
            paddingVertical: theme.spacing.md,
            paddingHorizontal: theme.spacing.lg,
            borderRadius: theme.radius.lg,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
            marginBottom: theme.spacing.sm,
        },
        rowDestructive: {
            backgroundColor: theme.colors.errorSoftBg,
        },
        rowPressed: {
            opacity: theme.opacity.disabled,
        },
        iconCircle: {
            width: 36,
            height: 36,
            borderRadius: theme.radius.full,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.background,
        },
        iconCircleDestructive: {
            backgroundColor: theme.colors.surface,
        },
    })