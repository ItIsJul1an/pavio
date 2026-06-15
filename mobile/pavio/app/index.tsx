import {useEffect, useState} from 'react';
import {View, Text, Pressable, StyleSheet, Button} from 'react-native';
import {Link, useRouter} from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {signOut} from "firebase/auth";
import {auth} from "../lib/firebase";

export default function HomePage() {

    const router = useRouter();
    const [checked, setChecked] = useState(false);

    useEffect(() => {
        async function check() {
            const hasOnboarded = await AsyncStorage.getItem('hasOnboarded');
            if (hasOnboarded === 'true') {
                router.replace('/(tabs)/map'); // route to app
            } else {
                setChecked(true); // show onboarding
            }
        }

        check();
    }, []);

    if (!checked) return null;

    return (
        <View style={styles.container}>
            <Text>Pavio</Text>

            <Button title="Loslegen" onPress={async () => {
                await AsyncStorage.setItem('hasOnboarded', 'true');
                router.replace('/(tabs)/map');
            }} />

            <Pressable
                onPress={() => signOut(auth)}
            >
                <Text>Abmelden</Text>
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
