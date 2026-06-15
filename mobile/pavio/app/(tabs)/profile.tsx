import {Pressable, StyleSheet, Text, View} from "react-native";
import {signOut} from "firebase/auth";
import {auth} from "../../lib/firebase";
import {router} from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Profile(){

    return(
        <View style={styles.container}>
            <Pressable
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
});