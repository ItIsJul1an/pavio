import React from 'react'
import {ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native'
import type {LucideIcon} from 'lucide-react-native'
import {AlertTriangle, Inbox, LoaderCircle, RefreshCcw} from 'lucide-react-native'
import {AppText} from '../../form/appText'
import {useTheme, useThemedStyles} from '../../../shared/theme/themeProvider'
import type {Theme} from '../../../shared/theme/types'

type ScreenStateVariant = 'loading' | 'empty' | 'error'

type ScreenStateAction = {
    label: string
    onPress: () => void
    icon?: LucideIcon
}

interface ScreenStateProps {
    variant: ScreenStateVariant
    title?: string
    description?: string
    icon?: LucideIcon
    action?: ScreenStateAction
    secondaryAction?: ScreenStateAction
    fullHeight?: boolean
    compact?: boolean
    style?: StyleProp<ViewStyle>
}

const ScreenState = ({
                         variant,
                         title,
                         description,
                         icon,
                         action,
                         secondaryAction,
                         fullHeight = true,
                         compact = false,
                         style,
                     }: ScreenStateProps) => {

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    const DEFAULT_CONTENT: Record<ScreenStateVariant, {
        title: string
        description: string
        icon: LucideIcon
    }> = {
        loading: {
            title: 'Wird geladen',
            description: 'Einen Moment bitte...',
            icon: LoaderCircle,
        },
        empty: {
            title: 'Keine Daten vorhanden',
            description: 'Hier gibt es aktuell nichts anzuzeigen.',
            icon: Inbox,
        },
        error: {
            title: 'Fehler beim Laden',
            description: 'Die Daten konnten nicht geladen werden. Bitte versuche es erneut.',
            icon: AlertTriangle,
        }
    }

    const fallback = DEFAULT_CONTENT[variant]
    const Icon = icon ?? fallback.icon

    const iconColor =
        variant === 'error'
            ? theme.colors.error
            : variant === 'empty'
                ? theme.colors.textSecondary
                : theme.colors.primary

    const ActionIcon = action?.icon
    const SecondaryActionIcon = secondaryAction?.icon

    return (
        <View style={[
            styles.container,
            fullHeight && styles.fullHeight,
            compact && styles.compact,
            style,
        ]}>
            <View style={[
                styles.iconContainer,
                variant === 'error' && styles.iconContainerError,
                variant === 'empty' && styles.iconContainerEmpty,
            ]}>
                {
                    variant === 'loading' ? (
                        <ActivityIndicator size='small' color={theme.colors.primary}/>
                    ) : (
                        <Icon size={26} color={iconColor} strokeWidth={2.4}/>
                    )
                }
            </View>

            <AppText variant='title' color={theme.colors.text} style={styles.title}>
                {title ?? fallback.title}
            </AppText>

            <AppText variant='body'
                     color={theme.colors.textSecondary}
                     style={styles.description}>
                {description ?? fallback.description}
            </AppText>

            {
                action && (
                    <Pressable style={({pressed}) => [
                        styles.primaryButton,
                        variant === 'error' && styles.errorButton,
                        pressed && styles.buttonPressed,
                    ]}
                               onPress={action.onPress}>
                        {
                            ActionIcon ? (
                                <ActionIcon size={16} color={theme.colors.onPrimary}/>
                            ) : variant === 'error' ? (
                                <RefreshCcw size={16} color={theme.colors.onPrimary}/>
                            ) : null
                        }

                        <AppText variant='label' color={theme.colors.onPrimary}>
                            {action.label}
                        </AppText>
                    </Pressable>
                )
            }

            {
                secondaryAction && (
                    <Pressable style={({pressed}) => [
                        styles.secondaryButton,
                        pressed && styles.buttonPressed,
                    ]}
                               onPress={secondaryAction.onPress}>
                        {
                            SecondaryActionIcon && (
                                <SecondaryActionIcon size={16} color={theme.colors.text}/>
                            )
                        }

                        <AppText variant='label' color={theme.colors.text}>
                            {secondaryAction.label}
                        </AppText>
                    </Pressable>
                )
            }
        </View>
    )
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        container: {
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: theme.spacing.xl,
            paddingVertical: theme.spacing.xxl,
        },
        fullHeight: {
            flex: 1,
        },
        compact: {
            paddingVertical: theme.spacing.xl,
        },
        iconContainer: {
            width: 58,
            height: 58,
            borderRadius: theme.radius.full,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.accentSoftBg,
            marginBottom: theme.spacing.lg,
        },
        iconContainerEmpty: {
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
        },
        iconContainerError: {
            backgroundColor: theme.colors.errorSoftBg,
        },
        title: {
            textAlign: 'center',
            marginBottom: theme.spacing.sm,
        },
        description: {
            textAlign: 'center',
            lineHeight: 22,
            maxWidth: 320,
        },
        primaryButton: {
            marginTop: theme.spacing.xl,
            minHeight: 46,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: theme.spacing.sm,
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.md,
            borderRadius: theme.radius.md,
            backgroundColor: theme.colors.primary,
        },
        errorButton: {
            backgroundColor: theme.colors.error,
        },
        secondaryButton: {
            marginTop: theme.spacing.sm,
            minHeight: 44,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: theme.spacing.sm,
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.md,
            borderRadius: theme.radius.md,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
        },
        buttonPressed: {
            opacity: theme.opacity.disabled,
        },
    })

export {
    ScreenState
}