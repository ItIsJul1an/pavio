import {Pressable, StyleSheet, Text, View} from "react-native";
import {signOut} from "firebase/auth";
import {auth} from "../../lib/firebase";
import {router} from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useState} from "react";
import NotificationBanner from "../../components/ui/banner/notificationBanner";

export default function Profile() {
    const [banner, setBanner] = useState({visible: false, title: '', body: ''});

    return (
        <View style={styles.container}>
            <NotificationBanner  {...banner}
                                 onConfirm={() => setBanner(b => ({...b, visible: false}))}
                                 onDismiss={() => setBanner(b => ({...b, visible: false}))}/>
            <Pressable
                style={styles.margin}
                onPress={async () => {
                    try {
                        await signOut(auth);
                        await AsyncStorage.removeItem('hasOnboarded'); // !!remove hasOnboarded for testing!!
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

        </View>

    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },

    margin: {
        marginBottom: 20
    }
});