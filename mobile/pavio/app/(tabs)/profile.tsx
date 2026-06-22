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
        // TODO: Bestätigungsdialog + Account-Löschung implementieren
    }

    return (
        <ScreenWrapper>

            <ScreenHeader title="Profil"  />

            <NotificationBanner  {...banner}
                                 onConfirm={() => setBanner(b => ({...b, visible: false}))}
                                 onDismiss={() => setBanner(b => ({...b, visible: false}))}/>

            <View style={styles.content}>
                {email && (
                    <AppText variant="heading" color={theme.colors.text} style={styles.margin}>
                        {email}
                    </AppText>
                )}

                <Pressable onPress={() => setBanner({
                    visible: true,
                    title: 'Baustelle auf deiner Route',
                    body: 'Ab [Datum] ist ein Teil deiner Route: [Name] für [Zeit] gesperrt.',
                })}>
                    <AppText variant="body" color={theme.colors.text}>Test Notification</AppText>
                </Pressable>



                <AppText
                    variant="label"
                    color={theme.colors.textSecondary}
                    style={{ letterSpacing: 1, marginBottom: theme.spacing.sm, marginLeft: theme.spacing.xs }}
                >
                    AKTIONEN
                </AppText>

                <SettingsActionRow icon={LogOut} label="Abmelden" onPress={handleLogout} />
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
        margin: {
            marginBottom: theme.spacing.lg,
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