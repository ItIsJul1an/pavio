import {useEffect, useRef, useState} from 'react'
import {ScrollView, View, Text, StyleSheet, ActivityIndicator} from 'react-native'
import {useLocalSearchParams, useRouter} from 'expo-router'
import { Route } from 'lucide-react-native'
import type MapView from 'react-native-maps'
import ScreenContainer from '../components/ui/layout/screenWrapper'
import ScreenHeader from '../components/ui/header/screenHeader'
import FormInput from '../components/form/input/inputField'
import usePlacesSearch from '../hooks/usePlaceSearch'
import {TimeWindowId} from "../shared/constants/timeWindows";
import TimeWindowSelect from "../components/form/input/timeWindowSelect";
import PrimaryButton from '../components/form/buttons/solid_filled/defaultButton'
import {RouteInputPanel} from "../components/form/map/routeInputPanel";
import {createUserRoute, getUserRoute, updateUserRoute} from "../lib/collections/user_routes";
import {auth} from "../lib/firebase";
import {computeBoundingBox, computeGeohashPrefix} from "../shared/utils/routeGeo";
import RoutePreviewMap from "../components/form/map/route/routePreviewMap";
import {PlaceSuggestion} from "../shared/types/placesSearch";
import ScreenWrapper from "../components/ui/layout/screenWrapper";
import {useTheme, useThemedStyles} from '../shared/theme/themeProvider'
import {Theme} from "../shared/theme/types";

export default function CreateRouteScreen() {
    const router = useRouter()

    // No real map on this screen - dummy ref, assumes the hook
    // only touches mapRef via optional chaining (mapRef?.current?.x)
    const mapRef = useRef<MapView | null>(null)
    const placesSearch = usePlacesSearch({ mapRef })

    const [routeName, setRouteName] = useState('')
    const [timeWindow, setTimeWindow] = useState<TimeWindowId>('commute')
    const [isSaving, setIsSaving] = useState(false)

    // for update route
    const { routeId } = useLocalSearchParams<{ routeId?: string }>()
    const isEditMode = !!routeId

    const [isLoadingExisting, setIsLoadingExisting] = useState(isEditMode)

    // theme
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    useEffect(() => {
        if (!isEditMode || !routeId) return

        let isCancelled = false

        const loadExistingRoute = async () => {
            const existing = await getUserRoute(routeId)
            if (!existing || isCancelled) {
                setIsLoadingExisting(false)
                return
            }

            setRouteName(existing.name)
            setTimeWindow(existing.relevantTime)

            const startSuggestion: PlaceSuggestion = {
                id: 'saved-origin',
                label: existing.origin.label,
                subtitle: '',
                coordinate: {
                    latitude: existing.origin.latitude,
                    longitude: existing.origin.longitude,
                },
            }

            const destinationSuggestion: PlaceSuggestion = {
                id: 'saved-destination',
                label: existing.destination.label,
                subtitle: '',
                coordinate: {
                    latitude: existing.destination.latitude,
                    longitude: existing.destination.longitude,
                },
            }

            placesSearch.setInitialPlaces(startSuggestion, destinationSuggestion)
            setIsLoadingExisting(false)
        }

        loadExistingRoute()

        return () => { isCancelled = true }
    }, [isEditMode, routeId])


    const handleSave = async () => {
        if (!placesSearch.selectedStart || !placesSearch.selectedDestination || !placesSearch.route) return

        const userId = auth.currentUser?.uid
        if (!userId) return

        setIsSaving(true)

        try {
            const coordinates = placesSearch.route.coordinates
            const boundingBox = computeBoundingBox(coordinates)
            const geohashPrefix = computeGeohashPrefix(boundingBox)

            const payload = {
                name: routeName,
                origin: {
                    label: placesSearch.selectedStart.label,
                    latitude: placesSearch.selectedStart.coordinate.latitude,
                    longitude: placesSearch.selectedStart.coordinate.longitude,
                },
                destination: {
                    label: placesSearch.selectedDestination.label,
                    latitude: placesSearch.selectedDestination.coordinate.latitude,
                    longitude: placesSearch.selectedDestination.coordinate.longitude,
                },
                relevantTime: timeWindow,
                coordinates,
                boundingBox,
                geohashPrefix,
            }

            // Je nach Modus: bestehendes Dokument updaten ODER neues anlegen.
            // createUserRoute braucht zusätzlich userId + createdAt, die
            // updateUserRoute nicht braucht (Dokument existiert ja schon).
            if (isEditMode && routeId) {
                await updateUserRoute(routeId, payload)
            } else {
                await createUserRoute({ userId, ...payload, createdAt: new Date() })
            }

            router.back()
        } catch (error) {
            console.error('[Route] Failed to save route', error)
            // TODO: show error banner to the user instead of just logging
        } finally {
            setIsSaving(false)
        }
    }

    const canSave = routeName.trim().length > 0
        && !!placesSearch.selectedStart
        && !!placesSearch.selectedDestination


    if (isLoadingExisting) {
        return (
            <ScreenWrapper>
                <ScreenHeader title="Route bearbeiten" centered onPressBack={() => router.back()} />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#0D0221" />
                </View>
            </ScreenWrapper>
        )
    }

    return (


        <ScreenWrapper>
            <ScreenHeader
                title={isEditMode ? 'Route bearbeiten' : 'Route anlegen'}
                centered
                onPressBack={() => router.back()}
            />

            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                <FormInput
                    label="Routen-Name"
                    value={routeName}
                    onChangeText={setRouteName}
                    placeholder="z.B. Arbeitsweg"
                />

                <Text style={styles.sectionLabel}>Start & Ziel eingeben</Text>
                <RouteInputPanel
                    variant="embedded"
                    startValue={placesSearch.startValue}
                    destinationValue={placesSearch.destinationValue}
                    activeInput={placesSearch.activeInput}
                    suggestions={placesSearch.suggestions}
                    isLoading={placesSearch.isLoading}
                    isUsingCurrentLocation={placesSearch.isUsingCurrentLocation}
                    isSearchingRoute={placesSearch.isSearchingRoute}
                    route={placesSearch.route}
                    selectedStart={placesSearch.selectedStart}
                    selectedDestination={placesSearch.selectedDestination}
                    onStartChange={placesSearch.setStartValue}
                    onDestinationChange={placesSearch.setDestinationValue}
                    onInputFocus={placesSearch.setActiveInput}
                    onInputBlur={placesSearch.blurInput}
                    onSuggestionSelect={placesSearch.selectPrediction}
                    onUseCurrentLocation={placesSearch.useCurrentLocation}
                    onClearStart={placesSearch.clearStart}
                    onClearDestination={placesSearch.clearDestination}
                />

                <View>
                    <Text style={styles.sectionLabel}>Relevante Zeiten</Text>
                    <TimeWindowSelect value={timeWindow} onChange={setTimeWindow} />
                    <Text style={styles.helperText}>
                        Wir warnen dich, wenn Sperren auf deiner Route in diesem Zeitraum stattfinden.
                    </Text>
                </View>

                {/* Map Preview */}
                <View>
                    <Text style={styles.sectionLabel}>Routenvorschau</Text>
                    <RoutePreviewMap
                        coordinates={placesSearch.route?.coordinates ?? null}
                        startCoordinate={placesSearch.selectedStart?.coordinate}
                        destinationCoordinate={placesSearch.selectedDestination?.coordinate}
                        isBlocked={placesSearch.route?.isBlocked}
                    />
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <PrimaryButton
                    label="Route speichern"
                    icon={Route}
                    onPress={handleSave}
                    loading={isSaving}
                    disabled={!canSave}
                />
            </View>
        </ScreenWrapper>
    )
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        content: { paddingHorizontal: 24, paddingBottom: 24, gap: 20 },
        sectionLabel: {
            ...theme.typography.bodyMedium,
            color: theme.colors.text,
            marginBottom: 8,
        },
        helperText: {
            ...theme.typography.caption,
            color: theme.colors.textSecondary,
            marginTop: 8,
            lineHeight: 18,
        },
        footer: {
            paddingHorizontal: 24,
            paddingTop: 12,
            paddingBottom: 12,
            backgroundColor: theme.colors.surface,
            borderTopWidth: 1,
            borderTopColor: theme.colors.border,
        },
        loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    })