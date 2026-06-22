import {Pressable, StyleSheet, Text, View} from "react-native";
import {signOut} from "firebase/auth";
import {auth} from "../../lib/firebase";
import {router} from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useState} from "react";
import NotificationBanner from "../../components/ui/banner/notificationBanner";
import {useTheme} from "../../shared/theme/themeProvider";
import ScreenWrapper from "../../components/ui/layout/screenWrapper";

export default function Profile() {
    const [banner, setBanner] = useState({visible: false, title: '', body: ''});

    const theme = useTheme()
    return (
        <ScreenWrapper>
            <NotificationBanner  {...banner}
                                 onConfirm={() => setBanner(b => ({...b, visible: false}))}
                                 onDismiss={() => setBanner(b => ({...b, visible: false}))}/>
            <Pressable
                style={styles.margin}
                onPress={async () => {
                    try {
                        await signOut(auth);
                        //await AsyncStorage.removeItem('hasOnboarded'); // !!remove hasOnboarded for testing!!
                        router.replace('/'); // zurück zum Onboarding/Index
                    } catch (e) {
                        console.error('signOut Fehler:', e);
                    }
                }}
            >
                <Text>Abmelden</Text>
            </Pressable>

            <Pressable onPress={() => setBanner({
                visible: true,
                title: 'Baustelle auf deiner Route',
                body: 'Ab [Datum] ist ein Teil deiner Route: [Name] für [Zeit] gesperrt.'
            })}>
                <Text>Test Notification</Text>
            </Pressable>

        </ScreenWrapper>

    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },

    margin: {
        marginBottom: 20
    }
});