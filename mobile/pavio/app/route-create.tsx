/**
 * @fileoverview Screen zum Erstellen und Bearbeiten von Benutzerrouten
 *
 * Dieser Screen ermöglicht es Benutzern, ihre regelmäßigen Wege
 * (Arbeitsweg, Schulweg, etc.) zu speichern, um bei Sperren benachrichtigt zu werden.
 *
 * Features:
 * - **Neuerstellung**: Komplett neue Route anlegen
 * - **Bearbeitung**: Bestehende Route via `routeId` Query-Parameter laden und ändern
 * - **Ortssuche**: Google Places Autocomplete für Start und Ziel
 * - **Kartenvorschau**: Zeigt die berechnete Route auf einer Mini-Karte
 * - **Zeitfenster**: Auswahl, wann die Route relevant ist (Berufsverkehr, etc.)
 *
 * @module CreateRouteScreen
 */

import {useEffect, useRef, useState} from 'react'
import {ScrollView, View, Text, StyleSheet, ActivityIndicator} from 'react-native'
import {useLocalSearchParams, useRouter} from 'expo-router'
import {Route} from 'lucide-react-native'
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

/**
 * Screen-Komponente für Routen-Erstellung und -Bearbeitung.
 *
 * Der Modus (Create vs. Edit) wird durch das Vorhandensein des
 * `routeId` Query-Parameters bestimmt.
 */
export default function CreateRouteScreen() {
    const router = useRouter()

    // Dummy-Ref für den usePlacesSearch Hook
    // Dieser Screen hat keine echte Karte, aber der Hook erwartet eine Referenz
    const mapRef = useRef<MapView | null>(null)
    const placesSearch = usePlacesSearch({mapRef})

    // Formularzustand
    const [routeName, setRouteName] = useState('')
    const [timeWindow, setTimeWindow] = useState<TimeWindowId>('commute')
    const [isSaving, setIsSaving] = useState(false)

    // Edit-Modus: routeId aus URL-Parametern lesen
    const {routeId} = useLocalSearchParams<{ routeId?: string }>()
    const isEditMode = !!routeId

    const [isLoadingExisting, setIsLoadingExisting] = useState(isEditMode)

    // Theme
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    /**
     * Im Edit-Modus: Bestehende Route aus Firestore laden
     * und Formularfelder vorausfüllen.
     */
    useEffect(() => {
        if (!isEditMode || !routeId) return

        let isCancelled = false

        const loadExistingRoute = async () => {
            const existing = await getUserRoute(routeId)
            if (!existing || isCancelled) {
                setIsLoadingExisting(false)
                return
            }

            // Formular mit bestehenden Werten füllen
            setRouteName(existing.name)
            setTimeWindow(existing.relevantTime)

            // Start- und Zielpunkt in den Places-Search-Hook laden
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

        // Cleanup: Verhindert State-Updates nach Unmount
        return () => {
            isCancelled = true
        }
    }, [isEditMode, routeId])

    /**
     * Route in Firestore speichern (Create oder Update).
     *
     * Berechnet zusätzlich:
     * - BoundingBox: Für schnelle Vorfilterung bei Sperren-Checks
     * - GeohashPrefix: Für geografische Queries in Firestore
     */
    const handleSave = async () => {
        if (!placesSearch.selectedStart || !placesSearch.selectedDestination || !placesSearch.route) return

        const userId = auth.currentUser?.uid
        if (!userId) return

        setIsSaving(true)

        try {
            const coordinates = placesSearch.route.coordinates

            // Geografische Metadaten berechnen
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

            // Je nach Modus: Update oder Create
            if (isEditMode && routeId) {
                await updateUserRoute(routeId, payload)
            } else {
                await createUserRoute({userId, ...payload, createdAt: new Date()})
            }

            router.back()
        } catch (error) {
            console.error('[Route] Failed to save route', error)
        } finally {
            setIsSaving(false)
        }
    }

    // Speichern nur möglich, wenn alle Pflichtfelder ausgefüllt sind
    const canSave = routeName.trim().length > 0
        && !!placesSearch.selectedStart
        && !!placesSearch.selectedDestination

    // Ladeansicht während bestehende Route geladen wird
    if (isLoadingExisting) {
        return (
            <ScreenWrapper>
                <ScreenHeader title="Route bearbeiten" centered onPressBack={() => router.back()}/>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#0D0221"/>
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
                {/* Routen-Name */}
                <FormInput
                    label="Routen-Name"
                    value={routeName}
                    onChangeText={setRouteName}
                    placeholder="z.B. Arbeitsweg"
                />

                {/* Start & Ziel Eingabe */}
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

                {/* Zeitfenster-Auswahl */}
                <View>
                    <Text style={styles.sectionLabel}>Relevante Zeiten</Text>
                    <TimeWindowSelect value={timeWindow} onChange={setTimeWindow}/>
                    <Text style={styles.helperText}>
                        Wir warnen dich, wenn Sperren auf deiner Route in diesem Zeitraum stattfinden.
                    </Text>
                </View>

                {/* Kartenvorschau der Route */}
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

            {/* Footer mit Speichern-Button */}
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
        content: {paddingHorizontal: 24, paddingBottom: 24, gap: 20},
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
        loadingContainer: {flex: 1, alignItems: 'center', justifyContent: 'center'},
    })