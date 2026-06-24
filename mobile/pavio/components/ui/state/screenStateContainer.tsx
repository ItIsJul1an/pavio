import React, {ReactNode} from 'react'
import type {LucideIcon} from 'lucide-react-native'
import {ScreenState} from './screenState'

interface StateAction {
    label: string
    onPress: () => void
    icon?: LucideIcon
}

interface ScreenStateContainerProps {
    loading?: boolean
    error?: string | null
    empty?: boolean
    loadingTitle?: string
    loadingDescription?: string
    emptyTitle?: string
    emptyDescription?: string
    errorTitle?: string
    errorDescription?: string
    emptyIcon?: LucideIcon
    errorIcon?: LucideIcon
    loadingIcon?: LucideIcon
    retryAction?: StateAction
    emptyAction?: StateAction
    secondaryEmptyAction?: StateAction
    fullHeight?: boolean
    compact?: boolean
    children: ReactNode
}

const ScreenStateContainer = ({
                                  loading = false,
                                  error = null,
                                  empty = false,
                                  loadingTitle,
                                  loadingDescription,
                                  emptyTitle,
                                  emptyDescription,
                                  errorTitle,
                                  errorDescription,
                                  emptyIcon,
                                  errorIcon,
                                  loadingIcon,
                                  retryAction,
                                  emptyAction,
                                  secondaryEmptyAction,
                                  fullHeight = true,
                                  compact = false,
                                  children,
                              }: ScreenStateContainerProps) => {

    if (loading) {
        return (
            <ScreenState variant='loading'
                         title={loadingTitle}
                         description={loadingDescription}
                         icon={loadingIcon}
                         fullHeight={fullHeight}
                         compact={compact}/>
        )
    }

    if (error) {
        return (
            <ScreenState variant='error'
                         title={errorTitle}
                         description={errorDescription ?? error}
                         icon={errorIcon}
                         action={retryAction}
                         fullHeight={fullHeight}
                         compact={compact}/>
        )
    }

    if (empty) {
        return (
            <ScreenState variant='empty'
                         title={emptyTitle}
                         description={emptyDescription}
                         icon={emptyIcon}
                         action={emptyAction}
                         secondaryAction={secondaryEmptyAction}
                         fullHeight={fullHeight}
                         compact={compact}/>
        )
    }

    return (
        <>
            {children}
        </>
    )
}

export {
    ScreenStateContainer
}