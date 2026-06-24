import {Pressable, StyleSheet, Text, View} from "react-native";
import {signOut} from "firebase/auth";
import {auth} from "../../lib/firebase";
import {router} from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useState} from "react";
import NotificationBanner from "../../components/ui/banner/notificationBanner";
import {useTheme, useThemedStyles} from "../../shared/theme/themeProvider";
import ScreenWrapper from "../../components/ui/layout/screenWrapper";
import {AppText} from "../../components/form/appText";
import ScreenHeader from "../../components/ui/header/screenHeader";
import {Theme} from "../../shared/theme/types";
import SettingsActionRow from "../../components/ui/layout/settingsActionRow";
import {LogOut, Trash2} from "lucide-react-native";

import {Alert} from "react-native";
import {deleteUser} from "firebase/auth";
import {collection, getDocs, query, where, deleteDoc, doc} from "firebase/firestore";
import {db} from "../../lib/firebase";

export default function Profile() {
    const [banner, setBanner] = useState({visible: false, title: '', body: ''});

    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    const email = auth.currentUser?.email

    const handleLogout = async () => {
        try {
            await signOut(auth)
            router.replace('/')
        } catch (e) {
            console.error('signOut Fehler:', e)
        }
    }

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

            <NotificationBanner  {...banner}
                                 onConfirm={() => setBanner(b => ({...b, visible: false}))}
                                 onDismiss={() => setBanner(b => ({...b, visible: false}))}/>

            <View style={styles.content}>
                {email && (
                    <AppText variant="heading" color={theme.colors.text} style={styles.margin}>
                        {email}
                    </AppText>
                )}

                <AppText
                    variant="label"
                    color={theme.colors.textSecondary}
                    style={{letterSpacing: 1, marginBottom: theme.spacing.sm, marginLeft: theme.spacing.xs}}
                >
                    AKTIONEN
                </AppText>

                <SettingsActionRow icon={LogOut} label="Abmelden" onPress={handleLogout}/>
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

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        content: {
            paddingHorizontal: theme.spacing.xl,
        },
        margin: {marginBottom: theme.spacing.xxl},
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