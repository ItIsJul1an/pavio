import {SplashScreen, Stack} from "expo-router";
import {ThemeProvider} from "../shared/theme/themeProvider";
import { useFonts } from 'expo-font'
import {useEffect} from "react";

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {

    const [fontsLoaded] = useFonts({
        'Momo-Regular': require('../assets/fonts/MomoTrustDisplay-Regular.ttf')
    })

    useEffect(() => {
        if (fontsLoaded) {
            SplashScreen.hideAsync()
        }
    }, [fontsLoaded])

    if (!fontsLoaded) return null

    return (
        <ThemeProvider>
            <Stack screenOptions={{headerShown: false}}>
                <Stack.Screen name="index"/>
                <Stack.Screen name="(auth)"/>
                <Stack.Screen name="(tabs)"/>
            </Stack>
        </ThemeProvider>

    );
}