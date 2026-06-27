/**
 * @fileoverview Profil-Screen mit Account-Verwaltung
 *
 * Ermöglicht dem Benutzer:
 * - Anzeige der E-Mail-Adresse
 * - Abmelden vom Account
 * - Löschen des Accounts (mit Bestätigung)
 *
 * Beim Löschen werden alle gespeicherten Routen entfernt
 * und der Auth-User aus Firebase gelöscht.
 *
 * @module app/(tabs)/profile
 */

import {Pressable, StyleSheet, Text, View, Alert} from "react-native";
import {signOut, deleteUser} from "firebase/auth";
import {collection, getDocs, query, where, deleteDoc, doc} from "firebase/firestore";
import {auth, db} from "../../lib/firebase";
import {router} from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useState} from "react";

import NotificationBanner from "../../components/ui/banner/notificationBanner";
import ScreenWrapper from "../../components/ui/layout/screenWrapper";
import ScreenHeader from "../../components/ui/header/screenHeader";
import SettingsActionRow from "../../components/ui/layout/settingsActionRow";
import {AppText} from "../../components/form/appText";

import {useTheme, useThemedStyles} from "../../shared/theme/themeProvider";
import type {Theme} from "../../shared/theme/types";
import {LogOut, Trash2} from "lucide-react-native";

/**
 * Profil-Screen zur Account-Verwaltung.
 *
 * Zeigt die E-Mail des angemeldeten Benutzers und bietet
 * Optionen zum Abmelden und Löschen des Accounts.
 *
 * **Account-Löschung:**
 * 1. Alle gespeicherten Routen aus Firestore löschen
 * 2. Firebase Auth User löschen
 * 3. Lokale Daten (AsyncStorage) leeren
 * 4. Zurück zum Login-Screen navigieren
 *
 * @returns React-Komponente für den Profil-Screen
 *
 * @example
 * ```typescript
 * // Automatisch als Tab unter /profile verfügbar
 * ```
 */
export default function Profile() {
    /** Banner-State für Benachrichtigungen */
    const [banner, setBanner] = useState({visible: false, title: '', body: ''});

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    /** E-Mail des aktuell angemeldeten Benutzers */
    const email = auth.currentUser?.email

    /**
     * Meldet den Benutzer ab und navigiert zum Login.
     */
    const handleLogout = async () => {
        try {
            await signOut(auth)
            router.replace('/')
        } catch (e) {
            console.error('signOut Fehler:', e)
        }
    }

    /**
     * Zeigt einen Bestätigungsdialog für die Account-Löschung.
     */
    const handleDeleteAccount = () => {
        Alert.alert(
            'Account löschen',
            'Möchtest du deinen Account wirklich unwiderruflich löschen? Alle gespeicherten Routen gehen dabei verloren.',
            [
                {text: 'Abbrechen', style: 'cancel'},
                {text: 'Löschen', style: 'destructive', onPress: confirmDeleteAccount},
            ]
        )
    }

    /**
     * Führt die tatsächliche Account-Löschung durch.
     *
     * @remarks
     * Bei `auth/requires-recent-login` Fehler wird der Benutzer
     * automatisch abgemeldet und muss sich erneut anmelden.
     */
    const confirmDeleteAccount = async () => {
        const user = auth.currentUser
        if (!user) return

        try {
            // 1. Eigene Routen aus Firestore löschen
            const routesSnap = await getDocs(
                query(collection(db, 'user_routes'), where('userId', '==', user.uid))
            )
            await Promise.all(
                routesSnap.docs.map((d) => deleteDoc(doc(db, 'user_routes', d.id)))
            )

            // 2. Auth-User löschen
            await deleteUser(user)

            // 3. Lokale Daten leeren
            await AsyncStorage.clear()

            // 4. Zum Login navigieren
            router.replace('/')
        } catch (e: any) {
            if (e.code === 'auth/requires-recent-login') {
                Alert.alert(
                    'Erneute Anmeldung erforderlich',
                    'Aus Sicherheitsgründen musst du dich erneut anmelden, bevor du deinen Account löschen kannst.'
                )
                await signOut(auth)
                router.replace('/')
            } else {
                console.error('Account löschen Fehler:', e)
                Alert.alert('Fehler', 'Account konnte nicht gelöscht werden. Versuch es später erneut.')
            }
        }
    }

    return (
        <ScreenWrapper>
            <ScreenHeader title="Profil"/>

            <NotificationBanner
                {...banner}
                onConfirm={() => setBanner(b => ({...b, visible: false}))}
                onDismiss={() => setBanner(b => ({...b, visible: false}))}
            />

            <View style={styles.content}>
                {/* E-Mail-Anzeige */}
                {email && (
                    <AppText variant="heading" color={theme.colors.text} style={styles.margin}>
                        {email}
                    </AppText>
                )}

                {/* Aktionen-Sektion */}
                <AppText
                    variant="label"
                    color={theme.colors.textSecondary}
                    style={{
                        letterSpacing: 1,
                        marginBottom: theme.spacing.sm,
                        marginLeft: theme.spacing.xs
                    }}
                >
                    AKTIONEN
                </AppText>

                <SettingsActionRow
                    icon={LogOut}
                    label="Abmelden"
                    onPress={handleLogout}
                />

                <SettingsActionRow
                    icon={Trash2}
                    label="Account löschen"
                    onPress={handleDeleteAccount}
                    variant="destructive"
                />
            </View>
        </ScreenWrapper>
    );
}

/**
 * Stylesheet-Factory für den Profil-Screen.
 *
 * @param theme - Aktuelles Theme-Objekt
 * @returns StyleSheet für den Profil-Screen
 */
const createStyles = (theme: Theme) =>
    StyleSheet.create({
        content: {
            paddingHorizontal: theme.spacing.xl,
        },
        margin: {
            marginBottom: theme.spacing.xxl
        },
        actionRow: {
            paddingVertical: theme.spacing.md,
            paddingHorizontal: theme.spacing.lg,
            borderRadius: theme.radius.md,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
            marginBottom: theme.spacing.sm,
        },
        actionRowPressed: {
            opacity: theme.opacity.disabled,
        },
    });